import {computed, effect, Injectable, signal} from '@angular/core';
import {ItemCarrinho} from '../models/item-carrinho.model';
import {Produto} from '../models/produto.model';

const STORAGE_KEY = 'nexo_carrinho';
@Injectable({providedIn: 'root'})
export class CarrinhoService {
  readonly itens = signal<ItemCarrinho[]>(this.carregarDoStorage());

  readonly totalItens = computed(() => {
    this.itens().reduce((soma, item) => soma + item.quantidade, 0)
  });

  readonly subtotalCent = computed(() =>
  this.itens().reduce((soma, item) => soma + item.produto.precoCent * item.quantidade, 0),
  );

  constructor() {
    effect(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.itens()));
    });
  }

  adicionar(produto: Produto): void {
    this.itens.update((lista) => {
      const existente = lista.find((i) => i.produto.id === produto.id);
      if (existente) {
        const novaQtd = Math.min(existente.quantidade + 1, produto.qtdeEstoque);
        return lista.map((i) =>
        i.produto.id === produto.id ? {...i, quantidade: novaQtd} : i,
        );
      }
      return [...lista, {produto, quantidade: 1}];
    });
  }

  atualizarQuantidade(produtoId: number, quantidade: number): void{
    if (quantidade <= 0){
      this.remover(produtoId);
      return;
    }
    this.itens.update((lista) =>
      lista.map((i) =>
      i.produto.id === produtoId
      ? {...i, quantidade: Math.min(quantidade, i.produto.qtdeEstoque)}
        : i,
      ),
    );
  }

  remover(produtoId: number): void{
    this.itens.update((lista) => lista.filter((i) => i.produto.id !== produtoId));
  }

  limpar(): void {
    this.itens.set([]);
  }

  private carregarDoStorage(): ItemCarrinho[]{
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      return salvo ? (JSON.parse(salvo) as ItemCarrinho[]) : [];
    } catch{
      return [];
    }
  }
}
