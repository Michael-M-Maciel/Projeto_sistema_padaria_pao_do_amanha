# 🥖 Backend - Padaria Pão do Amanhã

Este é o backend do sistema de delivery "Padaria Pão do Amanhã", desenvolvido para o projeto acadêmico do curso de Ciência da Computação da UNIFG. A aplicação expõe uma API RESTful focada em regras de negócio para gerenciar catálogo, pedidos e dashboard.

## 🚀 Tecnologias Utilizadas
- **Java 21** com **Spring Boot 4.1.2**
- **Spring Data JPA** (Mapeamento Objeto-Relacional)
- **H2 Database** (arquivo persistente em execução; memória nos testes)
- **Maven** (Gestão de dependências e build)

## ⚙️ Como Executar o Projeto Localmente

1. Certifique-se de que tem o Java instalado na sua máquina.
2. Clone o repositório e navegue até a pasta `backend`.
3. Inicie o servidor utilizando o *wrapper* do Maven:
   ./mvnw spring-boot:run
4. A API ficará disponível em `http://localhost:8080`.
5. **Nota sobre os dados:** a execução padrão usa H2 em arquivo, em `backend/data/paodoamanhadb`, para preservar os dados entre reinicializações. Os testes usam banco em memória.
   ## 📡 Endpoints da API

A comunicação entre o Frontend e o Backend é feita exclusivamente via JSON.

### 1. Catálogo
- **GET** `/api/catalogo`
  - Retorna a lista de produtos disponíveis em estoque.

### 2. Pedidos
- **POST** `/api/pedidos`
  - Submete o carrinho de compras e gera o recibo final, processando todos os cálculos e validações internamente.

- **PATCH** `/api/pedidos/{idPedido}/cancelar`
  - Cancela um pedido do cliente.
  - Retorna `204 No Content` caso o cancelamento seja processado com sucesso.

## 🛡️ Regras de Negócio (RN) Blindadas no Backend

A equipe de Frontend não precisa realizar cálculos de carrinho ou validações de compra no lado do cliente. O Spring Boot garante a integridade do sistema através das seguintes regras:

- **RN01:** Aplicação de uma taxa de entrega fixa de **R$ 5,00** em todos os pedidos.
- **RN02:** Validação matemática de pagamento. Se for em `DINHEIRO`, o valor do troco enviado tem de ser obrigatoriamente superior ou igual ao valor total calculado.
- **RN03:** Controle de jornada. O sistema rejeita qualquer pedido efetuado fora do horário de funcionamento (06:00 às 20:00).
- **RN04:** Subtotal mínimo. O somatório apenas dos itens (sem incluir a taxa de entrega) necessita atingir pelo menos **R$ 15,00**.
- **RN05:** Máquina de estados. O cliente só consegue cancelar uma encomenda se o status interno dela ainda for estritamente `RECEBIDO`.

## 🔜 Roadmap (Próximas Atualizações)
- [ ] Migração do banco de dados H2 para **PostgreSQL**.
- [ ] Implementação do Swagger/OpenAPI para documentação interativa das rotas.
- [ ] Automação de notificações de recibos de compra direto no WhatsApp dos clientes, utilizando integração com **n8n** e a API **WAHA**.
