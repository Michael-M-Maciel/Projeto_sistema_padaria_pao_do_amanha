# Protótipos e telas

As imagens em `frontend/src/docs/prototipos/` são referências visuais. Ainda não são mockups navegáveis no Figma ou no Penpot. As telas abaixo existem no frontend React atual.

## Login

- **Objetivo:** autenticar cliente ou gerente.
- **Página real:** `frontend/src/pages/AuthPages.tsx`.
- **Componentes:** formulário de e-mail e senha, mensagens de erro, cadastro e recuperação.
- **Regras:** login válido guarda o JWT no localStorage; 401 mostra erro.
- **Mockup:** precisa ser desenhado no Figma/Penpot com estados válido, inválido e carregando.

## Cadastro

- **Objetivo:** criar conta de cliente.
- **Página real:** `frontend/src/pages/AuthPages.tsx`.
- **Componentes:** nome, e-mail, WhatsApp e senha.
- **Regras:** e-mail e número duplicados devem mostrar conflitos; senha mínima de 8 caracteres.
- **Mockup:** precisa de estados vazio, preenchido, conflito 409 e sucesso.

## Dashboard do gerente

- **Objetivo:** acompanhar indicadores e alterar pedidos e estoque.
- **Página real:** `frontend/src/pages/DashboardPage.tsx`.
- **Componentes:** contadores, pedidos, status e estoque rápido.
- **Regras:** somente perfil GERENTE acessa; cliente recebe tela de acesso negado.
- **Mockup:** precisa mostrar estados carregando, autorizado e acesso negado.

## Funcionalidade principal: cardápio, carrinho e checkout

- **Objetivo:** selecionar produtos e fechar pedido.
- **Páginas reais:** `CatalogPage.tsx` e `CartPage.tsx`.
- **Componentes:** hero de catálogo, busca, chips sticky, cards, carrinho persistido, endereço, pagamento e resumo.
- **Regras:** taxa R$ 5, mínimo R$ 15, troco em dinheiro e horário 06h–20h no backend.
- **Mockups:** cardápio desktop, cardápio mobile, carrinho vazio, carrinho preenchido e checkout.

## Perfil

- **Objetivo:** consultar dados e pedidos próprios e cancelar pedido recebido.
- **Página real:** `ProfilePage.tsx`.
- **Componentes:** dados do usuário, lista de pedidos, estado vazio e botão de cancelamento.
- **Regras:** rota protegida; cancelamento só aparece em RECEBIDO.
- **Mockup:** precisa mostrar perfil carregando, sem pedidos e pedido cancelável.
