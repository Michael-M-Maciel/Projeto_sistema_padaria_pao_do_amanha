# Diagramas UML

Os arquivos-fonte estão neste diretório em `.puml`.

| Fonte | Finalidade |
| --- | --- |
| `classes.puml` | Entidades, transições de status e DTOs de resposta |
| `der.puml` | Tabelas e relações conforme os modelos JPA, incluindo tokens de recuperação |
| `casos-de-uso.puml` | Visitante, cliente e gerente; perfis funcionário/entregador sem rotas próprias |
| `atividade-pedido.puml` | Segurança, validação e criação do pedido |
| `sequencia-pedido.puml` | Integração frontend/API, agrupamento de itens, DTO e webhook opcional |
| `sequencia-recuperacao.puml` | Solicitação e redefinição de senha com token de uso único |
| `arquitetura.puml` | Frontend, API, H2 e webhook opcional limitado aos eventos implementados |

Os fontes PlantUML são os diagramas atuais. Não há exportações PNG locais confirmadas; imagens hospedadas externamente no README são registros anteriores, não substituem estes fontes.

## Exportar PNG

Com Java e PlantUML disponíveis:

```powershell
plantuml -tpng docs/diagramas/*.puml
```

Com o arquivo JAR local:

```powershell
java -jar plantuml.jar -tpng docs/diagramas/*.puml
```

Os PNG devem ficar em `docs/diagramas/` com o mesmo nome-base. Caso o plantuml não esteja disponível neste ambiente, os comandos acima permitem gerar em outro computador sem alterar os fontes.
