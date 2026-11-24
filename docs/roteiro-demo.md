# Roteiro de demonstração

## 1. Preparar o backend

Exemplo em Windows PowerShell:

```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.9.10-hotspot"
$env:JWT_SECRET = "segredo-local-com-pelo-menos-32-caracteres"
$env:SEED_SENHA = "senha-de-desenvolvimento"
.\mvnw.cmd spring-boot:run
```

Variáveis:

- `JWT_SECRET`: obrigatório, mínimo 32 caracteres.
- `SEED_SENHA`: opcional; ativa usuários de demonstração.
- `N8N_WEBHOOK_URL`: opcional para notificações.

O backend inicia em `http://localhost:8080`.

## 2. Preparar o frontend

```powershell
cd frontend
npm install
npm run dev -- --host
```

O frontend inicia em `http://localhost:5173`. O proxy encaminha `/api` para a porta 8080.

## 3. Usuários de demonstração

Cadastre uma conta cliente pela interface ou use os usuários semeados apenas se `SEED_SENHA` estiver definida.

[A CONFIRMAR: nomes e credenciais dos usuários de demonstração]

## 4. Fluxo da demonstração

1. Abrir a Home.
2. Mostrar o vídeo e entrar no cardápio.
3. Buscar produto e adicionar itens.
4. Abrir o carrinho e demonstrar subtotal e taxa.
5. Fazer login.
6. Criar pedido em horário válido.
7. Abrir perfil e mostrar o pedido.
8. Entrar como gerente.
9. Mostrar dashboard, status e estoque.

## Plano B da recuperação

`RecuperacaoSenhaService` gera um token aleatório, salva somente o SHA-256, mantém validade de 30 minutos e usa uso único.

Quando `N8N_WEBHOOK_URL` não está configurado ou o webhook falha, o token não fica disponível pela API e não é revelado na resposta. Em ambiente de desenvolvimento, o token só pode ser obtido diretamente do canal configurado.

Não há implementação atual para buscar o token em um banco administrativo ou em um endpoint público. Isso é uma limitação real da demonstração.
