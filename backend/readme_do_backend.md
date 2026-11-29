# Backend — Padaria Pão do Amanhã

API REST do MVP, implementada em Java 21, Spring Boot 4.1.2, Spring Security, JWT e Spring Data JPA. O banco configurado por padrão é H2 em arquivo; PostgreSQL aparece como dependência, mas não está configurado como banco ativo.

## Executar

No PowerShell, dentro de `backend/`:

```powershell
$env:JWT_SECRET = "<defina-um-segredo-local-com-pelo-menos-32-caracteres>"
# Opcional: cria as contas de demonstração.
$env:SEED_SENHA = "<senha-local-de-desenvolvimento>"
.\mvnw.cmd spring-boot:run
```

`JWT_SECRET` é obrigatório e deve ter pelo menos 32 bytes UTF-8. Tokens expiram em 60 minutos. `SEED_SENHA` é opcional; se definida, cria contas para os perfis GERENTE, FUNCIONARIO, ENTREGADOR e CLIENTE, sem sobrescrever contas já existentes. Não versione segredos.

### Produtos iniciais

`CargaDadosConfig` insere os produtos iniciais somente quando o nome ainda não existe. Entre eles estão Café Expresso e Capuccino, ambos na categoria `Bebidas`; o frontend agrupa essa categoria com o rótulo `Bebidas Quentes`.

`N8N_WEBHOOK_URL` é opcional. Se configurada, o webhook é chamado para novo pedido e recuperação de senha; não há notificação de mudança de status. Se não estiver configurado, o token de recuperação não é exposto pela API.

A API fica em `http://localhost:8080`. O H2 persiste em `backend/data/paodoamanhadb`; o console local fica em `/h2-console`. Os testes usam H2 em memória.

## Endpoints implementados

| Método | Rota | Acesso | Resposta de sucesso |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Público | `200`, `LoginResponseDTO` |
| POST | `/api/auth/cadastro` | Público | `201`, `UsuarioResponseDTO` |
| POST | `/api/auth/recuperar-senha` | Público | `200`, mensagem genérica |
| POST | `/api/auth/redefinir-senha` | Público | `204` |
| GET | `/api/catalogo` | Público | `200`, lista de `ProdutoResponseDTO` |
| GET | `/api/catalogo/categoria/{categoria}` | Público | `200`, lista de `ProdutoResponseDTO` |
| POST | `/api/pedidos` | JWT, perfil CLIENTE | `201`, `PedidoResponseDTO` |
| GET | `/api/pedidos` | JWT autenticado | `200`, pedidos do usuário autenticado |
| PATCH | `/api/pedidos/{idPedido}/cancelar` | JWT, perfil CLIENTE; somente dono em `RECEBIDO` | `204` |
| GET | `/api/usuarios/me` | JWT autenticado | `200`, `UsuarioResponseDTO` |
| GET | `/api/gerente/dashboard` | JWT, perfil GERENTE | `200`, `DashboardGerenteDTO` |
| GET | `/api/gerente/pedidos` | JWT, perfil GERENTE | `200`, lista de `PedidoGerenteDTO` |
| PATCH | `/api/gerente/pedidos/{idPedido}/status` | JWT, perfil GERENTE | `200`, `PedidoGerenteDTO` |
| PATCH | `/api/gerente/produtos/{idProduto}/estoque` | JWT, perfil GERENTE | `200`, `ProdutoResponseDTO` |

As rotas do funcionário e do entregador não estão implementadas. As respostas de erro da API usam `{ "status": número, "mensagem": "..." }`; erros de autorização retornam 401 ou 403. No painel do gerente, pedido/produto inexistente retorna 404 e transição de status inválida retorna 409.

## Contratos principais

### Criar pedido

`POST /api/pedidos` recebe endereço, forma de pagamento, troco opcional e itens com `idProduto` e `quantidade`. O cliente não envia subtotal nem preço: o backend consulta os produtos e calcula o total.

```json
{
  "cepEntrega": "50010-000",
  "logradouro": "Rua das Flores",
  "numero": "123",
  "complemento": "",
  "pontoReferencia": "Próximo à praça",
  "formaPagamento": "DINHEIRO",
  "trocoPara": 30.00,
  "itens": [
    { "idProduto": 1, "quantidade": 2 }
  ]
}
```

`PedidoResponseDTO` contém `idPedido`, `dataHora`, `status`, `formaPagamento`, `taxaEntrega`, `valorTotal`, `trocoPara`, endereço e `itens`. Cada item contém `idItem`, `quantidade`, `precoUnitario` e `produto` (`ProdutoResponseDTO`).

### Respostas de pedidos e catálogo

- `ProdutoResponseDTO`: `idProduto`, `nome`, `descricao`, `preco`, `categoria`, `disponivelEstoque`.
- `PedidoGerenteDTO`: dados do pedido, itens achatados (`idProduto`, `nomeProduto`, `quantidade`, `precoUnitario`), `nomeCliente` e `numeroCliente`. Não inclui e-mail nem senha/hash.
- `DashboardGerenteDTO`: `totalPedidos`, `pedidosRecebidos`, `pedidosEmPreparacao`, `pedidosSaiuParaEntrega`, `pedidosEntregues`, `pedidosCancelados`.
- `UsuarioResponseDTO`: `id`, `nome`, `email`, `numero`, `perfil`; não inclui senha/hash.
- `LoginResponseDTO`: `token`, `tipo`, `expiraEmSegundos`, `nome`, `perfil`.

### Atualizações do gerente

`PATCH /api/gerente/pedidos/{idPedido}/status` recebe `{ "status": "EM_PREPARACAO" }`. Transições válidas: `RECEBIDO -> EM_PREPARACAO|CANCELADO`, `EM_PREPARACAO -> SAIU_PARA_ENTREGA|CANCELADO` e `SAIU_PARA_ENTREGA -> ENTREGUE`. `ENTREGUE` e `CANCELADO` são finais; repetir o status atual também retorna 409.

`PATCH /api/gerente/produtos/{idProduto}/estoque` recebe `{ "disponivel": false }`.

## Regras de negócio implementadas

- Taxa fixa de R$ 5,00; subtotal mínimo de R$ 15,00, sem a taxa.
- Pedidos aceitos das 06h às 20h no fuso `America/Recife`, inclusive nos limites.
- Em dinheiro, `trocoPara` é obrigatório e deve ser maior ou igual ao total; nas outras formas de pagamento fica `null`.
- Itens repetidos do mesmo produto são agrupados e suas quantidades somadas.
- Produto inexistente ou indisponível (inclusive estoque `null`) recusa o pedido.
- O cliente só cancela pedido próprio em `RECEBIDO`.
- Senhas usam BCrypt; token de recuperação aleatório é persistido como hash, expira em 30 minutos e só pode ser usado uma vez.

## Testes

Na pasta `backend/`:

```powershell
.\mvnw.cmd test
```

Na auditoria de 27/11/2026, a suíte concluiu com 81 testes, 0 falhas e 0 erros. Os resultados estão em `backend/target/surefire-reports/`; a matriz detalhada e os casos manuais pendentes estão em [`../docs/plano-testes.md`](../docs/plano-testes.md).
