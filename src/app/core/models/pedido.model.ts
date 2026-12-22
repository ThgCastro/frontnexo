export interface ItemPedidoRequest{
  produtoId: number;
  quantidade: number;
}

export interface CriarPedidoRequest{
  itens: ItemPedidoRequest[];
}

export interface ItemPedidoResponse{
  produtoId: number;
  produtoNome: string;
  quantidade: number;
  precoUnitarioCents: number;
}

export interface PedidoResponse{
  id: number;
  usuarioId: number;
  statusPedido: string;
  totalCents: number;
  stripeSessionId: string;
  dataCriacao: string;
  itens: ItemPedidoResponse[];
}
