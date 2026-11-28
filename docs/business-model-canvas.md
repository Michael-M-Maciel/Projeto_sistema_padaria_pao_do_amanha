# Business Model Canvas

| Bloco | Definição |
| --- | --- |
| **Segmentos de clientes** | Moradores da área de atendimento, trabalhadores e famílias que compram produtos de padaria. |
| **Proposta de valor** | Catálogo web, envio de pedidos e consulta do histórico/status; o cliente consulta o status novamente no perfil, sem atualização em tempo real. |
| **Canais** | Site responsivo e contato via WhatsApp. Um webhook opcional pode enviar aviso de novo pedido e token de recuperação. |
| **Relacionamento** | Autoatendimento, histórico de pedidos e contato com a padaria; notificações automáticas de mudança de status não estão implementadas. |
| **Fontes de receita** | Venda dos produtos e taxa de entrega. |
| **Recursos-chave** | API Java/Spring, banco persistente, interface web, catálogo e equipe da padaria. |
| **Atividades-chave** | Cadastrar produtos, receber pedidos, preparar, entregar e atualizar estoque/status. |
| **Parcerias-chave** | n8n/WAHA como integração opcional de webhook e fornecedores de insumos. |
| **Estrutura de custos** | Insumos, operação da padaria, entrega, hospedagem e manutenção do sistema. |

O Canvas descreve o modelo de negócio pretendido. No MVP atual não há cálculo de cobertura por CEP, roteamento de entregas, gateway de pagamento ou notificações de status; detalhes estão em [requisitos.md](requisitos.md).
