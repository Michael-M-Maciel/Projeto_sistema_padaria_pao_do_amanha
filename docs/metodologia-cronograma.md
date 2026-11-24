# Metodologia e cronograma

O projeto adota o Modelo Incremental dentro da organização Scrum.

## Papéis sugeridos - a confirmar

| Papel Scrum | Pessoa sugerida | Responsabilidade |
| --- | --- | --- |
| Product Owner | Michael Maciel | Priorização do backlog e alinhamento com o professor |
| Scrum Master | Erick Patrick | Organização das sprints, impedimentos e revisão |
| Desenvolvedor backend | Luiz Gustavo Guedes / Erick Patrick | API, segurança, banco e testes |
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

**Retrospectiva:** ampliar o frontend do gerente e deixar evidências visuais seriam os próximos ajustes.

## Marcos posteriores

- 23/11/2026: migração do frontend antigo para React/Vite e melhorias do catálogo.
- Testes, documentação acadêmica e evidências continuam em andamento.
