import {Component, inject, OnInit, signal} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatButtonModule} from '@angular/material/button';
import {ProdutoService} from '../../core/services/produto';
import {Produto} from '../../core/models/produto.model';
import {CarrinhoService} from '../../core/services/carrinho';

@Component({
  imports: [MatCardModule, MatButtonModule, MatProgressSpinnerModule],
  selector: 'app-catalogo',
  styleUrl: './catalogo.css',
  templateUrl: './catalogo.html',
})
export class Catalogo implements OnInit{
  protected readonly produtoService = inject(ProdutoService);

  protected readonly produtos = signal<Produto[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly carrinho = inject(CarrinhoService);

  private readonly formatadorMoeda = new Intl.NumberFormat('pt-br', {
    style: 'currency',
    currency: 'BRL',
  });

  ngOnInit(): void{
    this.produtoService.listar().subscribe({
      next: (lista) => {
        this.produtos.set(lista.filter((p) => p.ativo));
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os produtos');
        this.carregando.set(false);
      },
    });
  }

  protected formatarPreco(precoCent: number): string{
    return this.formatadorMoeda.format(precoCent/100);
  }
}
