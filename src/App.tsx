

import { CSSProperties, useEffect, useMemo, useRef, useState } from 'react';

import type { RefObject, FormEvent } from 'react';

import './styles.css';


const ASSETS = {

  hero: '/assets/hero-croissant.webp',

  sourdough: '/assets/sourdough-loaf.webp',

  pain: '/assets/pain-chocolat.webp',

  cinnamon: '/assets/cinnamon-knot.webp',

  mark: '/assets/paodoamanha-mark.webp',

};

// adicionar numero fake
const WHATSAPP_NUMBER = '5581999999999';
const PADARIA_ADDRESS = 'Rua do Sol, 18, [bairro], [cidade] - [UF]';
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Ola, gostaria de falar com a Padaria do Amanha.'
)}`;
const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  PADARIA_ADDRESS
)}`;

type StoryChapter = {

  number: string;
  at: number;

};

type MenuItem = {

  id: string;

  name: string;

  note: string;

  price: number;

  image: string;

  category: string;

  tone: string;

};

type CartItem = MenuItem & {

  quantity: number;

};

const chapters: StoryChapter[] = [

  {

    number: '01',

    at: 0.18,

  },

  {

    number: '02',

    at: 0.39,

  },

  {

    number: '03',

    at: 0.60,

  },

  {

    number: '04',

    at: 0.81,

  },

];

const categories = [

  { id: 'paes', name: 'Pães e Salgados' },

  { id: 'doces', name: 'Doces e Bolos' },

  { id: 'bebidas', name: 'Bebidas Quentes' },

  { id: 'sucos', name: 'Sucos e Vitaminas' },

];

const menuItems: MenuItem[] = [

  {

    id: 'pao-frances',

    name: 'Pão Francês Quentinho',

    note: 'Apetitoso, quentinho e preparado com carinho.',

    price: 0.60,

    image: '/assets/pao-frances.webp',

    category: 'paes',

    tone: 'sand',

  },

  {

    id: 'croissant',

    name: 'Croissant Folhado',

    note: 'Massa folhada com sabor especial e textura crocante.',

    price: 7.00,

    image: '/assets/croissant.webp',

    category: 'paes',

    tone: 'amber',

  },

  {

    id: 'pao-queijo',

    name: 'Pão de Queijo',

    note: 'Quentinho, macio por dentro e cheio de queijo.',

    price: 3.50,

    image: '/assets/pao-queijo.webp',

    category: 'paes',

    tone: 'rose',

  },

  {

    id: 'cuscuz',

    name: 'Cuscuz Recheado',

    note: 'Cuscuz recheado, preparado com muito sabor.',

    price: 8.00,

    image: '/assets/cuscuz.webp',

    category: 'paes',

    tone: 'dark',

  },

  {

    id: 'pao-doce',

    name: 'Pão Doce Tradicional',

    note: 'Uma receita tradicional, macia e saborosa.',

    price: 5.00,

    image: '/assets/pao-doce.webp',

    category: 'doces',

    tone: 'sand',

  },

  {

    id: 'bolo-milho',

    name: 'Bolo de Milho Caseiro',

    note: 'Aquele gostinho especial de infância.',

    price: 6.00,

    image: '/assets/bolo-milho.webp',

    category: 'doces',

    tone: 'amber',

  },

  {

    id: 'sonho',

    name: 'Sonho de Padaria',

    note: 'Recheio cremoso e massa fofinha.',

    price: 4.50,

    image: '/assets/sonho.webp',

    category: 'doces',

    tone: 'rose',

  },

  {

    id: 'bolo-chocolate',

    name: 'Fatia de Bolo de Chocolate',

    note: 'Bolo de chocolate com cobertura cremosa.',

    price: 8.00,

    image: '/assets/bolo-chocolate.webp',

    category: 'doces',

    tone: 'dark',

  },

  {

    id: 'cafe-expresso',

    name: 'Café Espresso',

    note: 'Pequeno, intenso e perfeito para começar o dia.',

    price: 5.00,

    image: '/assets/cafe-expresso.webp',

    category: 'bebidas',

    tone: 'dark',

  },

  {

    id: 'cafe-leite',

    name: 'Café com Leite',

    note: 'Uma combinação cremosa e saborosa.',

    price: 8.50,

    image: '/docs/prototipos/imagens/produtos/cafe-leite.jpg',

    category: 'bebidas',

    tone: 'sand',

  },

  {

    id: 'capuccino',

    name: 'Capuccino Especial',

    note: 'Espuma cremosa com um toque de canela.',

    price: 9.00,

    image: '/docs/prototipos/imagens/produtos/capuccino.jpg',

    category: 'bebidas',

    tone: 'amber',

  },

  {

    id: 'cha',

    name: 'Chá Natural',

    note: 'Sabor suave e aroma reconfortante.',

    price: 5.00,

    image: '/docs/prototipos/imagens/produtos/cha.jpg',

    category: 'bebidas',

    tone: 'rose',

  },

  {

    id: 'suco-laranja',

    name: 'Suco de Laranja Natural',

    note: 'Natural, fresquinho e feito na hora.',

    price: 7.00,

    image: '/assets/suco-laranja.webp',

    category: 'sucos',

    tone: 'amber',

  },

  {

    id: 'suco-acerola',

    name: 'Suco de Acerola',

    note: 'Refrescante, natural e cheio de sabor.',

    price: 7.00,

    image: '/docs/prototipos/imagens/produtos/suco-acerola.jpg',

    category: 'sucos',

    tone: 'rose',

  },

  {

    id: 'vitamina-banana',

    name: 'Vitamina de Banana e Aveia',

    note: 'Cremosa, nutritiva e preparada na hora.',

    price: 9.00,

    image: '/docs/prototipos/imagens/produtos/vitamina-banana.jpg',

    category: 'sucos',

    tone: 'sand',

  },

  {

    id: 'suco-verde',

    name: 'Suco Verde Especial',

    note: 'Uma mistura refrescante e cheia de sabor.',

    price: 8.00,

    image: '/docs/prototipos/imagens/produtos/suco-verde.jpg',

    category: 'sucos',

    tone: 'dark',

  },

];

const clamp = (value: number, min = 0, max = 1) =>

  Math.min(max, Math.max(min, value));

function interpolate(

  points: number[],

  values: number[],

  progress: number

) {

  if (progress <= points[0]) return values[0];

  if (progress >= points[points.length - 1]) {

    return values[values.length - 1];

  }

  for (let i = 0; i < points.length - 1; i += 1) {

    if (progress >= points[i] && progress <= points[i + 1]) {

      const local =

        (progress - points[i]) / (points[i + 1] - points[i]);

      return values[i] + (values[i + 1] - values[i]) * local;

    }

  }

  return values[values.length - 1];

}

function mixHex(from: string, to: string, amount: number) {

  const parse = (value: string) =>

    value

      .replace('#', '')

      .match(/.{2}/g)!

      .map((channel) => parseInt(channel, 16));

  const fromRgb = parse(from);

  const toRgb = parse(to);

  const mixed = fromRgb.map((channel, index) =>

    Math.round(channel + (toRgb[index] - channel) * amount)

  );

  return `#${mixed

    .map((channel) => channel.toString(16).padStart(2, '0'))

    .join('')}`;

}

function interpolateColor(

  points: number[],

  values: string[],

  progress: number

) {

  if (progress <= points[0]) return values[0];

  if (progress >= points[points.length - 1]) {

    return values[values.length - 1];

  }

  for (let i = 0; i < points.length - 1; i += 1) {

    if (progress >= points[i] && progress <= points[i + 1]) {

      const local =

        (progress - points[i]) / (points[i + 1] - points[i]);

      return mixHex(values[i], values[i + 1], local);

    }

  }

  return values[values.length - 1];

}

function useStoryProgress(

  trackRef: RefObject<HTMLElement | null>

) {

  const [progress, setProgress] = useState(0);

  useEffect(() => {

    const track = trackRef.current;

    if (!track) return undefined;

    let frame = 0;

    const measure = () => {

      const rect = track.getBoundingClientRect();

      const scrollableDistance = Math.max(

        track.offsetHeight - window.innerHeight,

        1

      );

      const next = clamp(-rect.top / scrollableDistance);

      setProgress(next);

      frame = 0;

    };

    const onScroll = () => {

      if (!frame) {

        frame = window.requestAnimationFrame(measure);

      }

    };

    measure();

    window.addEventListener('scroll', onScroll, { passive: true });

    window.addEventListener('resize', measure);

    return () => {

      window.removeEventListener('scroll', onScroll);

      window.removeEventListener('resize', measure);

      if (frame) {

        window.cancelAnimationFrame(frame);

      }

    };

  }, [trackRef]);

  return progress;

}

function ArrowIcon() {

  return (

    <svg

      viewBox="0 0 16 16"

      aria-hidden="true"

      className="arrow-icon"

    >

      <path

        d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"

        fill="none"

        stroke="currentColor"

        strokeWidth="1.3"

        strokeLinecap="round"

        strokeLinejoin="round"

      />

    </svg>

  );

}

function PlusIcon() {

  return (

    <svg

      viewBox="0 0 16 16"

      aria-hidden="true"

      className="plus-icon"

    >

      <path

        d="M8 3v10M3 8h10"

        fill="none"

        stroke="currentColor"

        strokeWidth="1.3"

        strokeLinecap="round"

      />

    </svg>

  );

}

function App() {

  const trackRef = useRef<HTMLElement | null>(null);

  const menuRef = useRef<HTMLElement | null>(null);

  const [searchTerm, setSearchTerm] = useState('');

  const [cart, setCart] = useState<CartItem[]>([]);

  const [menuOpen, setMenuOpen] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);

  const [checkoutDone, setCheckoutDone] = useState(false);

  // Link específico do pedido, preservado mesmo depois de limpar o carrinho.
  const [orderWhatsAppLink, setOrderWhatsAppLink] = useState('');

  const [customerName, setCustomerName] = useState('');

  const [customerPhone, setCustomerPhone] = useState('');

  const [fulfillment, setFulfillment] = useState<'retirada' | 'entrega'>('retirada');

  const [customerAddress, setCustomerAddress] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('Pix');

  const [orderNote, setOrderNote] = useState('');

  const addToCart = (item: MenuItem) => {

    setCart((prev) => {

      const existing = prev.find(

        (product) => product.id === item.id

      );

      if (existing) {

        return prev.map((product) =>

          product.id === item.id

            ? { ...product, quantity: product.quantity + 1 }

            : product

        );

      }

      return [...prev, { ...item, quantity: 1 }];

    });

  };

  const cartTotal = cart.reduce(

    (total, item) => total + item.price * item.quantity,

    0

  );

  const cartQuantity = cart.reduce(

    (total, item) => total + item.quantity,

    0

  );

  const updateQuantity = (id: string, change: number) => {

    setCheckoutDone(false);

    setCart((current) => current.flatMap((item) => {

      if (item.id !== id) return [item];

      const quantity = item.quantity + change;

      return quantity > 0 ? [{ ...item, quantity }] : [];

    }));

  };

  const removeFromCart = (id: string) => {

    setCheckoutDone(false);

    setCart((current) => current.filter((item) => item.id !== id));

  };

  const submitOrder = (event: FormEvent<HTMLFormElement>) => {

    event.preventDefault();

    if (!cart.length) return;

    // Monta o resumo completo antes de limpar o carrinho.
    const itemLines = cart.map((item) =>
      `• ${item.quantity}x ${item.name} — ${formatPrice(item.price * item.quantity)}`
    );

    const orderMessage = [
      '🥐 *NOVO PEDIDO — PADARIA DO AMANHÃ*',
      '',
      `*Nome:* ${customerName.trim()}`,
      `*WhatsApp do cliente:* ${customerPhone.trim()}`,
      '',
      '*Itens do pedido:*',
      ...itemLines,
      '',
      `*Total:* ${formatPrice(cartTotal)}`,
      '',
      `*Recebimento:* ${fulfillment === 'retirada' ? 'Retirada na padaria' : 'Entrega'}`,
      ...(fulfillment === 'entrega' ? [`*Endereço:* ${customerAddress.trim()}`] : []),
      `*Pagamento:* ${paymentMethod}`,
      ...(orderNote.trim() ? [`*Observações:* ${orderNote.trim()}`] : []),
      '',
      'Olá! Gostaria de confirmar este pedido. 😊',
    ].join('\n');

    const orderLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderMessage)}`;
    setOrderWhatsAppLink(orderLink);

    // window.open acontece diretamente no envio do formulário para reduzir
    // a chance de o navegador bloquear a nova aba. O botão da confirmação
    // continua disponível como alternativa caso o pop-up seja bloqueado.
    const whatsappWindow = window.open(orderLink, '_blank');
    if (whatsappWindow) whatsappWindow.opener = null;

    setCheckoutDone(true);
    setCart([]);

  };

  const filteredItems = menuItems.filter((item) =>

    (item.name + ' ' + item.note).toLowerCase().includes(searchTerm.trim().toLowerCase())

  );

  const formatPrice = (price: number) =>

    price.toLocaleString('pt-BR', {

      style: 'currency',

      currency: 'BRL',

    });

  const progress = useStoryProgress(trackRef);

  const activeChapter = chapters.reduce(

    (closest, chapter, index) =>

      Math.abs(chapter.at - progress) <

        Math.abs(chapters[closest].at - progress)

        ? index

        : closest,

    0

  );

  const isDark = progress > 0.62;

  const chapterStyle = useMemo(

    () =>

      ({

        backgroundColor: interpolateColor(

          [0, 0.25, 0.5, 0.76, 1],

          ['#e9dfd0', '#d8c0a4', '#be7851', '#27201b', '#27201b'],

          progress

        ),

        color: interpolateColor(

          [0, 0.25, 0.5, 0.76, 1],

          ['#28221d', '#28221d', '#fff4e2', '#fff4e2', '#fff4e2'],

          progress

        ),

        '--story-accent': interpolateColor(

          [0, 0.25, 0.5, 0.76, 1],

          ['#b66c3e', '#7c4229', '#f3e4c6', '#f0c276', '#f0c276'],

          progress

        ),

      }) as CSSProperties,

    [progress]

  );

  const productStyle = useMemo(() => {

    const scale = interpolate(

      [0, 0.25, 0.5, 0.76, 1],

      [1.02, 1.15, 1.34, 1.08, 0.94],

      progress

    );

    const x = interpolate(

      [0, 0.25, 0.5, 0.76, 1],

      [0, -12, 13, -7, 0],

      progress

    );

    const y = interpolate(

      [0, 0.25, 0.5, 0.76, 1],

      [5, 2, -4, -10, -20],

      progress

    );

    const rotate = interpolate(

      [0, 0.25, 0.5, 0.76, 1],

      [-4, 5, -7, 4, 9],

      progress

    );

    return {

      '--product-scale': scale,

      '--product-x': `${x}vw`,

      '--product-y': `${y}vh`,

      '--product-rotate': `${rotate}deg`,

    } as CSSProperties;

  }, [progress]);

  const jumpToChapter = (chapter: StoryChapter) => {

    const track = trackRef.current;

    if (!track) return;

    const scrollableDistance = Math.max(

      track.offsetHeight - window.innerHeight,

      1

    );

    window.scrollTo({

      top: track.offsetTop + scrollableDistance * chapter.at,

      behavior: 'smooth',

    });

  };

  const jumpToMenu = () => {

    menuRef.current?.scrollIntoView({

      behavior: 'smooth',

      block: 'start',

    });

    setMenuOpen(false);

  };

  return (

    <div className={`site-shell ${isDark ? 'is-dark' : ''}`}>

      <header className="site-header">

        <a

          className="brand"

          href="#top"

          aria-label="Padaria do Amanhã, início"

        >

          <span className="brand-mark">

            <img src={ASSETS.mark} alt="" />

          </span>

          <span className="brand-name">

            Padaria do<br />

            <em>Amanhã</em>

          </span>

        </a>

        <nav

          className={`main-nav ${menuOpen ? 'is-open' : ''}`}

          aria-label="Navegação principal"

        >





        </nav>

        <button className="header-cart" onClick={() => setCartOpen(true)} aria-label={`Abrir sacola, ${cartQuantity} itens`}>

          <span className="header-cart-icon" aria-hidden="true">♧</span>

          <span>Sacola</span>

          <b>{cartQuantity}</b>

        </button>

        <button

          className="menu-toggle"

          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}

          aria-expanded={menuOpen}

          onClick={() => setMenuOpen((open) => !open)}

        >

          <span />

          <span />

        </button>

      </header>

      {cartOpen && (

        <div className="cart-overlay" role="presentation" onMouseDown={(event) => {

          if (event.target === event.currentTarget) setCartOpen(false);

        }}>

          <aside className="checkout-drawer" role="dialog" aria-modal="true" aria-labelledby="checkout-title">

            <div className="checkout-header">

              <div>

                <span className="checkout-eyebrow">PÃO DO AMANHÃ · SUA ESCOLHA</span>

                <h2 id="checkout-title">Sua sacola<span>.</span></h2>

                <p>{cartQuantity} {cartQuantity === 1 ? 'item selecionado' : 'itens selecionados'}</p>

              </div>

              <button className="checkout-close" onClick={() => setCartOpen(false)} aria-label="Fechar sacola">×</button>

            </div>

            {checkoutDone ? (

              <div className="checkout-success" role="status">

                <span className="success-mark">✓</span>

                <p className="checkout-eyebrow">PEDIDO PRONTO PARA ENVIO</p>

                <h3>Que delícia. Falta só enviar.</h3>

                <p>Preparamos uma mensagem com seus produtos, quantidades, total e dados de recebimento. Confira as informações no WhatsApp e toque em enviar para concluir seu pedido.</p>

                <a className="checkout-whatsapp" href={orderWhatsAppLink || WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
                  Enviar pedido pelo WhatsApp
                </a>

                <button className="checkout-primary" onClick={() => { setCheckoutDone(false); setCartOpen(false); jumpToMenu(); }}>
                  Voltar ao cardápio
                </button>

              </div>

            ) : cart.length === 0 ? (

              <div className="checkout-empty">

                <span className="empty-bag">＋</span>

                <h3>Sua sacola está esperando.</h3>

                <p>Escolha algo fresquinho no nosso cardápio para começar seu pedido.</p>

                <button className="checkout-primary" onClick={() => { setCartOpen(false); jumpToMenu(); }}>Explorar o cardápio</button>

              </div>

            ) : (

              <>

                <div className="checkout-scroll">

                  <div className="checkout-products">

                    {cart.map((item) => (

                      <article className="checkout-product" key={item.id}>

                        <div className="checkout-product-image"><img src={item.image} alt={item.name} /></div>

                        <div className="checkout-product-info">

                          <h3>{item.name}</h3>

                          <small>{formatPrice(item.price)} / unidade</small>

                          <strong>{formatPrice(item.price * item.quantity)}</strong>

                          <div className="checkout-quantity">

                            <button type="button" aria-label={`Diminuir ${item.name}`} onClick={() => updateQuantity(item.id, -1)}>−</button>

                            <span>{item.quantity}</span>

                            <button type="button" aria-label={`Aumentar ${item.name}`} onClick={() => updateQuantity(item.id, 1)}>+</button>

                          </div>

                        </div>

                        <button className="checkout-remove" type="button" onClick={() => removeFromCart(item.id)} aria-label={`Remover ${item.name}`}>×</button>

                      </article>

                    ))}

                  </div>

                  <button className="checkout-continue" onClick={() => { setCartOpen(false); jumpToMenu(); }}>＋ Adicionar mais produtos</button>

                  <form id="checkout-order-form" className="checkout-form" onSubmit={submitOrder}>

                    <label>Nome completo<input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Como podemos te chamar?" autoComplete="name" /></label>

                    <label>WhatsApp<input required type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="(00) 00000-0000" autoComplete="tel" /></label>

                    <div className="checkout-section-title"><span>02</span><h3>Como prefere receber?</h3></div>

                    <div className="fulfillment-options">

                      <label className={fulfillment === 'retirada' ? 'is-selected' : ''}><input type="radio" name="fulfillment" value="retirada" checked={fulfillment === 'retirada'} onChange={() => setFulfillment('retirada')} /><span>Retirar na padaria</span><small>Sem taxa de entrega</small></label>

                      <label className={fulfillment === 'entrega' ? 'is-selected' : ''}><input type="radio" name="fulfillment" value="entrega" checked={fulfillment === 'entrega'} onChange={() => setFulfillment('entrega')} /><span>Receber em casa</span><small>Entrega a combinar</small></label>

                    </div>

                    {fulfillment === 'entrega' && <label>Endereço de entrega<textarea required value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder="Rua, número, bairro e complemento" rows={3} autoComplete="street-address" /></label>}

                    <label>Forma de pagamento<select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}><option>Pix</option><option>Cartão na retirada/entrega</option><option>Dinheiro</option></select></label>

                    {paymentMethod === 'Dinheiro' && <p className="checkout-hint">Se precisar de troco, informe nas observações.</p>}

                    <label>Observações <textarea value={orderNote} onChange={(e) => setOrderNote(e.target.value)} placeholder="Alguma preferência ou detalhe? (opcional)" rows={2} /></label>

                  </form>

                </div>

                <div className="checkout-bottom">

                  <div className="checkout-total"><span>Total do pedido</span><strong>{formatPrice(cartTotal)}</strong></div>

                  <button className="checkout-primary" onClick={() => (document.getElementById('checkout-order-form') as HTMLFormElement | null)?.requestSubmit()} type="button">Finalizar pedido <ArrowIcon /></button>

                </div>

              </>

            )}

          </aside>

        </div>

      )}

      <main id="top">

        <section

          className="story-track"

          id="story"

          ref={trackRef}

          aria-label="A história de um pão"

        >

          <div className="story-stage" style={chapterStyle}>

            <div className="stage-grain" aria-hidden="true" />

            <div className="stage-sun" aria-hidden="true" />

            <div className="chapter-counter">

              <span>{String(activeChapter + 1).padStart(2, '0')}</span>

              <i />

            </div>

            <div

              className="story-copy story-copy--intro"

              style={{

                opacity: clamp(1 - progress * 7),

                transform: `translate3d(0, ${-progress * 28}px, 0)`,

              }}

            >

              <p className="eyebrow">

                O sabor que transforma o seu amanhã.

              </p>

              <h1>

                Padaria do<br />

                <em>Amanhã</em>

              </h1>

              <p className="intro-note">

                Uma experiência de padaria feita de tempo, calor e

                pequenos rituais.

              </p>

              <button className="story-cta" onClick={jumpToMenu}>

                Explorar Cardápio <ArrowIcon />

              </button>

            </div>

            <div className="product-frame">

              <div className="product-halo" aria-hidden="true" />

              <img

                className="story-product"

                style={productStyle}

                src={ASSETS.hero}

                alt="Croissant de manteiga dourado"

                fetchPriority="high"

              />

              <span className="product-caption">

                croissant de manteiga<br />



              </span>

            </div>

            {chapters.map((chapter, index) => {

              const distance = Math.abs(progress - chapter.at);

              const opacity = clamp(1 - distance / 0.12);

              const lift = progress < chapter.at ? 24 : -24;

              return (

                <article

                  className={`story-copy story-copy--chapter chapter-${index + 1}`}

                  key={chapter.number}

                  style={{

                    opacity,

                    transform: `translate3d(0, ${lift * (1 - opacity)}px, 0)`,

                  }}

                >

                  <p className="eyebrow">

                    <span>{chapter.number}</span>



                  </p>

                  <h2>

                    )

                  </h2>



                  <p className="chapter-detail">

                    <span className="detail-dot" />



                  </p>

                </article>

              );

            })}

            <div

              className="scroll-prompt"

              style={{ opacity: clamp(1 - progress * 8) }}

            >

              <i className="scroll-line" />

            </div>

            <aside className="story-nav" aria-label="Capítulos da história">

              {chapters.map((chapter, index) => (

                <button

                  key={chapter.number}

                  className={activeChapter === index ? 'is-active' : ''}

                  onClick={() => jumpToChapter(chapter)}



                >

                  <span>{chapter.number}</span>

                  <i />

                </button>

              ))}

            </aside>

            <div className="story-progress" aria-hidden="true">

              <span style={{ transform: `scaleY(${progress})` }} />

            </div>

          </div>

        </section>

        <section className="menu-section" id="menu" ref={menuRef}>

          <div className="section-heading">

            <div>

              <p className="eyebrow">Para comer agora</p>

              <h2>

                O que sai

                <br />

                <em>do forno.</em>

              </h2>

            </div>

            <p className="section-intro">

              Nada fica à espera. Nosso cardápio acompanha a hora do dia

              — e a vontade de cada pessoa.

            </p>

          </div>

          <div className="menu-search" id="busca">

            <input

              type="search"

              placeholder="Buscar produto..."

              value={searchTerm}

              onChange={(event) => setSearchTerm(event.target.value)}

            />

          </div>

          <nav className="menu-categories" aria-label="Categorias do cardápio">

            {categories.map((category) => (

              <a key={category.id} href={`#${category.id}`}>

                {category.name}

              </a>

            ))}

          </nav>

          {categories.map((category) => {

            const products = filteredItems.filter(

              (item) => item.category === category.id

            );

            if (products.length === 0) return null;

            return (

              <section

                className="menu-category"

                id={category.id}

                key={category.id}

              >

                <div className="menu-category-heading">

                  <h3>{category.name}</h3>

                  <small>♨</small>

                </div>

                <div className="menu-grid">

                  {products.map((item, index) => (

                    <article

                      className={`menu-card menu-card--${item.tone}`}

                      key={item.id}

                    >

                      <div className="menu-card-top">

                        <span>

                          {String(index + 1).padStart(2, '0')}

                        </span>

                        <span>Disponível hoje</span>

                      </div>

                      <div className="menu-image-wrap">

                        <img

                          src={item.image}

                          alt={item.name}

                          loading="lazy"

                        />

                      </div>

                      <div className="menu-card-info">

                        <div>

                          <h3>{item.name}</h3>

                          <p>{item.note}</p>

                        </div>

                        <strong>{formatPrice(item.price)}</strong>

                      </div>

                      <button

                        className="card-action"

                        aria-label={`Adicionar ${item.name} ao carrinho`}

                        onClick={() => addToCart(item)}

                      >

                        <PlusIcon />

                      </button>

                    </article>

                  ))}

                </div>

              </section>

            );

          })}

          {filteredItems.length === 0 && (

            <p className="menu-empty">

              Nenhum produto encontrado.

            </p>

          )}

          <div className="menu-footer">

            <span>O cardápio muda com o forno.</span>

            {/*

            <button onClick={() => window.alert('Pedido online em breve!')}>

              Ver disponibilidade <ArrowIcon />

            </button> */}

          </div>

          <div className="cart-summary" aria-live="polite">

            <div className="cart-summary-heading">

              <span>{cartQuantity} {cartQuantity === 1 ? 'item' : 'itens'} no carrinho</span>

              <strong>Total: {formatPrice(cartTotal)}</strong>

              <button className="summary-checkout" onClick={() => setCartOpen(true)} disabled={cart.length === 0}>Ir para sacola <ArrowIcon /></button>

            </div>

            {cart.length > 0 && (

              <div className="cart-items">

                {cart.map((item) => (

                  <div className="cart-item" key={item.id}>

                    <div>

                      <strong>{item.name}</strong>

                      <small>{formatPrice(item.price)} cada</small>

                    </div>

                    <div className="quantity-control">

                      <button aria-label={`Diminuir ${item.name}`} onClick={() => updateQuantity(item.id, -1)}>−</button>

                      <span>{item.quantity}</span>

                      <button aria-label={`Aumentar ${item.name}`} onClick={() => updateQuantity(item.id, 1)}>+</button>

                    </div>

                  </div>

                ))}

                <button className="clear-cart" onClick={() => setCart([])}>Limpar carrinho</button>

              </div>

            )}

          </div>

        </section>

        <section className="atelier-section" id="atelier">

          <div className="atelier-orbit" aria-hidden="true">

            <span>

              massa viva · forno aceso · todos os dias ·

            </span>

          </div>

          <div className="atelier-content">

            <h2>

              Um lugar para<br />

              <em>voltar.</em>

            </h2>

            <p>

              Entre pelo cheiro. Fique pelo pão. A nossa primeira

              fornada sai quando a cidade ainda está a acordar.

            </p>

            <div className="atelier-actions">
              <a className="atelier-location" href={MAPS_LINK} target="_blank" rel="noopener noreferrer">
                Encontrar a padaria <ArrowIcon />
              </a>
              <a className="atelier-whatsapp" href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
                Fale conosco no WhatsApp
              </a>
            </div>

          </div>

          <div className="atelier-meta">

            <span>{PADARIA_ADDRESS}</span>

            <span>Ter — Dom · 07:30 — 18:00</span>

            <span>© 2026 Padaria do Amanhã</span>

          </div>

        </section>

      </main>

    </div>

  );

}

export default App;
