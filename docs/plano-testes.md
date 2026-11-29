# Plano de testes

A suíte automatizada executada em JDK 21 possui 81 testes em `backend/target/surefire-reports`, com 0 falhas e 0 erros.

| ID | Cenário | Resultado esperado | Resultado obtido | Status | Evidência |
| --- | --- | --- | --- | --- | --- |
| CT01 | Cadastro válido | Cliente criado com senha BCrypt | Cadastro persistido com senha BCrypt; suíte com 81 testes aprovada | Automatizado aprovado | `CadastroIntegrationTest`, `CadastroServiceTest` |
| CT02 | E-mail duplicado | HTTP 409 | Teste aprovado | Automatizado aprovado | `CadastroIntegrationTest`, `CadastroServiceTest` |
| CT03 | Número duplicado | HTTP 409 distinto de e-mail | Teste aprovado | Automatizado aprovado | `CadastroIntegrationTest`, `CadastroServiceTest` |
| CT04 | Login válido | Retorna token JWT | Teste aprovado | Automatizado aprovado | `AuthIntegrationTest`, `AuthServiceTest`, `JwtServiceTest` |
| CT05 | Login inválido | HTTP 401 | Teste aprovado | Automatizado aprovado | `AuthIntegrationTest` |
| CT06 | Recuperação de senha | Resposta genérica, token com 30 minutos e uso único | Testes aprovados | Automatizado aprovado | `RecuperacaoSenhaServiceTest` |
| CT07 | Pedido válido | Cria pedido vinculado ao usuário, taxa R$ 5 e total correto | Teste aprovado | Automatizado aprovado | `PedidoCaminhoFelizIntegrationTest` |
| CT08 | Pedido abaixo de R$ 15 | HTTP 400; subtotal de R$ 15,00 aceito sem somar taxa | HTTP 400 verificado no endpoint; subtotal mínimo aceito pelo serviço | Automatizado aprovado | `PedidoRegrasNegocioIntegrationTest.pedidoAbaixoDeQuinzeReaisRetorna400`, `pedidoComSubtotalDeQuinzeReaisEhAceitoSemSomarTaxaAoMinimo` |
| CT09 | Pedido fora de 06h–20h no fuso Recife | HTTP 400; limites 06:00 e 20:00 aceitos | 05:59 e 20:01 recusados; 06:00 e 20:00 aceitos; relógio configurado em `America/Recife` | Automatizado aprovado | `PedidoRegrasNegocioIntegrationTest.pedidoAsCincoHorasECinquentaENoveRetorna400`, `pedidoAsSeisEhAceito`, `pedidoAsVinteHorasEhAceito`, `pedidoAsVinteHorasEUmMinutoEhRecusado`; `ValidacaoHorarioServiceTest` |
| CT10 | Dinheiro com troco menor que o total | HTTP 400; troco nulo recusado e igual ao total aceito | HTTP 400 verificado; nulo recusado e valor igual ao total aceito | Automatizado aprovado | `PedidoRegrasNegocioIntegrationTest.dinheiroComTrocoMenorQueTotalRetorna400`, `dinheiroSemTrocoEhRecusado`, `dinheiroComTrocoIgualAoTotalEhAceito` |
| CT11 | Cancelamento em RECEBIDO pelo dono | HTTP 204 e status CANCELADO | Teste aprovado | Automatizado aprovado | `PedidoAutorizacaoIntegrationTest` |
| CT12 | Cancelamento por outro usuário | 403 ou 404 sem cancelar | Teste aprovado | Automatizado aprovado | `PedidoAutorizacaoIntegrationTest` |
| CT13 | Pedido inexistente | 404 | Teste aprovado | Automatizado aprovado | `PedidoAutorizacaoIntegrationTest` |
| CT14 | Perfil do usuário autenticado | Retorna somente dados do próprio usuário | PENDENTE | Manual pendente | [PRINT: perfil] |
| CT15 | Cliente acessa `/dashboard` | HTTP 403 | PENDENTE no frontend; regra coberta pelo backend | Manual pendente | [PRINT: dashboard-cliente-negado] |
| CT16 | Gerente acessa dashboard | Contadores exibidos | Teste aprovado no backend | Automatizado aprovado | `GerenteIntegrationTest` |
| CT17 | Gerente altera status | Transição válida aceita; transição inválida retorna 409 | API aprovada nos testes automatizados; captura do fluxo visual pendente | Automatizado aprovado (API); manual pendente (interface) | `GerenteIntegrationTest.gerentePodeAplicarTransicoesValidas`, `gerenteRecebeConflitoAoAplicarTransicaoInvalida`; [PRINT: gerente-status] |
| CT18 | Gerente altera estoque | Produto ativado/desativado | PENDENTE no frontend | Manual pendente | [PRINT: gerente-estoque] |
| CT19 | Responsividade desktop | Layout em 1366 px sem cortes | PENDENTE | Manual pendente | [PRINT: responsivo-desktop] |
| CT20 | Responsividade tablet | Layout em 768 px sem cortes | PENDENTE | Manual pendente | [PRINT: responsivo-tablet] |
| CT21 | Responsividade celular | Layout em 390 px sem cortes e botão da sacola visível | PENDENTE | Manual pendente | [PRINT: responsivo-celular] |
| CT22 | Login válido no frontend | Redireciona para perfil ou dashboard conforme perfil | PENDENTE | Manual pendente | [PRINT: login-valido] |
| CT23 | Login inválido no frontend | Mensagem de erro sem salvar senha | PENDENTE | Manual pendente | [PRINT: login-invalido] |
| CT24 | Cadastro incompleto no frontend | Validação impede envio | PENDENTE | Manual pendente | [PRINT: cadastro-incompleto] |
| CT25 | Recuperação de senha no frontend | Mensagem genérica e tela de redefinição disponíveis | PENDENTE | Manual pendente | [PRINT: recuperacao-senha] |
| CT26 | Carrinho persistido | A chave `paoDoAmanhaCarrinho` preserva itens após recarregar | PENDENTE | Manual pendente | [PRINT: carrinho-persistido] |
| CT27 | Cardápio por categorias | Produtos reais agrupados pela categoria da API | PENDENTE | Manual pendente | [PRINT: cardapio-categorias] |
| CT28 | Busca sem resultado | Mensagem clara de nenhum produto | PENDENTE | Manual pendente | [PRINT: cardapio-busca-vazia] |
| CT29 | Produto indisponível | Card esmaecido e botão desabilitado | PENDENTE | Manual pendente | [PRINT: produto-indisponivel] |
| CT30 | Hotspots da Home | Não aparecem durante a reprodução; aparecem quando o vídeo termina | PENDENTE | Manual pendente | [PRINT: home-hotspots-apos-video] |
| CT31 | Navegação pelos hotspots | Pães, Croissant e Pão de queijo abrem “Pães e Salgados”; Doces abre “Doces e Bolos”; Café abre “Bebidas Quentes” | PENDENTE | Manual pendente | [PRINT: home-hotspots-categorias] |
| CT32 | Cardápio sem parâmetro | Abrir `/cardapio` sem `categoria` mantém o fluxo normal do catálogo | PENDENTE | Manual pendente | [PRINT: cardapio-sem-parametro] |
| CT33 | Categoria inexistente na URL | Não ocorre salto para uma seção inexistente nem erro na página | PENDENTE | Manual pendente | [PRINT: cardapio-categoria-inexistente] |
| CT34 | Movimento reduzido na Home | Com “reduzir animações” ativo, o vídeo ainda toca e os hotspots só aparecem ao terminar | PENDENTE | Manual pendente | [PRINT: home-reduzir-animacoes] |
| CT35 | Home em tela estreita | Em largura de até 768 px, hotspots ficam ocultos e a chamada principal para o cardápio permanece disponível | PENDENTE | Manual pendente | [PRINT: home-celular-hotspots-ocultos] |

## Distribuição automatizada

| Arquivo | Testes |
| --- | ---: |
| `AuthIntegrationTest` | 11 |
| `CadastroIntegrationTest` | 10 |
| `GerenteIntegrationTest` | 15 |
| `PedidoAutorizacaoIntegrationTest` | 5 |
| `JarApplicationTests` | 1 |
| `AuthServiceTest` | 5 |
| `CadastroServiceTest` | 4 |
| `JwtServiceTest` | 6 |
| `PedidoCaminhoFelizIntegrationTest` | 1 |
| `PedidoRegrasNegocioIntegrationTest` | 15 |
| `RecuperacaoSenhaServiceTest` | 3 |
| `ValidacaoHorarioServiceTest` | 4 |
| `HorarioConfigTest` | 1 |
| **Total** | **81** |
