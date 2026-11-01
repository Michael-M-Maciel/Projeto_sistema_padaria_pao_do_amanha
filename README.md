# 🍞 Padaria Pão do Amanhã - Sistema de Delivery Integrado

**INSTITUIÇÃO DE ENSINO:** UNIFG

**CURSO:** Ciência da Computação\
MATÉRIA :**Modelos, métodos e técnicas da engenharia de software\
Professores: Diogenes Matias e Carlos Lopez**

**AUTORES:** Michael Maciel , Erick, Giuseppe, Luana

**DATA:** Novembro/2026

## 📌 1. INTRODUÇÃO

### 1.1. Visão Geral do Projeto

O sistema "Padaria Pão do Amanhã" é uma solução digital composta por um sistema para clientes e um painel web administrativo para atendentes e entregadores. O foco é automatizar o recebimento de pedidos, o controle de estoque diário e o roteamento de entregas, substituindo processos manuais por um fluxo digital rastreável.

### 1.2. Objetivos

* **Objetivo Geral:** Desenvolver e implantar um sistema de delivery que integre o consumidor final à linha de produção da padaria e à malha de entregadores.

* **Objetivos Específicos:**

  * Garantir a precisão no controle de estoque para evitar venda de produtos esgotados.

  * Reduzir o tempo de resposta no atendimento aos clientes.

  * Aplicar validações de regras de negócio em tempo real (ex: cálculo de troco, restrição de CEP e horário de funcionamento).

### 1.3. Justificativa

O comércio local de panificação exige alta disponibilidade em horários de pico (06h às 11h) e controle rigoroso de perecíveis. A informatização deste processo minimiza erros humanos, evita desperdícios e melhora a experiência de compra do cliente final, garantindo escalabilidade para o negócio.

## 🔄 2. METODOLOGIA DE DESENVOLVIMENTO

### 2.1. Modelo Incremental

O projeto adota o modelo de ciclo de vida Incremental. O sistema será construído e entregue em fatias (Sprints), permitindo que funcionalidades essenciais sejam testadas e validadas antes do desenvolvimento de módulos secundários. Isso mitiga os riscos de falhas arquiteturais tardias e permite adaptações rápidas caso novas regras de negócio sejam descobertas durante a implementação.

### 2.2. Gestão de Sprints e Backlog

A organização das tarefas utiliza um quadro Kanban, segmentado nos status: *Backlog, To Do, In Progress, Code Review* e *Done*. O desenvolvimento está dividido em quatro incrementos principais:

* **Incremento 1:** Autenticação e Catálogo de Produtos.

* **Incremento 2:** Gestão de Carrinho, Regras de Checkout e Pagamento.

* **Incremento 3:** Painel Administrativo e Gestão de Status de Pedido.

* **Incremento 4:** Logística de Entrega, Notificações e Avaliações.

## 📋 3. ESPECIFICAÇÃO DE REQUISITOS

### 3.1. Perfis de Usuários (Stakeholders e Personas)

* **Cliente / Usuário Final (Ana):** Busca comodidade, realiza pedidos de produtos frescos e acompanha a entrega em tempo real.

* **Operador do Sistema / Atendente (Carlos):** Monitora o painel administrativo, aceita os pedidos, verifica o estoque e organiza a linha de produção.

* **Entregador (João):** Utiliza o sistema para receber rotas de entrega e atualizar o status do envio.

* **Contratante / Gerente (Roberto):** Proprietário, necessita de controle sobre produtos e relatórios de vendas.

### 3.2. Requisitos Funcionais (RF)

* **RF01:** Catálogo de produtos por categoria, com fotos, descrição e preços.

* **RF02:** Gerenciar itens (adicionar, remover, alterar quantidade) no carrinho.

* **RF03:** Validar CEP de entrega e bloquear pedidos fora da área de cobertura.

* **RF04:** Calcular o valor final do pedido (produtos + taxa de entrega).

* **RF05:** Processar pagamento e calcular troco para pagamentos em dinheiro.

* **RF06:** Exibir tela de status do pedido em tempo real.

* **RF07:** Painel administrativo web para gestão de pedidos.

* **RF08:** Bloquear pedidos fora do horário comercial estabelecido.

* **RF09:** Sistema de login, cadastro e recuperação de senha.

* **RF10:** Histórico de pedidos anteriores.

* **RF11:** Ativar/desativar produtos rapidamente (estoque).

* **RF12:** Botão de ajuda (WhatsApp).

* **RF13:** Notificações automáticas a cada mudança de status.

* **RF14:** Aplicação de cupons de desconto no checkout.

* **RF15:** Avaliação (1 a 5 estrelas) após a entrega.

### 3.3. Requisitos Não Funcionais (RNF)

* **RNF01 (Desempenho):** Validação do CEP e rota em menos de 2 segundos.

* **RNF02 (Segurança):** Senhas criptografadas (hash bcrypt) e não armazenar dados completos de cartão.

* **RNF03 (Usabilidade):** Interface mobile responsiva.

* **RNF04 (Disponibilidade):** 99,9% de uptime no horário de pico (06h às 11h).

* **RNF05 (Compatibilidade):** Android 8.0+ e iOS 13+.

* **RNF06 (Confiabilidade):** Backup automatizado a cada 24 horas.

* **RNF07 (Acessibilidade):** Alto contraste e fontes escaláveis.

### 3.4. Regras de Negócio (RN) e Tratamento de Exceções

* **RN01:** Taxa de entrega fixa de R\$5,00.

* **RN02:** Pagamento em dinheiro exige validação de troco coerente.

* **RN03:** Operação permitida apenas das 06h às 20h.

* **RN04:** Subtotal mínimo de R\$15,00 (sem frete) para fechar pedido.

* **RN05:** Cancelamento pelo app só é permitido com o status 'Recebido'.

**Exceções:**

* **Ruptura de Estoque:** Estorno parcial e notificação ao cliente caso falte um item.

* **Cliente Ausente:** Registro de data/hora da falha na entrega para resguardo da padaria.

## 🛠️ 4. MODELAGEM DO SISTEMA

### 4.1. Diagrama de Casos de Uso (UML)

<img width="3200" height="2100" alt="diagrama_caso_de_uso" src="https://github.com/user-attachments/assets/b8ecd124-4685-44be-8a40-23e0c0b274aa" />




### 4.2. Fluxogramas de Processo

**Jornada de Compra do Cliente:**
<img width="724" height="2172" alt="Fluxograma_cliente" src="https://github.com/user-attachments/assets/fc242af0-0452-4641-b76f-8c0f8b424929" />




**Gestão do Pedido pela Padaria:**
<img width="724" height="2172" alt="Fluxograma_padaria" src="https://github.com/user-attachments/assets/28376b57-e6e3-4bcf-8747-c5068a4aab26" />




### 4.3. Diagrama de Banco de Dados (DER)

<img width="2775" height="1416" alt="DER_padaria" src="https://github.com/user-attachments/assets/013b5856-8da2-4ae3-8339-8fd67a5613ad" />


## 🎨 5. ARQUITETURA E PROJETO DE INTERFACE

*(Em desenvolvimento - Pendente)*

## 🧪 6. PLANO DE TESTES E VALIDAÇÃO

*(Em desenvolvimento - Pendente)*<img width="724" height="2172" alt="Fluxograma_cliente" src="https://github.com/user-attachments/assets/62bfedad-c5c3-4240-81bb-c0fc08354da2" />
