import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

type LoginModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin?: (user: { name: string; email: string }) => void;
};

export default function LoginModal({
  isOpen,
  onClose,
  onSuccessLogin,
}: LoginModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    type: '' | 'success' | 'error';
  }>({ text: '', type: '' });

  const formRef = useRef<HTMLFormElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const isRegister = mode === 'register';

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  function handleToggleMode() {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setFeedback({ text: '', type: '' });
  }

  function handleForgotPassword() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFeedback({
        text: 'Informe seu e-mail primeiro.',
        type: 'error',
      });
      emailInputRef.current?.focus();
      return;
    }

    setFeedback({
      text: 'Solicitação demonstrativa recebida. A recuperação real precisa de backend.',
      type: '',
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current?.reportValidity()) return;

    const trimmedEmail = email.trim();
    if (password.length < 6) {
      setFeedback({
        text: 'A senha deve ter pelo menos 6 caracteres.',
        type: 'error',
      });
      return;
    }

    let accountName = trimmedEmail.split('@')[0];

    if (isRegister) {
      const trimmedName = name.trim();
      if (!trimmedName) return;
      accountName = trimmedName;
      setFeedback({
        text: 'Cadastro demonstrativo realizado!',
        type: 'success',
      });
    } else {
      setFeedback({
        text: 'Login demonstrativo realizado!',
        type: 'success',
      });
    }

    const sessionData = {
      name: accountName,
      email: trimmedEmail,
      remember,
    };

    // Nunca salvar senha no localStorage
    try {
      localStorage.setItem('pda_session', JSON.stringify(sessionData));
    } catch (error) {
      console.warn('Não foi possível salvar a sessão.', error);
    }

    onSuccessLogin?.({ name: accountName, email: trimmedEmail });

    closeTimeoutRef.current = window.setTimeout(() => {
      setFeedback({ text: '', type: '' });
      setPassword('');
      onClose();
    }, 1000);
  }

  return (
    <div
      className="cart-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="login-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="formTitle"
      >
        <button
          type="button"
          className="checkout-close"
          onClick={onClose}
          aria-label="Fechar janela de acesso"
        >
          ×
        </button>

        <div className="user-icon">
          <svg viewBox="0 0 24 24" fill="none">
            <circle
              cx="12"
              cy="8"
              r="4"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M4 21C4 16.8 7.6 14 12 14C16.4 14 20 16.8 20 21"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        <h2 id="formTitle">
          {isRegister ? 'Crie sua conta!' : 'Bem-vindo de volta!'}
        </h2>

        <p className="form-description" id="formDescription">
          {isRegister
            ? 'Faça parte da família Pão do Amanhã.'
            : 'Entre na sua conta para continuar.'}
        </p>

        <form id="loginForm" ref={formRef} onSubmit={handleSubmit}>
          <div className="input-group" id="nameGroup" hidden={!isRegister}>
            <label htmlFor="name">Nome completo</label>
            <input
              type="text"
              id="name"
              placeholder="Digite seu nome"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={isRegister}
            />
          </div>

          <div className="input-group">
            <label htmlFor="email">E-mail</label>
            <input
              ref={emailInputRef}
              type="email"
              id="email"
              placeholder="seuemail@email.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group" id="passwordGroup">
            <label htmlFor="password">Senha</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="Digite sua senha"
                minLength={6}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                id="togglePassword"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                ◉
              </button>
            </div>
          </div>

          <div className="form-options" id="formOptions" hidden={isRegister}>
            <label className="remember">
              <input
                type="checkbox"
                id="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span>Lembrar-me</span>
            </label>

            <button
              type="button"
              id="forgotPassword"
              onClick={handleForgotPassword}
            >
              Esqueci minha senha
            </button>
          </div>

          <p
            id="message"
            role="status"
            aria-live="polite"
            className={feedback.type}
          >
            {feedback.text}
          </p>

          <button type="submit" className="login-button" id="submitButton">
            <span id="submitText">{isRegister ? 'Cadastrar' : 'Entrar'}</span>
            <span>→</span>
          </button>
        </form>

        <p className="register-text" id="registerText">
          {isRegister ? 'Já tem uma conta?' : 'Não tem uma conta?'}{' '}
          <button
            type="button"
            id="registerButton"
            onClick={handleToggleMode}
          >
            {isRegister ? 'Entrar' : 'Cadastre-se'}
          </button>
        </p>
      </div>
    </div>
  );
}