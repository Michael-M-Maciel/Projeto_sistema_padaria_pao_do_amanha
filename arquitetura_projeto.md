# Arquitetura de pastas - Padaria Pão do Amanhã

Mapa do repositório atual. O método oficial é o Modelo Incremental.

```text
padaria-pao-do-amanha/
├── README.md
├── arquitetura_projeto.md
├── backend/
│   ├── mvnw.cmd
│   ├── pom.xml
│   ├── data/                    # banco H2 persistente local
│   └── src/
│       ├── main/java/com/paodoamanha/jar/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── exception/
│       │   ├── model/
│       │   ├── repository/
│       │   ├── security/
│       │   └── service/
│       └── test/java/           # 81 testes automatizados
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── public/assets/          # vídeo e imagens públicas
│   └── src/
│       ├── App.tsx
│       ├── api.ts
│       ├── types.ts
│       ├── styles.css
│       ├── components/
│       │   ├── VideoOpening.tsx
│       │   ├── Product3DModal.tsx
│       │   └── VideoOpening.css
│       ├── contexts/
│       └── pages/
│           ├── HomePage.tsx
│           ├── CatalogPage.tsx
│           ├── CartPage.tsx
│           ├── AuthPages.tsx
│           ├── ProfilePage.tsx
│           └── DashboardPage.tsx
└── docs/
    ├── README.md
    ├── documento-abertura.md
    ├── business-model-canvas.md
    ├── requisitos.md
    ├── historias-backlog.md
    ├── metodologia-cronograma.md
    ├── plano-testes.md
    ├── prototipos.md
    ├── manual-do-usuario.md
    ├── relatorio-final.md
    ├── roteiro-video.md
    ├── roteiro-demo.md
    ├── evidencias/
    ├── diagramas/
    ├── entrevistas/
    └── requisitos/
```

## Responsabilidades

- `backend/`: API REST, autenticação JWT, regras de pedido, H2 e testes.
- `frontend/`: páginas React, estado de autenticação, carrinho persistido e consumo da API.
- `docs/`: requisitos, backlog, metodologia, UML, testes, protótipos e entrega acadêmica.

## Integração

O Vite encaminha `/api` para `http://localhost:8080`. Em produção, `VITE_API_URL` pode apontar para outro endereço da API.

Na Home, os hotspots exibidos quando o vídeo termina são links para `/cardapio?categoria=<id-da-seção>`. `CatalogPage.tsx` lê esse parâmetro e, após carregar os produtos, rola para a seção existente; sem parâmetro ou com uma categoria inexistente, não há salto inicial. Ao sair da rota inicial, `HomePage` é desmontada; ao voltar, o vídeo é montado e reproduzido novamente.

O carrinho continua guardado em `localStorage` na chave `paoDoAmanhaCarrinho`, no mesmo formato usado pelo frontend antigo.
