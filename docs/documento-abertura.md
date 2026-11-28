# Documento de Abertura — Padaria Pão do Amanhã

## Identificação

- **Projeto:** Padaria Pão do Amanhã — Sistema de Delivery Integrado
- **Curso:** Ciência da Computação — UNIFG
- **Disciplina:** Modelos, Métodos e Técnicas da Engenharia de Software
- **Equipe:** Michael Maciel, Erick Patrick, Giuseppe, Luana e Luiz Gustavo Guedes de Oliveira (Luís)
- **Método:** Modelo Incremental, executado em ciclos curtos de Scrum

## Problema

Clientes precisam consultar produtos e fazer pedidos sem depender de atendimento manual. A
padaria também precisa acompanhar pedidos, estoque e indicadores em um único sistema.

## Objetivo geral

Construir um MVP web que permita consultar o catálogo, montar um pedido de entrega, acompanhar
pedidos e apoiar a operação da padaria.

## Objetivos específicos

1. Permitir cadastro, login, recuperação de senha e controle de acesso.
2. Disponibilizar catálogo com produtos disponíveis.
3. Calcular pedidos com taxa de entrega e validar regras de negócio.
4. Persistir usuários, produtos, pedidos e itens em banco.
5. Oferecer histórico do cliente e dashboard do gerente.
6. Manter a interface responsiva para desktop, tablet e celular.

## Escopo do MVP

Inclui cadastro de cliente, JWT, catálogo, carrinho, checkout, pedidos, cancelamento pelo dono,
perfil, histórico, recuperação de senha, dashboard do gerente, estoque, status e integração
opcional com n8n/WAHA. Gateway de pagamento, geolocalização automática e aplicativo nativo
ficam fora do MVP.

## Critérios de sucesso

- As rotas protegidas distinguem usuário não autenticado, perfil sem permissão e acesso autorizado.
- Um pedido válido é persistido com itens, subtotal e taxa.
- Um cliente não acessa nem cancela pedido de outro cliente.
- O sistema inicia novamente mantendo os dados do H2 em arquivo.
- Os testes automatizados existentes passam sem falhas.
