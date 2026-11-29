# Relatório final

## 1. Introdução

Este relatório descreve o desenvolvimento do sistema de delivery da Padaria Pão do Amanhã. O projeto integra frontend React, backend Spring Boot, banco H2 e documentação acadêmica.

**Equipe:** Michael Maciel, Erick Patrick, Giuseppe, Luana e Luiz Gustavo Guedes de Oliveira (Luís).

## 2. Objetivos

### Objetivo geral

Implementar um MVP para catálogo, carrinho, cadastro, login, pedidos e painel do gerente.

### Objetivos específicos

- Integrar frontend e backend.
- Aplicar regras de pedido e autorização.
- Registrar pedidos e usuários.
- Organizar documentação, UML e testes.

## 3. Fundamentação teórica

### Engenharia de Software

Engenharia de Software aplica métodos sistemáticos para transformar requisitos em software verificável [CONFERIR edição de referência].

### Scrum

Scrum organiza trabalho em Sprints com papéis, eventos e incrementos. Schwaber & Sutherland descrevem Scrum, mas o projeto não afirma possuir cerimônias formais além das descritas no cronograma.

### UML

UML representa estrutura e comportamento por casos de uso, classes, atividades e sequência. Fowler apresenta os principais diagramas e sua interpretação.

### MVP

O MVP contém as funções suficientes para validar o fluxo do cliente e o gerenciamento básico da padaria.

### Modelo Incremental

Cada incremento entrega uma fatia executável: autenticação, pedidos e painel. As etapas podem ser acompanhadas no Git.

## 4. Metodologia aplicada

Foi usado Modelo Incremental com organização Scrum. A equipe deve confirmar papéis, datas reais de reuniões e participantes das reviews.

## 5. Desenvolvimento

O backend usa Java 21 e Spring Boot 4.1.2. O frontend usa React 18, TypeScript e Vite. O carrinho usa `paoDoAmanhaCarrinho` no localStorage e o token usa `paoDoAmanhaToken`.

## 6. Modelagem

Os arquivos UML estão em `docs/diagramas/` e representam classes, atores, pedido, recuperação de senha e arquitetura. O DER (`docs/diagramas/der.puml`) e o diagrama de arquitetura (`docs/diagramas/arquitetura.puml`) foram descritos a partir das entidades JPA e dos componentes implementados. Os perfis FUNCIONARIO e ENTREGADOR existem no enum, mas não possuem rotas específicas no MVP.

## 7. MVP desenvolvido

- Cadastro, login e recuperação.
- Home com vídeo e hotspots que abrem categorias do catálogo; o destino é passado por query string e resolvido após o carregamento dos produtos.
- Catálogo por categorias, busca e navegação inicial por `?categoria=<id>`.
- Seed inicial com Café Expresso e Capuccino na categoria `Bebidas`, apresentada como “Bebidas Quentes” no frontend.
- Carrinho persistido.
- Pedido vinculado ao usuário.
- Taxa fixa, mínimo e troco.
- Perfil e histórico.
- Dashboard e estoque do gerente.

## 8. Testes realizados

A suíte Maven possui 81 testes automatizados aprovados, sem falhas ou erros. O relatório está em `backend/target/surefire-reports/`.

Os testes manuais de frontend estão descritos no plano de testes e dependem de evidências.

## 9. Resultados obtidos

O MVP está integrado e compila no frontend. Limitações reais:

- Não há validação de área de cobertura por CEP.
- Não há gateway real.
- Não há cupom ou avaliação.
- Não há notificação em tempo real.
- Não há rotas próprias para FUNCIONARIO ou ENTREGADOR.
- Não há backup automático.
- A entrega por WhatsApp depende de `N8N_WEBHOOK_URL`.

## 10. Conclusão

O projeto implementou uma base integrada e verificável para um sistema de pedidos da padaria. A documentação precisa receber apenas comprovações visuais, confirmação dos papéis e referências finais.

## 11. Referências

- FOWLER, Martin. **UML Distilled**. Addison-Wesley. [CONFERIR edição/ano conforme a biblioteca].
- PRESSMAN, Roger S.; MAXIM, Bruce R. **Engenharia de Software: uma abordagem profissional**. AMGH. [CONFERIR edição].
- SOMMERVILLE, Ian. **Engenharia de Software**. Pearson. [CONFERIR edição].
- SCHWABER, Ken; SUTHERLAND, Jeff. **The Scrum Guide**. Scrum.org. Guia vigente [CONFERIR acesso e ano].
