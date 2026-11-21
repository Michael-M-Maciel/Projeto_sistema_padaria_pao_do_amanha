# Plano de testes e evidências

## Testes executados

Comando: `backend\mvnw.cmd test`, usando JDK 21.

| Cenário | Resultado |
| --- | --- |
| Cadastro, login e JWT | 35 testes iniciais passaram |
| Validação de telefone e conflito de e-mail/número | Passou |
| Pedido válido, total, taxa e itens persistidos | Passou |
| Cliente cancela pedido próprio | Passou |
| Cliente tenta cancelar pedido de outro | 403, passou |
| Pedido inexistente | 404, passou |
| Perfil e histórico próprios | Passou |
| Recuperação: desconhecido, token válido e expirado | Passou |
| Dashboard: 401, 403 e gerente autorizado | Passou |
| Suíte completa após as etapas | 41 testes, 0 falhas, 0 erros |

## Pendências de validação

- Testar a API com o Maven na máquina de apresentação e capturar evidências visuais.
- Validar a entrega real da mensagem n8n/WAHA com URL de homologação, nunca com segredo no Git.
- Testar navegação do frontend em desktop, tablet e smartphone.
- Definir e testar a área de cobertura por CEP com o grupo.
