# Backend — Padaria Pão do Amanhã

API REST em Java 21 e Spring Boot 4.1.2. Para configuração local, execução, permissões, endpoints, DTOs e regras de negócio, consulte o [guia técnico da API](readme_do_backend.md).

O banco padrão é H2 persistente em `data/paodoamanhadb`; os testes usam H2 em memória. Configure `JWT_SECRET` localmente (obrigatório, mínimo de 32 bytes) antes de executar a aplicação.

No primeiro carregamento, `CargaDadosConfig` inclui Café Expresso e Capuccino na categoria `Bebidas`, além dos demais produtos iniciais. A carga ignora produtos cujo nome já existe. No frontend, `Bebidas` é agrupada como `Bebidas Quentes`.

No PowerShell, dentro desta pasta:

```powershell
$env:JWT_SECRET = "<defina-um-segredo-local-com-pelo-menos-32-caracteres>"
.\mvnw.cmd spring-boot:run
```

Para validar o backend:

```powershell
.\mvnw.cmd test
```
