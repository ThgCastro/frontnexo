export interface Produto {
  id: number;
  nome: string;
  descricao: string;
  precoCent: number;
  qtdeEstoque: number;
  imagemUrl: string;
  ativo: boolean;
  slug: string;
  categoriaId: number;
  categoriaNome: string;
}
