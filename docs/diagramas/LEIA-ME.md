# Diagramas UML

Os arquivos-fonte estão neste diretório em `.puml`.

| Fonte | Finalidade |
| --- | --- |
| `classes.puml` | Classes, atributos, métodos e relacionamentos reais |
| `der.puml` | Entidades persistidas e relações conforme os modelos JPA |
| `casos-de-uso.puml` | Cliente, gerente e perfis declarados sem uso definido |
| `atividade-pedido.puml` | Fluxo de validação e criação do pedido |
| `sequencia-pedido.puml` | Interação frontend, controller, services e banco |
| `sequencia-recuperacao.puml` | Solicitação e redefinição segura da senha |
| `arquitetura.puml` | Visão de alto nível do frontend, API, persistência e integração opcional |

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
