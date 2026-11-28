# Metodologia e cronograma

O projeto adota o Modelo Incremental dentro da organização Scrum.

## Papéis sugeridos - a confirmar

| Papel Scrum | Pessoa sugerida | Responsabilidade |
| --- | --- | --- |
| Product Owner | Michael Maciel | Priorização do backlog e alinhamento com o professor |
| Scrum Master | Erick Patrick | Organização das sprints, impedimentos e revisão |
| Desenvolvedor backend | Luiz Gustavo Guedes de Oliveira (Luís) / Erick Patrick | API, segurança, banco e testes |
| Desenvolvedor frontend | Michael Maciel / Erick Patrick | React, telas e integração |
| Documentação e QA | Giuseppe / Luana | UML, testes, manual e apresentação |

Os nomes são uma proposta baseada nos autores registrados no README e precisam ser confirmados pela equipe.

## Sprint 1 - Cadastro, login e recuperação

- **Período real observado no Git:** 5/11/2026 a 18/11/2026.
- **Meta:** entregar autenticação segura e recuperação de senha.
- **Histórias:** US01, US02, US03.
- **Entregáveis:** JWT, Spring Security, cadastro, recuperação com token, testes de autenticação.
- **Resultado:** concluído.

O histórico mostra commits de JWT, segurança, login, cadastro, testes e recuperação entre 5/11/2026 e 18/11/2026.

**Review:** cadastro, login e recuperação foram demonstrados por testes automatizados e rotas REST.

**Retrospectiva:** manter as respostas 401/403 padronizadas foi positivo; melhorar a documentação da configuração de segredo e do webhook.

## Sprint 2 - Catálogo, carrinho, pedido e perfil

- **Período real observado no Git:** 18/11/2026.
- **Meta:** entregar catálogo, carrinho, criação e acompanhamento de pedidos.
- **Histórias:** US04, US05, US06, US07, US10.
- **Entregáveis:** regras de pedido, vinculação ao usuário, histórico, cancelamento e integração React.
- **Resultado:** concluído no backend e no frontend atual.

O histórico real inclui os commits de validação, vínculo do usuário, cancelamento, horário, persistência, perfil e integração frontend.

**Review:** o carrinho preserva a chave antiga e o pedido usa o DTO real do backend.

**Retrospectiva:** separar regras de negócio em testes e manter a chave do localStorage foi útil; validar pedidos fora da janela do dia exige cuidado nos testes manuais.

## Sprint 3 - Gerente, estoque e ajustes

- **Período real observado no Git:** 18/11/2026.
- **Meta:** entregar painel, indicadores, status e estoque.
- **Histórias:** US08, US09.
- **Entregáveis:** dashboard do gerente, atualização de status e estoque.
- **Resultado:** concluído no backend; frontend React integrado.

**Review:** a rota `/api/gerente/**` exige perfil GERENTE e cliente recebe 403.

**Retrospectiva:** a necessidade de evidências visuais continua pendente; nesta revisão, as transições de status foram restringidas e o painel passou a receber os dados de contato do cliente.

## Definição de Pronto (Definition of Done)

Uma história pode ser considerada concluída quando:

- o critério de aceitação correspondente está atendido;
- as regras de negócio pertinentes são aplicadas no backend e as rotas exigem o perfil previsto;
- os testes automatizados da funcionalidade passam e o frontend compila quando for afetado;
- a documentação relacionada descreve o comportamento real;
- quando o critério exigir validação visual, a execução manual e sua evidência são registradas antes de marcar o caso como aprovado.

A suíte automatizada atual passou. As evidências visuais dos casos manuais de frontend continuam pendentes; portanto, esta condição não é declarada concluída para esses casos.

## Cronograma semanal do roteiro da disciplina

As datas abaixo são as datas dos commits relacionados às atividades, não datas inferidas de reuniões ou cerimônias.

| Semana | Atividade | Data registrada no Git | Evidência / observação |
| --- | --- | --- | --- |
| 1 | Escolha do tema | sem registro no Git | O histórico não registra uma decisão explícita de escolha do tema. |
| 2 | Levantamento de requisitos | 01/11/2026 e 23/11/2026 | Commit de elicitação/documentação em 01/11 e atualização dos documentos em 23/11. |
| 3 | UML | 23/11/2026 | Commit `docs: atualiza diagramas UML`. |
| 4 | Prototipação | 01/11/2026 | Commit de envio das telas conceituais de prototipagem. |
| 5 | Sprint 1 | 05/11/2026 a 18/11/2026 | Commits de cadastro, autenticação, recuperação de senha e testes. |
| 6 | Sprint 2 | 18/11/2026 | Commits de catálogo, carrinho, pedidos, regras de pedido, perfil e histórico. |
| 7 | Sprint 3 | 18/11/2026 | Commits do dashboard do gerente, atualização de status e estoque. |
| 8 | Testes | 05/11/2026 e 23/11/2026 | Commits de testes de autenticação/cadastro e atualização do plano de testes. |
| 9 | Ajustes | 18/11/2026 a 27/11/2026 | Ajustes de regras e integração visual registrados no histórico. |
| 10 | Entrega final | sem registro no Git | Há documentos finais versionados, mas não há commit/tag que registre a entrega formal. |

As Sprints 2 e 3 aparecem no Git no mesmo dia, 18/11/2026. Na Sprint 2, os commits registram catálogo/carrinho, pedidos e validações, perfil e histórico. Na Sprint 3, registram dashboard e rotinas do gerente, incluindo controle de estoque e atualização de pedidos; não há datas de cerimônias ou separação temporal adicionais no histórico.

## Ferramentas de desenvolvimento

O sistema foi implementado com código próprio em Java/Spring Boot e React/TypeScript. O histórico inclui o commit `7a35dbd` de 01/11/2026, atribuído ao Cursor Agent, para documentação da elicitação e do plano de testes no modelo incremental; esse registro comprova o uso de assistente de IA no apoio ao projeto.

## Marcos posteriores

- 23/11/2026: migração do frontend antigo para React/Vite e melhorias do catálogo.
- Testes, documentação acadêmica e evidências continuam em andamento.
