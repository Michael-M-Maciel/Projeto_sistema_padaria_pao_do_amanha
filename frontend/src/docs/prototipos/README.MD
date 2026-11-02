```padaria-pao-do-amanha/
└── frontend/
    └──src/
        └──docs/
            └── prototipos/
                    ├── 01-tela_inicial.jpg       # A tela inicial com o topo e o storytelling
                    ├── 02-cardapio.jpg           # A vitrine de produtos por categorias
                    └── 03-carrinho.jpg           # O carrinho de compras com o resumo
```

## 🎨 Protótipos de Tela (UI/UX)

A interface da **Padaria Pão do Amanhã** foi desenvolvida priorizando a identidade visual rústica (tons de marrom café, terracota, creme e verde-oliva) e uma experiência de usuário (UX) focada em conversão rápida e storytelling emocional.

### 1. Tela Inicial (Home & Storytelling)
* **Objetivo:** Despertar o apetite imediato através de imagens de produtos quentes e transmitir a tradição familiar do negócio.
* **Componentes:** 
  * Header com o nome da marca, slogan e botão direto para o cardápio.
  * Informações de contato (WhatsApp) e endereço físico para facilitar o acesso do cliente.
  * Seção de rolagem (Scroll) contando a história do "Vô Francisco" e a transmissão do saber artesanal entre gerações.

### 2. Tela de Cardápio (Catálogo Interativo)
* **Objetivo:** Exibir os produtos de forma limpa, divididos em categorias estratégicas.
* **Componentes:**
  * Seções horizontais separadas por *Pães e Salgados*, *Doces e Bolos*, *Bebidas Quentes* e *Sucos e Vitaminas*.
  * Cards interativos com fotos de alta qualidade, descrições curtas e preços transparentes.
  * Botão de "Adicionar" que atualiza instantaneamente a barra flutuante de itens e o valor total.

### 3. Tela de Carrinho de Compras
* **Objetivo:** Permitir a revisão dos itens escolhidos e a validação prévia do pedido antes do fechamento.
* **Componentes:**
  * Controle de quantidade de unidades (`+` e `-`) e botão de remoção.
  * Resumo financeiro com cálculo de frete por CEP.
  * **Regras de Negócio Validadas:** Bloqueio automático de pedidos fora do horário de funcionamento (06h às 22h) e verificação da área de cobertura de entrega.