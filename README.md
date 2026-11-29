# 🍞 Padaria Pão do Amanhã - Sistema de Delivery Integrado

## Resumo do MVP

O sistema oferece catálogo público, carrinho local, cadastro/login, recuperação de senha, criação e histórico de pedidos, perfil do cliente e painel do gerente para pedidos, indicadores e disponibilidade de produtos. O backend aplica as regras de valor mínimo, taxa fixa, troco, horário e cancelamento. O painel é exclusivo do perfil `GERENTE`; `FUNCIONARIO` e `ENTREGADOR` ainda não têm telas ou rotas próprias.

### Tecnologias

- Backend: Java 21, Spring Boot 4.1.2, Spring Security, JWT, Spring Data JPA e H2.
- Frontend: React 18, TypeScript, Vite e React Router.
- Testes backend: JUnit 5, Spring Boot Test e H2 em memória.

### Execução local no Windows

Requisitos: JDK 21, Node.js e npm.

#### Backend

No PowerShell, na raiz do repositório:

```powershell
cd backend
$env:JWT_SECRET = "<defina-um-segredo-local-com-pelo-menos-32-caracteres>"
# Opcional: cria contas de demonstração com esta senha.
$env:SEED_SENHA = "<senha-local-de-desenvolvimento>"
.\mvnw.cmd spring-boot:run
```

`JWT_SECRET` é obrigatório. `SEED_SENHA` é opcional. `N8N_WEBHOOK_URL` também é opcional e habilita o webhook de novo pedido e de recuperação de senha; não envia notificações de mudança de status. Não versione segredos nem os coloque no frontend.

O backend inicia em `http://localhost:8080`. O H2 persiste em `backend/data/paodoamanhadb`; os testes usam banco em memória. A configuração não ativa PostgreSQL.

#### Frontend

Em outro terminal, na raiz do repositório:

```powershell
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. O proxy do Vite encaminha `/api` para `http://localhost:8080`. Para outra API, ajuste `VITE_API_URL` conforme `frontend/.env.example`; não coloque senhas ou segredos no frontend.

```powershell
npm run build
npm run preview
```

#### Testes

```powershell
cd backend
.\mvnw.cmd test
```

No frontend, `npm run build` executa a verificação de TypeScript e o build de produção; não há script de testes automatizados de interface no `package.json`.

### Limitações atuais

- O CEP é validado por formato, sem consulta de cobertura.
- Formas de pagamento são registradas, mas não há gateway financeiro.
- O status é atualizado no histórico após nova consulta; não há tempo real.
- Não há cupons, avaliações, backup automático nem telas para funcionário/entregador.
- A integração de WhatsApp depende de `N8N_WEBHOOK_URL` e cobre apenas eventos descritos acima.

Os endpoints, permissões e DTOs estão em [`backend/readme_do_backend.md`](backend/readme_do_backend.md). O plano e resultado de testes ficam em [`docs/plano-testes.md`](docs/plano-testes.md).

**INSTITUIÇÃO DE ENSINO:** UNIFG

**CURSO:** Ciência da Computação\
MATÉRIA :**Modelos, métodos e técnicas da engenharia de software\
Professores: Diogenes Matias e Carlos Lopez**

**AUTORES:** Michael Maciel, Erick Patrick, Giuseppe, Luana e Luiz Gustavo Guedes de Oliveira (Luís)

**DATA:** Novembro/2026

**Metodologia oficial:** Modelo Incremental, com organização do backlog em ciclos de Scrum/Kanban. Os anexos de entrevistas são explicitamente simulados; não representam entrevistas nem gravações reais. A matriz de conformidade e a documentação atual estão em [`docs/`](docs/README.md).

## Documentos do grupo

* [Matriz de requisitos, rastreabilidade e casos de teste](docs/requisitos/matriz-requisitos-pao-do-amanha.xlsx)
* [Entrevistas respondidas (stakeholders simulados e síntese)](docs/entrevistas/entrevistas-respondidas-pao-do-amanha.docx)
* [Roteiros de entrevista (em branco)](docs/entrevistas/roteiros-entrevistas-pao-do-amanha.docx)
* [Onde estão os diagramas](docs/diagramas/LEIA-ME.md)
* [Mapa real de pastas](arquitetura_projeto.md)

## 📌 1. INTRODUÇÃO

### 1.1. Visão Geral do Projeto

O sistema "Padaria Pão do Amanhã" é um MVP web para consulta de catálogo, montagem e envio de pedidos, consulta do perfil/histórico e administração de pedidos e disponibilidade de produtos por um gerente. O sistema não implementa roteamento de entregas nem telas próprias para atendentes ou entregadores.

### 1.2. Objetivos

* **Objetivo Geral:** Desenvolver um MVP web que integre o cliente à operação básica de pedidos da padaria.

* **Objetivos Específicos:**

  * Permitir ao gerente ativar ou desativar produtos e impedir pedidos de produtos indisponíveis.

  * Reduzir o tempo de resposta no atendimento aos clientes.

  * Aplicar as regras de valor mínimo, taxa, troco, horário e cancelamento no backend. A cobertura de entrega por CEP não é validada.

### 1.3. Justificativa

O comércio local de panificação exige alta disponibilidade em horários de pico (06h às 11h) e controle rigoroso de perecíveis. A informatização deste processo minimiza erros humanos, evita desperdícios e melhora a experiência de compra do cliente final, garantindo escalabilidade para o negócio. O pico das 06h às 11h é observação operacional de demanda; a meta de disponibilidade do sistema cobre o horário comercial inteiro (06h às 20h), conforme o RNF04.

## 🔄 2. METODOLOGIA DE DESENVOLVIMENTO

### 2.1. Modelo Incremental

O projeto adota o modelo de ciclo de vida **Incremental**. O sistema será construído e entregue em fatias, permitindo que funcionalidades essenciais sejam testadas e validadas antes do desenvolvimento de módulos secundários. Isso mitiga os riscos de falhas arquiteturais tardias e permite adaptações rápidas caso novas regras de negócio sejam descobertas durante a implementação.

A elicitação (entrevistas e matriz em `docs/`) alimenta o backlog. Não há uma baseline única congelada antes de projetar e testar o produto inteiro: cada incremento entrega uma fatia verificável, e as decisões em aberto da seção 3.5 são fechadas antes do incremento que for implementá-las. RN01–RN05 permanecem como estão até o grupo decidir o contrário.

### 2.2. Gestão do backlog e dos incrementos

A organização das tarefas utiliza um quadro Kanban, segmentado nos status: *Backlog, To Do, In Progress, Code Review* e *Done*. O escopo foi organizado em incrementos. O código atual implementa a base de autenticação, catálogo, pedidos e painel do gerente; o incremento de logística avançada permanece futuro:

* **Incremento 1:** Autenticação e Catálogo de Produtos.

* **Incremento 2:** Gestão de Carrinho, Regras de Checkout e Pagamento.

* **Incremento 3:** Painel Administrativo e Gestão de Status de Pedido.

* **Incremento 4 (futuro):** Logística de Entrega, notificações de mudança de status e avaliações.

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

* **RF03:** Validar CEP e área de cobertura. **Fora do MVP atual:** o backend valida apenas o tamanho do CEP.

* **RF04:** Calcular o valor final do pedido (produtos + taxa de entrega).

* **RF05:** Processar pagamento por cartão de crédito, débito ou Pix e calcular o troco para pagamentos em dinheiro.

* **RF06:** Exibir tela de status do pedido em tempo real (Recebido, Em Preparação, Saiu para Entrega, Entregue).

* **RF07:** Painel web do gerente para consultar pedidos, ver nome e WhatsApp do cliente e alterar status somente por transições permitidas. Funcionário e entregador não têm rotas próprias.

* **RF08:** Bloquear pedidos fora do horário comercial estabelecido.

* **RF09:** Sistema de login, cadastro e recuperação de senha.

* **RF10:** Histórico de pedidos anteriores.

* **RF11:** Ativar/desativar produtos rapidamente (estoque).

* **RF12:** Botão de ajuda (WhatsApp).

* **RF13:** Notificações automáticas a cada mudança de status.

* **RF14:** Aplicação de cupons de desconto no checkout.

* **RF15:** Avaliação (1 a 5 estrelas) após a entrega.

* **RF16:** Navegar da Home para a categoria do cardápio ao clicar em um item destacado no quadro final do vídeo.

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

Os arquivos-fonte de modelagem estão em [docs/diagramas/](docs/diagramas/) e são referenciados no índice local [docs/diagramas/LEIA-ME.md](docs/diagramas/LEIA-ME.md), incluindo o [DER](docs/diagramas/der.puml) e o [diagrama de arquitetura](docs/diagramas/arquitetura.puml). As imagens externas abaixo são registros anteriores; os fontes PlantUML podem ser exportados localmente conforme o índice.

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

A aplicação React está em [`frontend/`](frontend/), com páginas para início, catálogo, carrinho, login, cadastro, recuperação, redefinição de senha, perfil e dashboard. A identidade visual usa tema escuro, dourado e cardápio claro.

1. **Início** — abertura com o vídeo [`padaria03.mp4`](frontend/public/assets/video/padaria03.mp4), chamada para o cardápio e história da padaria. O vídeo toca sem loop; os hotspots de Pães, Doces, Croissant, Pão de queijo e Café aparecem somente em `onEnded` e são links para categorias do cardápio. Ao sair da Home, a página é desmontada; ao voltar, o vídeo começa novamente.
2. **Catálogo** — produtos vindos de `GET /api/catalogo`, busca e categorias. Um link com `?categoria=<id>` rola para a seção correspondente depois do carregamento; sem parâmetro, o catálogo abre normalmente, e um ID inexistente não provoca navegação.
3. **Carrinho e checkout** — revisão, endereço, pagamento, subtotal, taxa fixa e envio de `POST /api/pedidos`.
4. **Acompanhamento** — perfil autenticado consulta `GET /api/pedidos` e pode cancelar pedidos em `RECEBIDO`.
5. **Gerente** — dashboard, pedidos e estoque em rotas protegidas por perfil.

Os hotspots da abertura são links definidos no frontend, não gerados dinamicamente pelos produtos da API. Pães, Croissant e Pão de queijo levam à categoria “Pães e Salgados”; Doces leva a “Doces e Bolos”; Café leva a “Bebidas Quentes”. O seed do backend inclui Café Expresso e Capuccino na categoria “Bebidas”, agrupada como “Bebidas Quentes” no frontend. O carrinho é local até o envio do pedido, que usa a API real. O WhatsApp é um canal de contato/webhook opcional, não um sistema de notificações de status.

A documentação visual detalhada está em [docs/prototipos.md](docs/prototipos.md). Os arquivos atuais em `frontend/src/docs/prototipos/` são imagens de referência, não mockups navegáveis.

## 🧪 6. PLANO DE TESTES E VALIDAÇÃO

O plano atualizado está em [docs/plano-testes.md](docs/plano-testes.md). A suíte automatizada executada em JDK 21 possui 81 testes, com 0 falhas e 0 erros conforme `backend/target/surefire-reports/`.

Os casos manuais de frontend continuam pendentes de evidências. Cupom, avaliação, cobertura por CEP, pagamento real, notificação em tempo real e aplicativos móveis nativos são trabalho futuro.
