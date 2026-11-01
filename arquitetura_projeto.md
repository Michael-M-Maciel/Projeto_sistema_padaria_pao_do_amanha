```padaria-pao-do-amanha/
│
├── backend/                  # O "Cérebro" do sistema (API e Banco de Dados)
│   ├── src/
│   │   ├── config/           # Arquivos de conexão com o banco de dados.
│   │   ├── controllers/      # Regras de negócio (ex: cálculo de frete, horário de 06h às 20h).
│   │   ├── models/           # Onde o seu Diagrama DER vira código (Tabelas Cliente, Produto, etc).
│   │   └── routes/           # As rotas de comunicação (ex: POST /pedidos).
│   └── .env                  # Arquivo oculto para guardar senhas do banco (nunca sobe pro GitHub).
│
├── frontend/                 # A "Pele" do sistema (Telas do App e Painel)
│   ├── src/
│   │   ├── assets/           # Imagens, ícones, logos e fontes rústicas.
│   │   ├── components/       # Pedaços de tela reutilizáveis (botões, cards de produto).
│   │   ├── pages/            # As telas inteiras (Catálogo, Carrinho, Checkout, Acompanhamento).
│   │   └── services/         # Arquivos que enviam os dados da tela para o backend.
│
└── docs/                     # O seu Trabalho Acadêmico
    ├── diagramas/            # Guarde aqui os 4 diagramas PNG (UML, Fluxogramas, DER).
    ├── prototipos/           # Pasta vazia aguardando as telas (Item 1 da nossa pendência).
    └── README.md             # O documento textual completo que geramos.
    ```