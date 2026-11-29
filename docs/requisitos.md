# Requisitos e rastreabilidade

Esta tabela usa o código atual como fonte da verdade.

## Requisitos funcionais

| ID | Descrição | Status | Evidência no código |
| --- | --- | --- | --- |
| RF01 | Consultar catálogo por categoria e mostrar produtos ativos. | Implementado | `backend/src/main/java/com/paodoamanha/jar/controller/CatalogoController.java`; `frontend/src/pages/CatalogPage.tsx` |
| RF02 | Adicionar, remover e alterar quantidade no carrinho. | Implementado | `frontend/src/contexts/CartContext.tsx`; `frontend/src/pages/CartPage.tsx` |
| RF03 | Validar CEP e bloquear entrega fora da área de cobertura. | Fora do MVP | `CriarPedidoDTO` só valida tamanho do CEP. Não há lista de CEP nem geolocalização no backend. |
| RF04 | Calcular subtotal, taxa de entrega e total. | Implementado | `backend/src/main/java/com/paodoamanha/jar/service/PedidoService.java`; `frontend/src/pages/CartPage.tsx` |
| RF05 | Selecionar Pix, crédito, débito ou dinheiro e validar troco. | Parcial | `FormaPagamento.java` aceita quatro formas; `PedidoService.java` valida troco, mas não há gateway. |
| RF06 | Exibir status do pedido ao cliente. | Parcial | `Pedido.java`, `StatusPedido.java` e `ProfilePage.tsx`; não há atualização em tempo real por WebSocket/push. |
| RF07 | Painel do gerente lista pedidos com nome e WhatsApp do cliente e permite atualizar status somente por transições válidas, além de consultar indicadores. | Parcial | `GerenteController.java`, `GerenteService.java`, `StatusPedido.java` e `frontend/src/pages/DashboardPage.tsx`; não há perfis/rotas separados para funcionário e entregador. |
| RF08 | Bloquear pedidos fora do horário comercial. | Implementado | `ValidacaoHorarioService.java`; `HorarioConfig.java` usa `America/Recife`. |
| RF09 | Login, cadastro e recuperação de senha. | Implementado | `AuthController.java`, `CadastroController.java`, `RecuperacaoSenhaController.java`; páginas React em `AuthPages.tsx`. |
| RF10 | Consultar histórico de pedidos anteriores. | Implementado | `PedidoController.java`; `ProfilePage.tsx`. |
| RF11 | Ativar ou desativar produto em estoque. | Implementado | `GerenteController.java`; `GerenteService.java`; `DashboardPage.tsx`. |
| RF12 | Botão de ajuda pelo WhatsApp. | Parcial | Home mostra número e WhatsApp; `NotificacaoWhatsAppService.java` envia notificações apenas por webhook configurado. |
| RF13 | Notificações automáticas em mudanças de status. | Fora do MVP | `GerenteService.java` altera status, mas não chama uma rotina de notificação automática. |
| RF14 | Criar e validar cupons. | Fora do MVP | Não existe entidade, serviço ou endpoint de cupom. |
| RF15 | Avaliar pedido entregue. | Fora do MVP | Não existe entidade, rota ou interface de avaliação. |
| RF16 | Navegar da Home para a categoria do cardápio ao clicar em um item destacado após o vídeo. | Implementado | `frontend/src/pages/HomePage.tsx` cria links com `?categoria=`; `frontend/src/pages/CatalogPage.tsx` lê o parâmetro após carregar os produtos e rola para a seção existente. |

## Regras de negócio

| ID | Descrição | Status | Evidência no código |
| --- | --- | --- | --- |
| RN01 | Taxa fixa de entrega de R$ 5,00. | Implementado | `PedidoService.java`, constante `TAXA_ENTREGA`. |
| RN02 | Em dinheiro, troco maior ou igual ao total. | Implementado | `PedidoService.java`. |
| RN03 | Pedidos somente das 06h às 20h no fuso America/Recife. | Implementado | `ValidacaoHorarioService.java`; `HorarioConfig.java`. |
| RN04 | Subtotal mínimo de R$ 15,00 sem a taxa. | Implementado | `PedidoService.java`, constante `VALOR_MINIMO_SUBTOTAL`. |
| RN05 | Cancelamento pelo app somente em RECEBIDO. | Implementado | `StatusPedido.java`; `PedidoService.cancelarPedidoPeloCliente`. |

## Requisitos não funcionais

| ID | Descrição | Status | Evidência no código |
| --- | --- | --- | --- |
| RNF01 | Validação de CEP em menos de 2 segundos. | Fora do MVP | Não existe consulta externa de CEP ou área de cobertura. |
| RNF02 | Senhas com hash e dados completos de cartão não armazenados. | Implementado | `Usuario.senhaHash`; `SecurityConfig.passwordEncoder` usa BCrypt; não há dados de cartão no modelo. |
| RNF03 | Interface responsiva mobile. | Implementado | `frontend/src/styles.css` inclui regras responsivas e oculta os hotspots em larguras de até 768 px; a validação visual manual por dispositivo permanece pendente. |
| RNF04 | Disponibilidade no horário comercial. | Parcial | Aplicação local depende dos processos backend/front iniciados; não há monitoramento nem SLA implantado. |
| RNF05 | Compatibilidade Android/iOS. | Parcial | Frontend web responsivo; não há aplicativo nativo. |
| RNF06 | Backup diário automático. | Fora do MVP | H2 em arquivo; não há rotina automática de backup/restauração. |
| RNF07 | Acessibilidade e alto contraste. | Parcial | Labels, foco visível, aria-live e `prefers-reduced-motion`; ainda pendem validação formal e ajustes. |
