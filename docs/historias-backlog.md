# Histórias de usuário e backlog

Status baseado no código atual, não em intenção futura.

| ID | História | Prioridade | Sprint | Status |
| --- | --- | --- | --- | --- |
| US01 | Como cliente, quero criar uma conta para realizar pedidos. | Alta | Sprint 1 | Implementada |
| US02 | Como cliente, quero entrar com e-mail e senha. | Alta | Sprint 1 | Implementada |
| US03 | Como cliente, quero recuperar minha senha por um token seguro. | Alta | Sprint 1 | Implementada |
| US04 | Como cliente, quero consultar produtos disponíveis. | Alta | Sprint 2 | Implementada |
| US05 | Como cliente, quero montar carrinho e enviar um pedido. | Alta | Sprint 2 | Implementada |
| US06 | Como cliente, quero consultar meus pedidos. | Alta | Sprint 2 | Implementada |
| US07 | Como cliente, quero cancelar um pedido próprio enquanto está em RECEBIDO. | Alta | Sprint 2 | Implementada |
| US08 | Como gerente, quero consultar indicadores. | Alta | Sprint 3 | Implementada |
| US09 | Como gerente, quero ver o nome e WhatsApp do cliente e alterar status somente para uma transição permitida, além de atualizar a disponibilidade dos produtos. | Alta | Sprint 3 | Implementada |
| US10 | Como usuário autenticado, quero consultar meus dados em meu perfil. | Média | Sprint 2 | Implementada |
| US11 | Como equipe, queremos separar os papéis de funcionário e entregador. | Média | Trabalho futuro | Fora do MVP |
| US12 | Como cliente, quero ser informado em tempo real sobre mudanças de status. | Média | Trabalho futuro | Fora do MVP |
| US13 | Como cliente, quero avaliar o pedido entregue. | Baixa | Trabalho futuro | Fora do MVP |
| US14 | Como gerente, quero criar cupons de desconto. | Baixa | Trabalho futuro | Fora do MVP |
| US15 | Como cliente, quero validar meu endereço por área de cobertura ou CEP. | Alta | Trabalho futuro | Fora do MVP |
| US16 | Como cliente, quero pagar por um gateway real de cartão ou Pix. | Alta | Trabalho futuro | Fora do MVP |
| US17 | Como cliente, quero abrir o contato da padaria pelo WhatsApp para tirar dúvidas. | Média | Trabalho futuro | Parcial: há atalho de contato; não há conversa integrada ao pedido. |
| US18 | Como visitante, quero clicar em um item destacado no quadro final da Home para abrir sua categoria no cardápio. | Média | Ajuste do frontend | Implementada |

Os IDs deste backlog foram reorganizados em relação ao PDF de referência. A correspondência entre as 19 histórias do PDF e os IDs/controles atuais está em [matriz-conformidade-roteiro.md](matriz-conformidade-roteiro.md); por exemplo, o US09 atual é a história do gerente, enquanto o cancelamento do PDF US09 corresponde ao US07 atual.

## Evidência principal

- Cadastro e login: `backend/src/main/java/com/paodoamanha/jar/controller/AuthController.java` e `CadastroController.java`.
- Catálogo: `backend/src/main/java/com/paodoamanha/jar/controller/CatalogoController.java`.
- Navegação Home → categoria: `frontend/src/pages/HomePage.tsx` e `frontend/src/pages/CatalogPage.tsx`.
- Pedidos e cancelamento: `backend/src/main/java/com/paodoamanha/jar/controller/PedidoController.java`.
- Perfil: `backend/src/main/java/com/paodoamanha/jar/controller/UsuarioController.java`.
- Gerente: `backend/src/main/java/com/paodoamanha/jar/controller/GerenteController.java`.
