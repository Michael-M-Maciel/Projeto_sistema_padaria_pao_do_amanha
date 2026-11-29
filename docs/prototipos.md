# Protótipos e telas

As imagens em `frontend/src/docs/prototipos/` são referências visuais, não mockups navegáveis no Figma ou no Penpot. As telas abaixo existem no frontend React atual. As regras do sistema implementado são a referência para corrigir divergências dos conceitos.

Os três conceitos visuais estão em [`01_tela_inicial.jpeg`](../frontend/src/docs/prototipos/imagens/01_tela_inicial.jpeg), [`03_cardapio.jpeg`](../frontend/src/docs/prototipos/imagens/03_cardapio.jpeg) e [`04_carrinho.jpeg`](../frontend/src/docs/prototipos/imagens/04_carrinho.jpeg). Os nomes, produtos e valores ilustrados não são dados da API.

**Divergência do conceito de carrinho:** a imagem do carrinho apresenta “Calcular Frete (CEP)” e entrega até 22h. O sistema implementado não calcula frete por CEP: aplica taxa fixa de R$ 5,00 (RN01) e aceita pedidos das 06h às 20h no fuso `America/Recife` (RN03). Portanto, vale a regra do sistema; a imagem precisa ser atualizada no mockup futuro.

## Home

- **Objetivo:** apresentar a padaria e permitir acesso direto às categorias do cardápio.
- **Página real:** [HomePage.tsx](../frontend/src/pages/HomePage.tsx).
- **Componentes:** vídeo do hero (`padaria03.mp4`), chamada principal para o cardápio, hotspots de Pães, Doces, Croissant, Pão de queijo e Café, informações de contato e seção de história.
- **Comportamento:** os hotspots são links estáticos e só são renderizados quando o vídeo dispara `onEnded`; cada link abre `/cardapio?categoria=<id>`. Ao voltar à rota inicial, a página monta novamente e o vídeo recomeça.
- **Mobile:** em larguras de até 768 px os hotspots ficam ocultos; a chamada principal para o cardápio permanece como caminho disponível.
- **Protótipo visual:** `01_tela_inicial.jpeg` é uma referência visual, não um mockup navegável. As imagens em `frontend/src/docs/prototipos/` não representam protótipos interativos.

## Login

- **Objetivo:** autenticar cliente ou gerente.
- **Página real:** `frontend/src/pages/AuthPages.tsx`.
- **Componentes:** formulário de e-mail e senha, mensagens de erro, cadastro e recuperação.
- **Regras:** login válido guarda o JWT no localStorage; 401 mostra erro.
- **Protótipo visual:** pendente.
- **Mockup:** precisa ser desenhado no Figma/Penpot com estados válido, inválido e carregando.

## Cadastro

- **Objetivo:** criar conta de cliente.
- **Página real:** `frontend/src/pages/AuthPages.tsx`.
- **Componentes:** nome, e-mail, WhatsApp e senha.
- **Regras:** e-mail e número duplicados devem mostrar conflitos; senha mínima de 8 caracteres.
- **Protótipo visual:** pendente.
- **Mockup:** precisa de estados vazio, preenchido, conflito 409 e sucesso.

## Dashboard do gerente

- **Objetivo:** acompanhar indicadores e alterar pedidos e estoque.
- **Página real:** `frontend/src/pages/DashboardPage.tsx`.
- **Componentes:** contadores, pedidos, status e estoque rápido.
- **Regras:** somente perfil GERENTE acessa; cliente recebe tela de acesso negado.
- **Protótipo visual:** pendente.
- **Mockup:** precisa mostrar estados carregando, autorizado e acesso negado.

## Funcionalidade principal: cardápio, carrinho e checkout

- **Objetivo:** selecionar produtos e fechar pedido.
- **Páginas reais:** `CatalogPage.tsx` e `CartPage.tsx`.
- **Componentes:** hero de catálogo, busca, chips sticky, cards, carrinho persistido, endereço, pagamento e resumo.
- **Regras:** taxa R$ 5, mínimo R$ 15, troco em dinheiro e horário 06h–20h no backend.
- **Protótipo visual:** há conceitos de início, cardápio e carrinho nas imagens versionadas; não há mockup navegável nem fluxo de checkout completo.
- **Mockups pendentes:** cardápio desktop/mobile, carrinho vazio/preenchido e checkout. Corrigir no conceito do carrinho o frete por CEP e horário até 22h; o sistema implementado (taxa fixa de R$ 5,00 e horário 06h–20h) é a referência.

## Perfil

- **Objetivo:** consultar dados e pedidos próprios e cancelar pedido recebido.
- **Página real:** `ProfilePage.tsx`.
- **Componentes:** dados do usuário, lista de pedidos, estado vazio e botão de cancelamento.
- **Regras:** rota protegida; cancelamento só aparece em RECEBIDO.
- **Protótipo visual:** pendente.
- **Mockup:** precisa mostrar perfil carregando, sem pedidos e pedido cancelável.
