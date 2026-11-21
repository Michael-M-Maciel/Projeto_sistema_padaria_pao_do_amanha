package com.paodoamanha.jar.service;

import com.paodoamanha.jar.dto.RedefinirSenhaDTO;
import com.paodoamanha.jar.dto.SolicitarRecuperacaoDTO;
import com.paodoamanha.jar.model.RecuperacaoSenhaToken;
import com.paodoamanha.jar.model.Usuario;
import com.paodoamanha.jar.repository.RecuperacaoSenhaTokenRepository;
import com.paodoamanha.jar.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Base64;

@Service
public class RecuperacaoSenhaService {

    private static final String MENSAGEM_SOLICITACAO =
            "Se o e-mail estiver cadastrado, enviaremos instruções para redefinir a senha.";

    private final UsuarioRepository usuarioRepository;
    private final RecuperacaoSenhaTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificacaoWhatsAppService notificacaoService;
    private final Clock clock;
    private final SecureRandom secureRandom = new SecureRandom();

    public RecuperacaoSenhaService(UsuarioRepository usuarioRepository,
                                   RecuperacaoSenhaTokenRepository tokenRepository,
                                   PasswordEncoder passwordEncoder,
                                   NotificacaoWhatsAppService notificacaoService,
                                   Clock clock) {
        this.usuarioRepository = usuarioRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.notificacaoService = notificacaoService;
        this.clock = clock;
    }

    @Transactional
    public String solicitar(SolicitarRecuperacaoDTO dto) {
        String email = dto.email().trim().toLowerCase();
        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);
        if (usuario == null || !usuario.getAtivo()) {
            return MENSAGEM_SOLICITACAO;
        }

        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        LocalDateTime agora = LocalDateTime.now(clock);
        tokenRepository.save(new RecuperacaoSenhaToken(
                hash(token), usuario, agora.plusMinutes(30)));

        notificacaoService.avisarRecuperacaoSenha(usuario.getNome(), usuario.getNumero(), token);
        return MENSAGEM_SOLICITACAO;
    }

    @Transactional
    public void redefinir(RedefinirSenhaDTO dto) {
        RecuperacaoSenhaToken token = tokenRepository.findByTokenHashAndUsadoFalse(hash(dto.token()))
                .orElseThrow(() -> new IllegalArgumentException("Token de recuperação inválido ou expirado."));

        if (token.getExpiraEm().isBefore(LocalDateTime.now(clock))) {
            throw new IllegalArgumentException("Token de recuperação inválido ou expirado.");
        }

        token.getUsuario().setSenhaHash(passwordEncoder.encode(dto.novaSenha()));
        token.setUsado(true);
        tokenRepository.save(token);
        usuarioRepository.save(token.getUsuario());
    }

    static String hash(String valor) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(valor.getBytes(StandardCharsets.UTF_8));
            StringBuilder resultado = new StringBuilder();
            for (byte parte : digest) {
                resultado.append(String.format("%02x", parte));
            }
            return resultado.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Algoritmo de hash não disponível.", e);
        }
    }
}
