# Arquitetura de pastas — Padaria Pão do Amanhã

Mapa do repositório **neste momento**. O método de desenvolvimento é o Modelo Incremental (ver [README.md](README.md), seção 2). Pastas marcadas como **planejado** ainda não existem e não devem ser tratadas como entregues.

## Estrutura atual

```text
padaria-pao-do-amanha/
├── README.md                  # Especificação: requisitos, Incremental, entrevistas e plano de testes
├── arquitetura_projeto.md     # Este mapa
├── backend/                   # API Java/Spring Boot, autenticação, pedidos e dashboard
│   ├── src/main/java/         # controllers, services, models, repositories e segurança
│   └── src/test/              # testes de autenticação, pedidos, recuperação e gerente
├── frontend/                  # HTML, CSS e JavaScript puro
│   └── src/                   # landing, catálogo, carrinho, autenticação, perfil e dashboard
└── docs/                      # Artefatos do grupo
    ├── README.md              # Índice
    ├── requisitos/
    │   └── matriz-requisitos-pao-do-amanha.xlsx
    ├── entrevistas/
    │   ├── roteiros-entrevistas-pao-do-amanha.docx
    │   └── entrevistas-respondidas-pao-do-amanha.docx
    └── diagramas/
        └── LEIA-ME.md         # As imagens seguem linkadas na seção 4 do README
```

## Estrutura planejada

Funcionalidades futuras continuam sendo planejadas; as rotas implementadas devem ser consultadas
no código do backend e nos documentos de requisitos.

```text
backend/src/                   # planejado
├── config/                    # conexão com o banco
├── controllers/               # regras já especificadas (frete, horário 06h–20h, troco)
├── models/                    # tabelas do DER (cliente, produto, pedido etc.)
└── routes/                    # rotas da API (ex.: pedidos)

frontend/src/                  # planejado
├── assets/                    # imagens, ícones, logos e fontes da identidade rústica
├── components/                # botões, cards de produto e blocos reutilizáveis
├── pages/                     # Catálogo, Carrinho, Checkout, Acompanhamento
└── services/                  # chamadas do frontend para o backend

docs/prototipos/               # planejado — telas quando o grupo versionar o protótipo
```

## O que cada parte guarda

* **`docs/requisitos/`** — matriz com RF, RNF, RN, rastreabilidade e casos de teste (CT01–CT17 definidos; CT18–CT25 propostos).
* **`docs/entrevistas/`** — roteiros e respostas simuladas (proprietário, operador e entregador), com a síntese que alimenta a seção 3.5 do README.
* **`docs/diagramas/`** — reserva para os PNG. Hoje as figuras de casos de uso, fluxogramas e DER estão apenas nos links da seção 4 do README.
* **`backend/`** — API, regras de negócio, persistência H2 em arquivo e testes automatizados.
* **`frontend/`** — interface responsiva em HTML/CSS/JavaScript puro e integração com a API.

## Interface prevista (ainda em desenho)

Quatro telas da jornada do cliente, na ordem do fluxo já rastreado na matriz:

1. Catálogo
2. Carrinho
3. Checkout
4. Acompanhamento

A direção visual prevista para `frontend/src/assets/` é uma identidade rústica (imagens, ícones, logos e fontes rústicas). O detalhe das telas continua pendente na seção 5 do README.
