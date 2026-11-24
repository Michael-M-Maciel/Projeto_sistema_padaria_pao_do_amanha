# Backend - Padaria Pão do Amanhã

Backend da API REST do projeto acadêmico do curso de Ciência da Computação da UNIFG.

## Tecnologias

- Java 21
- Spring Boot 4.1.2
- Spring Security e JWT
- Spring Data JPA
- H2 em arquivo
- Maven

O banco padrão é persistente em `backend/data/paodoamanhadb`:

```text
jdbc:h2:file:./data/paodoamanhadb
```

Os testes usam H2 em memória.

## Executar

No diretório `backend/`:

```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.9.10-hotspot"
$env:JWT_SECRET = "segredo-local-com-pelo-menos-32-caracteres"
$env:SEED_SENHA = "senha-de-desenvolvimento"
.\mvnw.cmd spring-boot:run
```

A API fica em `http://localhost:8080`.

## Endpoints reais

| Método | Rota | Acesso | Função |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Público | Login e retorno do JWT |
| POST | `/api/auth/cadastro` | Público | Cadastro de cliente |
| POST | `/api/auth/recuperar-senha` | Público | Solicitar token de recuperação |
| POST | `/api/auth/redefinir-senha` | Público | Redefinir senha com token |
| GET | `/api/catalogo` | Público | Listar produtos disponíveis |
| GET | `/api/catalogo/categoria/{categoria}` | Público | Listar por categoria |
| POST | `/api/pedidos` | JWT, perfil CLIENTE | Criar pedido |
| GET | `/api/pedidos` | JWT autenticado | Listar pedidos do usuário |
| PATCH | `/api/pedidos/{idPedido}/cancelar` | JWT, perfil CLIENTE | Cancelar pedido próprio em RECEBIDO |
| GET | `/api/usuarios/me` | JWT autenticado | Dados do usuário autenticado |
| GET | `/api/gerente/dashboard` | JWT, perfil GERENTE | Indicadores |
| GET | `/api/gerente/pedidos` | JWT, perfil GERENTE | Listar pedidos |
| PATCH | `/api/gerente/pedidos/{idPedido}/status` | JWT, perfil GERENTE | Alterar status |
| PATCH | `/api/gerente/produtos/{idProduto}/estoque` | JWT, perfil GERENTE | Alterar disponibilidade |

## Exemplo de criação de pedido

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

## Regras implementadas

- Senhas armazenadas como hash BCrypt.
- JWT com perfil do usuário.
- Total = subtotal dos itens + taxa fixa de R$ 5,00.
- Subtotal mínimo de R$ 15,00.
- Dinheiro exige troco maior ou igual ao total.
- Pedidos permitidos entre 06h e 20h no fuso `America/Recife`.
- Cancelamento pelo cliente somente no status `RECEBIDO` e pelo dono.
- Recuperação por token aleatório de 32 bytes, validade de 30 minutos e uso único.
- Área de cobertura por CEP não é validada.
- Não há gateway de pagamento real.
