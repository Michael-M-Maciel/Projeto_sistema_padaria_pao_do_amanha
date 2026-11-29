# Matriz de conformidade do roteiro A3

Esta matriz compara o roteiro/documento A3 fornecido com o código e a documentação do repositório. O PDF é uma referência histórica e não foi alterado. O código e os testes atuais são a fonte da verdade para o estado do produto.

## Baseline da auditoria

- Branch: `feature/EPatrick`; commit verificado: `e80153d` (`2026-11-29`); árvore de trabalho limpa antes desta auditoria.
- Registro da auditoria anterior (`142664b`, `2026-11-27`): backend com 81 testes, 0 falhas e 0 erros; build frontend com TypeScript e Vite concluídos. Esses comandos não foram repetidos nesta revisão documental.
- As alterações desta auditoria são documentais; nenhuma regra de negócio, endpoint ou contrato JSON será alterado.

## Entregáveis acadêmicos e fases

| Fase / requisito do roteiro | Evidência atual | Conformidade | Pendência ou observação |
| --- | --- | --- | --- |
| 1. Iniciação: abertura e objetivo do projeto | [documento-abertura.md](documento-abertura.md), [README.md](../README.md) | Parcial | O documento existe; papéis e participação individual ainda precisam de confirmação da equipe. |
| 1. Canvas do modelo de negócio | [business-model-canvas.md](business-model-canvas.md) | Parcial | O Canvas existe; canais e notificações precisam ser descritos como capacidades limitadas do MVP. |
| 2. Requisitos RF01–RF16, RNF01–RNF07 e RN01–RN05 | [requisitos.md](requisitos.md), matriz XLSX | Parcial | `requisitos.md` inclui RF16 para a navegação Home → categoria; a planilha preservada ainda contém RF01–RF15 e usa numeração de CT e rastreabilidade da versão inicial. |
| 2. Entrevistas e elicitação | DOCX de entrevistas e roteiros em `docs/entrevistas/` | Parcial | As respostas são simuladas; não constituem entrevistas nem gravações reais. |
| 2. Histórias de usuário e backlog | [historias-backlog.md](historias-backlog.md) | Parcial | O PDF contém US01–US19; o backlog atual reorganiza/agrupa algumas histórias e usa US09 para o painel do gerente. A correspondência está indicada abaixo. |
| 3. UML: casos de uso, classes, atividades, sequências e DER | Fontes `.puml` em `docs/diagramas/` | Parcial | Os fontes são a referência; não há exportações locais atualizadas de todos os diagramas. O DER inicial também omitia a tabela de tokens de recuperação. |
| 3. Protótipos das telas mínimas | [prototipos.md](prototipos.md) e imagens conceituais em `frontend/src/docs/prototipos/imagens/` | Parcial | Há conceitos visuais de Home, cardápio e carrinho; a Home real e seus hotspots estão descritos em `prototipos.md`. Login, cadastro, dashboard e perfil não têm protótipo visual. Não há arquivo Figma confirmado. |
| 4. Processo incremental, Scrum/Kanban e papéis | [metodologia-cronograma.md](metodologia-cronograma.md) | Parcial | Incrementos e cronograma estão documentados; papéis são sugestões e cerimônias não estão comprovadas no Git. |
| 4. Cronograma semanal de dez semanas | [metodologia-cronograma.md](metodologia-cronograma.md) | Atendido com ressalvas | Datas vêm do Git; semanas sem evidência estão marcadas “sem registro no Git”. Sprints 2 e 3 aparecem no mesmo dia. |
| 4. Definição de Pronto (DoD) | [metodologia-cronograma.md](metodologia-cronograma.md) | Parcial | Testes de backend e build passam; evidências manuais de interface continuam pendentes. |
| 5. MVP: autenticação, fluxo principal, persistência e painel | Código em `backend/` e `frontend/`; [requisitos.md](requisitos.md) | Parcial | O fluxo principal inclui hotspots na Home que abrem categorias do catálogo por query string; o painel de gerente existe. Pagamento real, cobertura por CEP, notificações de status e perfis operacionais continuam fora/parciais. |
| 5. Tecnologias e ferramenta de desenvolvimento | `backend/pom.xml`, `frontend/package.json`, Git | Atendido | Java 21/Spring Boot, React 18/TypeScript/Vite; o histórico inclui commit atribuído ao Cursor Agent. |
| 6. Plano e execução de testes automatizados | [plano-testes.md](plano-testes.md), `backend/target/surefire-reports/` | Atendido | A suíte atual tem 81 testes aprovados. O número 50 e a classificação CT08–CT10 do PDF estão desatualizados. |
| 6. Evidências manuais de interface | [evidencias/README.md](evidencias/README.md) | Pendente | CT14–CT35 continuam sem capturas; não foram criadas evidências fictícias. |
| 7. Manual, relatório e roteiro de demonstração/vídeo | [manual-do-usuario.md](manual-do-usuario.md), [relatorio-final.md](relatorio-final.md), [roteiro-demo.md](roteiro-demo.md), [roteiro-video.md](roteiro-video.md) | Parcial | Os roteiros existem; não foi localizada gravação final do vídeo nem confirmação de referências bibliográficas. |

## Requisitos funcionais

Status conforme a implementação atual e [requisitos.md](requisitos.md).

| ID | Status | Evidência / limite atual |
| --- | --- | --- |
| RF01 | Implementado | Catálogo público lista produtos disponíveis. |
| RF02 | Implementado | Carrinho permite adicionar, remover e alterar quantidades no frontend. |
| RF03 | Fora do MVP | O CEP é validado apenas por formato/comprimento; não há consulta de área de cobertura. |
| RF04 | Implementado | Backend calcula subtotal, taxa fixa e total. |
| RF05 | Parcial | Formas de pagamento e troco são registrados/validados; não existe gateway financeiro. |
| RF06 | Parcial | Cliente consulta o status no perfil; não há atualização em tempo real. |
| RF07 | Parcial | Painel do gerente lista pedidos, mostra nome/WhatsApp do cliente e restringe transições; não há painel/rotas próprios para funcionário ou entregador. |
| RF08 | Implementado | Pedidos fora de 06h–20h, `America/Recife`, são recusados. |
| RF09 | Implementado | Cadastro, login e recuperação/redefinição de senha. |
| RF10 | Implementado | Histórico de pedidos do usuário autenticado. |
| RF11 | Implementado | Gerente ativa/desativa produto; catálogo e criação de pedido respeitam disponibilidade. |
| RF12 | Parcial | Há contato/atalho de WhatsApp; webhook opcional envia notificação de novo pedido e recuperação, não mudanças de status. |
| RF13 | Fora do MVP | Não há notificação automática a cada transição de status. |
| RF14 | Fora do MVP | Não há cupons. |
| RF15 | Fora do MVP | Não há avaliações. |
| RF16 | Implementado | Hotspots da Home abrem a seção do catálogo pelo parâmetro `categoria`; o destino inexistente não provoca salto. |

## Requisitos não funcionais e regras de negócio

| ID | Status | Evidência / limite atual |
| --- | --- | --- |
| RNF01 | Fora do MVP | Não há validação de cobertura de CEP nem medição de latência desse serviço. |
| RNF02 | Implementado | Senha armazenada com BCrypt; não há dados de cartão no modelo. |
| RNF03 | Implementado | O CSS oculta hotspots em larguras de até 768 px; a validação visual formal por dispositivos ainda está pendente. |
| RNF04 | Parcial | Não há implantação/monitoramento que comprove disponibilidade de 99,9%. |
| RNF05 | Parcial | Web responsiva, sem aplicativos nativos Android/iOS ou matriz de compatibilidade executada. |
| RNF06 | Fora do MVP | Não há rotina automática de backup. |
| RNF07 | Parcial | Há recursos de acessibilidade no frontend; não há auditoria formal de alto contraste/acessibilidade. |
| RN01 | Implementado | Taxa fixa de R$ 5,00. |
| RN02 | Implementado | Em dinheiro, troco é obrigatório e deve ser maior ou igual ao total; nas demais formas é ignorado. |
| RN03 | Implementado | Horário inclusivo de 06h a 20h no fuso `America/Recife`. |
| RN04 | Implementado | Subtotal mínimo de R$ 15,00, sem a taxa. |
| RN05 | Implementado | Cliente só cancela pedido próprio em `RECEBIDO`. |

## Correspondência das histórias do PDF com o backlog atual

O PDF usa a numeração original US01–US19. O backlog atual foi reorganizado para refletir as alterações posteriores do projeto; a equivalência abaixo evita confundir IDs homônimos com histórias diferentes.

| História no PDF | História/controle atual | Situação |
| --- | --- | --- |
| US01 cadastro | US01 | Implementada |
| US02 login | US02 | Implementada |
| US03 recuperação de senha | US03 | Implementada |
| US04 cardápio | US04 | Implementada |
| US05 carrinho | US05 | Implementada |
| US06 checkout/pedido | US05 | Implementada |
| US07 horário comercial | RN03 e US05 | Implementada |
| US08 histórico | US06 | Implementada |
| US09 cancelamento | US07 | Implementada |
| US10 perfil | US10 | Implementada |
| US11 dashboard | US08 | Implementada |
| US12 atualização de status | US09 | Implementada com transições permitidas |
| US13 ativar/desativar produtos | US09 | Implementada |
| US14 consultar status | US06 | Implementada; sem atualização em tempo real |
| US15 ajuda por WhatsApp | US17 / RF12 | Parcial |
| US16 validar área por CEP | US15 | Fora do MVP |
| US17 notificar mudanças de status | US12 | Fora do MVP |
| US18 cupons | US14 | Fora do MVP |
| US19 avaliação | US13 | Fora do MVP |

O backlog atual também registra perfis operacionais como trabalho futuro e separa gateway de pagamento real como limitação do MVP. Essas histórias não alteram o contrato nem as regras implementadas.

## Divergências do PDF e fontes atuais

- O PDF informa 50 testes e marca CT08–CT10 como manuais; o plano atual registra 81 testes automatizados e usa esses IDs para mínimo, horário e troco. Use [plano-testes.md](plano-testes.md) e os relatórios Surefire para resultados atuais.
- A classificação atual dos RF totaliza oito implementados, quatro parciais e quatro fora do MVP. RF12 é parcial devido ao contato/atalho e ao webhook limitado; use `requisitos.md` para o estado individual de cada requisito.
- A planilha de requisitos conserva IDs de CT propostos na versão inicial, que não são os IDs executados no plano atual. Eles devem ser lidos como rastreabilidade histórica, não como resultado de teste.
- O PDF e anexos fornecidos não foram alterados. Dados que dependem de confirmação da equipe, Figma, prints, gravação, webhook no ambiente de demonstração ou referências bibliográficas permanecem pendentes.
