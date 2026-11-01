# 🍞 Padaria Pão do Amanhã - Sistema de Delivery Integrado

**INSTITUIÇÃO DE ENSINO:** UNIFG

**CURSO:** Ciência da Computação\
MATÉRIA :**Modelos, métodos e técnicas da engenharia de software\
Professores: Diogenes Matias e Carlos Lopez**

**AUTORES:** Michael Maciel , Erick, Giuseppe, Luana

**DATA:** Novembro/2026

**Metodologia oficial:** Modelo Incremental (seção 2). Os anexos em [`docs/`](docs/README.md) registram a elicitação do grupo. O cabeçalho interno da matriz e das entrevistas ainda diz “Modelo Cascata”; esse rótulo não foi adotado.

## Documentos do grupo

* [Matriz de requisitos, rastreabilidade e casos de teste](docs/requisitos/matriz-requisitos-pao-do-amanha.xlsx)
* [Entrevistas respondidas (stakeholders simulados e síntese)](docs/entrevistas/entrevistas-respondidas-pao-do-amanha.docx)
* [Roteiros de entrevista (em branco)](docs/entrevistas/roteiros-entrevistas-pao-do-amanha.docx)
* [Onde estão os diagramas](docs/diagramas/LEIA-ME.md)
* [Mapa real de pastas](arquitetura_projeto.md)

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

O comércio local de panificação exige alta disponibilidade em horários de pico (06h às 11h) e controle rigoroso de perecíveis. A informatização deste processo minimiza erros humanos, evita desperdícios e melhora a experiência de compra do cliente final, garantindo escalabilidade para o negócio. O pico das 06h às 11h é observação operacional de demanda; a meta de disponibilidade do sistema cobre o horário comercial inteiro (06h às 20h), conforme o RNF04.

## 🔄 2. METODOLOGIA DE DESENVOLVIMENTO

### 2.1. Modelo Incremental

O projeto adota o modelo de ciclo de vida **Incremental**. O sistema será construído e entregue em fatias, permitindo que funcionalidades essenciais sejam testadas e validadas antes do desenvolvimento de módulos secundários. Isso mitiga os riscos de falhas arquiteturais tardias e permite adaptações rápidas caso novas regras de negócio sejam descobertas durante a implementação.

A elicitação (entrevistas e matriz em `docs/`) alimenta o backlog. Não há uma baseline única congelada antes de projetar e testar o produto inteiro: cada incremento entrega uma fatia verificável, e as decisões em aberto da seção 3.5 são fechadas antes do incremento que for implementá-las. RN01–RN05 permanecem como estão até o grupo decidir o contrário.

### 2.2. Gestão do backlog e dos incrementos

A organização das tarefas utiliza um quadro Kanban, segmentado nos status: *Backlog, To Do, In Progress, Code Review* e *Done*. O desenvolvimento está dividido em quatro incrementos principais:

* **Incremento 1:** Autenticação e Catálogo de Produtos.

* **Incremento 2:** Gestão de Carrinho, Regras de Checkout e Pagamento.

* **Incremento 3:** Painel Administrativo e Gestão de Status de Pedido.

* **Incremento 4:** Logística de Entrega, Notificações e Avaliações.

Os casos de teste da seção 6 verificam a fatia correspondente antes de o item ir para *Done*. Itens candidatos da seção 3.5 ficam no *Backlog* até o grupo promovê-los; não entram como requisito numerado só porque apareceram na entrevista.

## 📋 3. ESPECIFICAÇÃO DE REQUISITOS

Fonte tabular: [matriz-requisitos-pao-do-amanha.xlsx](docs/requisitos/matriz-requisitos-pao-do-amanha.xlsx).

### 3.1. Perfis de Usuários (Stakeholders e Personas)

* **Cliente / Usuário Final (Ana):** Busca comodidade, realiza pedidos de produtos frescos e acompanha a entrega em tempo real.

* **Operador do Sistema / Atendente (Carlos):** Monitora o painel administrativo, aceita os pedidos, verifica o estoque e organiza a linha de produção.

* **Entregador (João):** Utiliza o sistema para receber rotas de entrega e atualizar o status do envio.

* **Contratante / Gerente (Roberto):** Proprietário, necessita de controle sobre produtos e relatórios de vendas.

As entrevistas simuladas de 01/11/2026 usam outros nomes fictícios para os mesmos papéis de operação (proprietário/gerente, funcionário operador e entregador). Esses nomes não substituem as personas acima. O cliente final não foi entrevistado neste lote.

### 3.2. Requisitos Funcionais (RF)

* **RF01:** Catálogo de produtos por categoria, com fotos, descrição e preços.

* **RF02:** Gerenciar itens (adicionar, remover, alterar quantidade) no carrinho.

* **RF03:** Validar CEP de entrega e bloquear pedidos fora da área de cobertura.

* **RF04:** Calcular o valor final do pedido (produtos + taxa de entrega).

* **RF05:** Processar pagamento por cartão de crédito, débito ou Pix e calcular o troco para pagamentos em dinheiro.

* **RF06:** Exibir tela de status do pedido em tempo real (Recebido, Em Preparação, Saiu para Entrega, Entregue).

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

* **RNF04 (Disponibilidade):** 99,9% de disponibilidade no horário comercial (06h às 20h). O pico de 06h às 11h é observação operacional de movimento (seção 1.3), não o intervalo da meta.

* **RNF05 (Compatibilidade):** Android 8.0+ e iOS 13+.

* **RNF06 (Confiabilidade):** Backup automatizado a cada 24 horas.

* **RNF07 (Acessibilidade):** Alto contraste e fontes escaláveis.

### 3.4. Regras de Negócio (RN) e Tratamento de Exceções

* **RN01:** Taxa de entrega fixa de R\$5,00.

* **RN02:** Pagamento em dinheiro exige validação de troco coerente (valor informado maior ou igual ao total do pedido).

* **RN03:** Operação permitida apenas das 06h às 20h.

* **RN04:** Subtotal mínimo de R\$15,00 (sem frete) para fechar pedido.

* **RN05:** Cancelamento pelo app só é permitido com o status 'Recebido'.

**Exceções:**

* **Ruptura de Estoque:** Estorno parcial e notificação ao cliente caso falte um item.

* **Cliente Ausente:** Registro de data/hora da falha na entrega para resguardo da padaria. A ocorrência “Entrega não realizada” (com motivo) é candidata na seção 3.5 e ainda não altera o fluxo oficial de quatro status.

Nenhum valor novo (taxa, mínimo, janela de horário ou meta de disponibilidade) foi criado a partir das entrevistas. Os números acima são os das RN e do RNF04 já existentes.

### 3.5. Achados das entrevistas

Síntese das três entrevistas simuladas em [entrevistas-respondidas-pao-do-amanha.docx](docs/entrevistas/entrevistas-respondidas-pao-do-amanha.docx), aplicadas com os [roteiros](docs/entrevistas/roteiros-entrevistas-pao-do-amanha.docx). Fontes: **G** proprietário/gerente, **O** funcionário operador, **E** entregador. As respostas são simuladas pelo grupo para refinar o backlog; não congelam requisito novo.

O proprietário ouvido na simulação prioriza, na primeira fatia utilizável, catálogo, carrinho, CEP, total com frete, pagamento, status, painel, bloqueio de horário, login, ativar/desativar produto e notificação. Cupom (RF14) e avaliação (RF15) podem esperar um incremento posterior se o prazo apertar. Eles continuam no escopo do produto (incrementos 2 e 4) e só mudam de ordem no Kanban se o grupo decidir.

#### 3.5.1. Confirmações (não mudam o texto dos RF/RN)

| Achado | Fonte | Requisito |
| --- | --- | --- |
| Taxa fixa de R\$5,00 por pedido | G, E | RN01 / RF04 |
| Dinheiro só com troco coerente; o app barra valor informado menor que o total | G, E | RN02 / RF05 |
| Pedidos das 06h às 20h, todos os dias, sem liberar pedido fora dessa janela | G | RN03 / RF08 |
| Subtotal mínimo de R\$15,00 em produtos, sem contar o frete | G | RN04 |
| Cliente cancela pelo app só em “Recebido”; depois disso, só a loja | G, O | RN05 |
| CEP conferido pela lista definida pelo proprietário | G, E | RF03 |
| Quatro status e aviso ao cliente quando o status muda | G, O | RF06 / RF13 |
| Painel único para a equipe ver e atualizar pedidos | O | RF07 |
| Funcionário ativa e desativa produto; o catálogo mostra só item ativo | G, O | RF11 / RF01 |
| Cupom criado pelo gerente e validado no carrinho | G, O | RF14 |
| Não guardar cartão completo; backup; sistema no ar no horário de movimento | G, O | RNF02 / RNF04 / RNF06 |
| Painel usável em tablet e app em celular simples, com letra grande | O, E | RNF03 / RNF05 / RNF07 |

#### 3.5.2. Candidatos a requisito ou a critério de aceite

Ainda **sem ID oficial**. Não substituem RF01–RF15 nem criam RN06. Entram no *Backlog* do incremento em que o grupo os puxar.

| Candidato | Fonte | Liga a | Como tratar |
| --- | --- | --- | --- |
| Perfis de acesso (gerente e funcionário) e login individual por pessoa | G, O | RF07, RF09 | Candidato a RF de controle de acesso |
| Auditoria: horário de cada mudança de status e quem alterou | G, O, E | RF06, RF07 | Ajuste de critério de aceite |
| Cancelamento pela loja depois de “Recebido”, só gerente, com motivo obrigatório e aviso ao cliente | G, O | RN05, RF13 | Candidato a RF; complementa a RN05, não a reescreve |
| Status ou ocorrência “Entrega não realizada”, com motivo (ausente, endereço divergente, recusa) | E, G | RF06 | Ajuste candidato do fluxo de status |
| Complemento e ponto de referência obrigatórios no endereço | G, E | RF03 | Ajuste candidato do checkout |
| Alerta de pedido novo e destaque de pedido parado (tempo-limite a definir) | O, G | RF07, RN05 | Ajuste candidato; o prazo não está nas RN |
| Número curto do pedido, visível para cliente, loja e entregador | O, E | RF06, RF07 | Ajuste candidato |
| Botão “fechar loja” para feriado ou imprevisto, dentro de 06h–20h | G | RF08, RN03 | Ajuste candidato; não abre pedido fora do horário |
| Mensagem de WhatsApp da ajuda já com o número do pedido | O | RF12 | Ajuste candidato |
| Mostrar “pago” ou “a cobrar” e o valor do troco a levar | O, E | RF05, RF07 | Ajuste candidato |
| Nome de quem recebeu ao marcar “Entregue” | E, G | RF06 | Ajuste candidato |
| Notificação também quando a loja cancela | O | RF13 | Ajuste candidato |

#### 3.5.3. Decisões em aberto

Levar ao contratante antes de virar regra. A posição ouvida não foi promovida a RN.

| Questão | Posições ouvidas | Requisito afetado |
| --- | --- | --- |
| Vizinho pode receber o pedido? | G: só com autorização do cliente. E: porteiro sim; vizinho com autorização; sugere campo “pode deixar com…”. | RF06 / checkout |
| Quem manda se a loja e o entregador discordarem? | Segurança na rua: entregador. Regra comercial (devolver, sair da área, aceitar troco): loja. Desempate: proprietário. Falta formalizar; não há RN06. | Candidato a regra de negócio |
| Quem marca “Entregue”, e como? | E e G: o entregador, na porta, pelo próprio celular, com horário gravado. O: se ele não tiver acesso, a loja marca, e o horário fica menos preciso. Falta definir se o entregador tem perfil no painel. | RF06 / RF07 |
| O mínimo de R\$15,00 vale antes ou depois do cupom? | G: depois do desconto. A matriz pede verificar RN04 × RF14. Até a decisão, RN04 segue como subtotal mínimo de R\$15,00 sem frete. | RN04 / RF14 |
| A loja pode remover ou trocar item que acabou depois do pedido? E se o subtotal cair abaixo de R\$15,00? | O descreve a prática atual (oferece troca ou remove) e não sabe o efeito no mínimo. Falta decisão do gerente. | RF07 / RN04 |
| O cliente pode trocar dinheiro por Pix na hora da entrega? | E: pedido frequente hoje, sem meio no app. RF05 cobre crédito, débito, Pix e troco no checkout, não a troca na porta. | RF05 / RN02 |
| O que acontece com o pedido “não entregue”? | E: a loja decide. G: caso a caso (cancelar, reembolsar ou tentar de novo). Falta regra padrão. | RF06 / RN05 |
| CEP aceito, mas o endereço real está fora da área | G: não entregar e devolver o dinheiro. E: se o app aceitou o CEP, entrega; sugere revisar a lista de CEPs. | RF03 |

#### 3.5.4. Fora da primeira versão

Registrar no backlog como futuro, sem CT e sem número de requisito:

* Encomenda grande combinada por telefone (cento de salgado, bolo, evento).
* Parâmetros configuráveis de frete, pedido mínimo e horário.
* Relatório diário de pedidos, formas de pagamento e cancelamentos.
* Conferência do dinheiro que o entregador recebeu no dia.
* Foto na portaria como evidência de entrega.

## 🛠️ 4. MODELAGEM DO SISTEMA

As figuras abaixo permanecem hospedadas nos links já usados pelo grupo. Um índice local está em [docs/diagramas/LEIA-ME.md](docs/diagramas/LEIA-ME.md).

### 4.1. Diagrama de Casos de Uso (UML)

<img width="3200" height="2100" alt="diagrama_caso_de_uso" src="https://github.com/user-attachments/assets/3c092f08-8881-4c46-8360-0573ca3ec493" />




### 4.2. Fluxogramas de Processo

**Jornada de Compra do Cliente:**

<img width="724" height="2172" alt="Fluxograma_cliente" src="https://github.com/user-attachments/assets/59bdec86-094e-464c-a830-1e23772e1c8a" />




**Gestão do Pedido pela Padaria:**

<img width="724" height="2172" alt="fluxo_padaria" src="https://github.com/user-attachments/assets/73b870c2-9387-48d0-87aa-e24cd919f543" />





### 4.3. Diagrama de Banco de Dados (DER)

<img width="2775" height="1416" alt="DER_padaria" src="https://github.com/user-attachments/assets/4aac4413-bcc9-4cfe-a356-4ebc8b05c1e1" />


## 🎨 5. ARQUITETURA E PROJETO DE INTERFACE

*(Em desenvolvimento.)*

A jornada do cliente prevista no material do grupo tem quatro telas, na mesma divisão da matriz de rastreabilidade:

1. **Catálogo** — produtos por categoria, com foto, descrição e preço (RF01).
2. **Carrinho** — incluir, remover, quantidade e cupom (RF02, RF14, RN04).
3. **Checkout** — CEP, total com taxa e pagamento em crédito, débito, Pix ou dinheiro com troco (RF03, RF04, RF05, RN01, RN02).
4. **Acompanhamento** — status do pedido, notificações e botão de ajuda (RF06, RF12, RF13).

A direção visual prevista é uma identidade rústica: imagens, ícones, logos e fontes rústicas, no lugar planejado `frontend/src/assets/` (ver [arquitetura_projeto.md](arquitetura_projeto.md)). Protótipos ainda não estão versionados. O `frontend/index.html` atual é apenas um stub.

## 🧪 6. PLANO DE TESTES E VALIDAÇÃO

Plano extraído da [matriz de requisitos](docs/requisitos/matriz-requisitos-pao-do-amanha.xlsx). **CT01–CT17** já estavam definidos no material do grupo. **CT18–CT25** são propostos por essa matriz e passam a constar aqui para cobertura dos RF/RNF que ainda não tinham caso.

A matriz de rastreabilidade não atribui módulo de projeto a RF07, RF08, RF09, RF10, RF11 e RF15. Esses requisitos continuam no backlog; a tela ou o serviço que os implementa é definido no incremento correspondente, e o CT abaixo já diz como verificá-los.

As entrevistas pedem, ainda sem número na matriz, casos para cancelamento administrativo, ocorrência “Entrega não realizada” e auditoria de quem mudou o status. Esses três só ganham CT quando o candidato da seção 3.5 for aceito.

| CT | Situação | Requisitos | Método | Critério de aceite (resumo) |
| --- | --- | --- | --- | --- |
| CT01 | Definido | RF01, RF11 | Teste funcional | Ao abrir uma categoria, o catálogo mostra só produtos ativos, com foto, descrição e preço. |
| CT02 | Definido | RF02, RN04 | Teste funcional | Alterar quantidade ou remover item atualiza o carrinho e o subtotal. |
| CT03 | Definido | RF03, RNF01 | Teste funcional | CEP fora da área bloqueia o pedido e explica o motivo. O tempo da validação é o CT11. |
| CT04 | Definido | RF04, RN01 | Teste funcional | Subtotal de R\$20,00 no checkout exibe total de R\$25,00 (taxa fixa de R\$5,00). |
| CT05 | Definido | RF05, RN02, RNF02 | Teste funcional | Crédito, débito ou Pix são processados; em dinheiro, troco incoerente é recusado (ex.: total R\$25,00 e valor informado de R\$20,00). Dados completos de cartão não ficam gravados (CT23). |
| CT06 | Definido | RF08, RN03 | Teste funcional | Às 21h a finalização é bloqueada e o horário de funcionamento é informado. Limites finos: CT17. |
| CT07 | Definido | RF09 | Teste funcional | E-mail e senha válidos entram na conta; senha esquecida pode ser recuperada. |
| CT08 | Definido | RF13, RF07 | Teste funcional | Ao salvar o status “Saiu para Entrega”, o cliente recebe notificação no celular. |
| CT09 | Definido | RF14, RN04 | Teste funcional | Cupom válido aparece no valor final; cupom inválido mostra erro. A interação com o mínimo de R\$15,00 segue em aberto (seção 3.5.3). |
| CT10 | Definido | RF15, RF06 | Teste funcional | Com status “Entregue”, o cliente avalia de 1 a 5 estrelas. |
| CT11 | Definido | RNF01, RF03 | Teste não funcional | A validação de um CEP válido responde em menos de 2 segundos. |
| CT12 | Definido | RNF03 | Teste não funcional | Em celular e em tablet o layout se ajusta sem cortes. |
| CT13 | Definido | RNF05 | Teste não funcional | As funções principais operam em Android 8.0 e em iOS 13. |
| CT14 | Definido | RNF07 | Teste não funcional | Com alto contraste e fonte aumentada, os textos seguem legíveis e sem sobreposição. |
| CT15 | Definido | RN04, RF02, RF04 | Teste funcional | Subtotal de R\$14,99 (sem frete) bloqueia a finalização; R\$15,00 permite. |
| CT16 | Definido | RN05, RF06 | Teste funcional | Com status “Em Preparação”, o cliente não cancela pelo app. |
| CT17 | Definido | RN03, RF08 | Teste funcional | Às 05h59 e às 20h01 o pedido é bloqueado; às 06h00 é aceito. |
| CT18 | Proposto | RF06, RF07, RN05 | Teste funcional | A tela do cliente exibe a sequência Recebido, Em Preparação, Saiu para Entrega e Entregue depois da atualização no painel. |
| CT19 | Proposto | RF07, RF06, RF13 | Teste funcional | Funcionário logado lista os pedidos, altera o status e a mudança aparece para o cliente. |
| CT20 | Proposto | RF10, RF09 | Teste funcional | Cliente logado, com pedidos já concluídos, vê em “Meus pedidos” data, itens e total. |
| CT21 | Proposto | RF11, RF01 | Teste funcional | Desativar um produto tira-o do catálogo; reativar devolve-o ao catálogo. |
| CT22 | Proposto | RF12 | Teste funcional | O botão de ajuda abre o WhatsApp no número da padaria, em Android e em iOS. |
| CT23 | Proposto | RNF02, RF05 | Inspeção | Depois de pagamentos de teste, banco e logs não contêm dados completos de cartão (no máximo token ou últimos 4 dígitos). |
| CT24 | Proposto | RNF04, RN03 | Teste não funcional | No horário comercial (06h às 20h), o uptime medido é de pelo menos 99,9%. |
| CT25 | Proposto | RNF06 | Inspeção | A cada 24 horas existe backup novo e restaurável. |

Critério de pronto de um incremento: os CT da fatia executados, com o requisito correspondente apto a sair de *Proposto* para *Verificado* na matriz quando o critério de aceite for atendido. Código de aplicação ainda não existe; este plano não executa os CT.
