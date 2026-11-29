# Manual do usuário

## Acesso ao sistema

O frontend roda em `http://localhost:5173` e o backend em `http://localhost:8080`. Acesse pelo navegador moderno no celular, tablet ou computador.

[PRINT: tela inicial]

## Tela inicial

1. Ao abrir a Home, o vídeo do hero começa automaticamente, sem áudio e sem repetir em loop.
2. Aguarde o vídeo terminar. Só então aparecem os itens clicáveis no último quadro: Pães, Doces, Croissant, Pão de queijo e Café.
3. Clique em um item para abrir o cardápio já direcionado à categoria correspondente. Pães, Croissant e Pão de queijo abrem “Pães e Salgados”; Doces abre “Doces e Bolos”; Café abre “Bebidas Quentes”.
4. Ao sair da Home e voltar, a página é montada novamente e o vídeo começa do início.
5. Em telas de até 768 px, os hotspots são ocultados; use **VER CARDÁPIO & COMPRAR** para abrir o catálogo.

[PRINT: home-hotspots]

## Cadastro

1. Clique em **Cadastrar**.
2. Informe nome, e-mail, WhatsApp e senha.
3. Use uma senha entre 8 e 72 caracteres.
4. Confirme o cadastro e faça login.

[PRINT: tela de cadastro]

## Login

1. Informe e-mail e senha.
2. O sistema guarda o JWT no navegador.
3. Cliente abre o perfil; gerente abre o painel.

[PRINT: tela de login]

## Recuperação de senha

1. Clique em **Esqueci a senha**.
2. Informe o e-mail.
3. O backend responde sempre da mesma forma, mesmo que o e-mail não exista.
4. Receba o token pelo webhook/canal de WhatsApp configurado e funcional.
5. Informe token e nova senha na tela de redefinição.

[PRINT: recuperação de senha]

O token expira em 30 minutos e só pode ser usado uma vez. Se o webhook não estiver configurado ou falhar, o sistema não disponibiliza o token pela API; nesse ambiente, a redefinição não pode ser concluída pelo fluxo público.

## Cardápio

1. Abra o cardápio.
2. Use busca ou chips de categoria.
3. Clique em **+** para adicionar ao carrinho.
4. Produtos indisponíveis ficam desabilitados.

[PRINT: cardápio]

Os links dos itens da Home abrem o cardápio com `?categoria=<id>`. A página aguarda o carregamento dos produtos e rola até a seção correspondente, se ela existir. Ao abrir `/cardapio` sem parâmetro, o catálogo começa normalmente; um ID inexistente não faz a página saltar para outra seção.

## Carrinho

1. Abra o carrinho pela sacola.
2. Aumente, diminua ou remova itens.
3. Informe CEP, logradouro e número.
4. Selecione cartão, débito, Pix ou dinheiro.
5. Em dinheiro, informe um troco maior ou igual ao total.

[PRINT: carrinho preenchido]

O subtotal mínimo é R$ 15,00 sem o frete. A taxa fixa é R$ 5,00.

## Checkout e pedido

1. Confira endereço e pagamento.
2. Clique em **Fechar pedido**.
3. Fora do horário 06h–20h no fuso America/Recife, o backend rejeita o pedido.

[PRINT: pedido concluído]

O pagamento indicado não representa integração financeira real.

## Acompanhamento e cancelamento

1. Abra **Perfil**.
2. Consulte os dados e pedidos próprios.
3. Somente pedido em `RECEBIDO` pode ser cancelado pelo dono.

[PRINT: perfil e pedidos]

## Painel do gerente

1. Entre com uma conta de perfil GERENTE.
2. Consulte indicadores e pedidos.
3. Altere status e disponibilidade dos produtos.

[PRINT: dashboard do gerente]

Perfis FUNCIONARIO e ENTREGADOR existem no enum, mas ainda não possuem páginas ou rotas próprias no MVP atual.
