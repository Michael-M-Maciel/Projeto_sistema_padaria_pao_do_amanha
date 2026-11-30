export type Perfil = "CLIENTE" | "GERENTE" | "FUNCIONARIO" | "ENTREGADOR";

export interface Produto {
  idProduto: number;
  nome: string;
  descricao?: string;
  preco: number | string;
  categoria: string;
  disponivelEstoque: boolean;
}

export interface LoginResponse {
  token: string;
  tipo: string;
  expiraEmSegundos: number;
  nome: string;
  perfil: Perfil;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  numero: string;
  perfil: Perfil;
}

export interface Pedido {
  idPedido: number;
  dataHora: string;
  status: "RECEBIDO" | "EM_PREPARACAO" | "SAIU_PARA_ENTREGA" | "ENTREGUE" | "CANCELADO";
  formaPagamento: "PIX" | "CREDITO" | "DEBITO" | "DINHEIRO";
  taxaEntrega: number | string;
  valorTotal: number | string;
  trocoPara?: number | string;
  cepEntrega: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  pontoReferencia?: string;
  codigoEntrega?: string | null;
  itens: ItemPedido[];
}

export interface PedidoGerente extends Omit<Pedido, "itens" | "codigoEntrega"> {
  nomeCliente: string;
  numeroCliente: string;
  itens: ItemPedidoGerente[];
}

export interface ItemPedidoGerente {
  idProduto: number;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number | string;
}

export interface ItemPedido {
  idItem?: number;
  idItemPedido?: number;
  quantidade: number;
  precoUnitario?: number | string;
  produto?: Produto;
}

export interface ItemCarrinho {
  idProduto: number;
  nome: string;
  preco: number;
  quantidade: number;
}

export interface CriarPedidoPayload {
  cepEntrega: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  pontoReferencia?: string;
  formaPagamento: "PIX" | "CREDITO" | "DEBITO" | "DINHEIRO";
  trocoPara: number | null;
  itens: Array<{ idProduto: number; quantidade: number }>;
}

export interface LojaStatus {
  aberta: boolean;
  abertura: string;
  fechamento: string;
  mensagem: string;
}

export interface CoberturaCep {
  atendido: boolean;
  mensagem: string;
}

export interface DashboardGerente {
  totalPedidos: number;
  pedidosRecebidos: number;
  pedidosEmPreparacao: number;
  pedidosSaiuParaEntrega: number;
  pedidosEntregues: number;
  pedidosCancelados: number;
}
