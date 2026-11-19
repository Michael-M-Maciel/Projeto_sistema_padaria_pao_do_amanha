# Histórias de usuário e backlog

## Histórias

| ID | História | Critérios de aceitação | Prioridade |
| --- | --- | --- | --- |
| US01 | Como cliente, quero criar uma conta para fazer pedidos. | Nome, e-mail, WhatsApp e senha válidos criam um cliente; e-mail/número duplicados retornam 409. | Alta |
| US02 | Como cliente, quero entrar com e-mail e senha. | Login válido retorna JWT; credencial inválida retorna 401. | Alta |
| US03 | Como cliente, quero recuperar minha senha. | Token aleatório é enviado pelo canal configurado, expira em 30 minutos e só pode ser usado uma vez. | Alta |
| US04 | Como cliente, quero consultar o catálogo. | Somente produtos disponíveis são exibidos com preço e descrição. | Alta |
| US05 | Como cliente, quero montar carrinho e checkout. | Itens, endereço e pagamento são enviados para a API e o total inclui taxa de R$ 5,00. | Alta |
| US06 | Como cliente, quero consultar meus pedidos. | A API retorna somente pedidos vinculados ao usuário autenticado. | Alta |
| US07 | Como cliente, quero cancelar um pedido recebido. | Somente o dono cancela e apenas no status RECEBIDO. | Alta |
| US08 | Como gerente, quero visualizar indicadores. | Acesso sem token retorna 401, cliente retorna 403 e gerente recebe contadores. | Alta |
| US09 | Como gerente, quero controlar produtos e status. | Gerente ativa/desativa estoque e atualiza status de pedidos. | Média |

## Backlog incremental

1. Backend: autenticação, cadastro, validações e catálogo.
2. Backend: pedidos, autorização, persistência, recuperação e dashboard.
3. Frontend: catálogo, carrinho, autenticação, perfil e dashboard.
4. Entrega: testes, evidências, UML, manual e relatório final.

Itens futuros (gateway de pagamento, área de cobertura por CEP e geolocalização) dependem de
decisão do grupo e não devem ser apresentados como concluídos.
