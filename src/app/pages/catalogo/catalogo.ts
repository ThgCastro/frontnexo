import {Component, ElementRef, inject, OnDestroy, OnInit, signal, ViewChild} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatSnackBar} from '@angular/material/snack-bar';
import {A11yModule} from '@angular/cdk/a11y';
import {Router, RouterLink} from '@angular/router';
import {Subscription} from 'rxjs';
import {ProdutoService} from '../../core/services/produto';
import {Produto} from '../../core/models/produto.model';
import {CarrinhoService} from '../../core/services/carrinho';

@Component({
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    RouterLink,
    A11yModule,
  ],
  selector: 'app-catalogo',
  styleUrl: './catalogo.css',
  templateUrl: './catalogo.html',
  host: {'(document:keydown.escape)': 'fecharCarrinho()'},
})
export class Catalogo implements OnInit, OnDestroy {
  protected readonly produtoService = inject(ProdutoService);

  protected readonly produtos = signal<Produto[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly carrinho = inject(CarrinhoService);
  protected readonly imagensComErro = signal<number[]>([]);
  protected readonly quantidades = signal<Record<number, number>>({});
  protected readonly carrinhoAberto = signal(false);
  protected readonly adicionadoId = signal<number | null>(null);

  @ViewChild('painelCarrinho') private painelCarrinho?: ElementRef<HTMLElement>;

  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private carregarSub: Subscription | null = null;
  private animacaoTimeout: ReturnType<typeof setTimeout> | null = null;
  private focoTimeout: ReturnType<typeof setTimeout> | null = null;
  private elementoFocoAnterior: HTMLElement | null = null;

  private readonly formatadorMoeda = new Intl.NumberFormat('pt-br', {
    style: 'currency',
    currency: 'BRL',
  });

  ngOnInit(): void {
    this.carregar();
  }

  ngOnDestroy(): void {
    this.carregarSub?.unsubscribe();
    this.carregarSub = null;
    if (this.animacaoTimeout !== null) {
      clearTimeout(this.animacaoTimeout);
      this.animacaoTimeout = null;
    }
    if (this.focoTimeout !== null) {
      clearTimeout(this.focoTimeout);
      this.focoTimeout = null;
    }
  }

  protected carregar(): void {
    this.carregarSub?.unsubscribe();
    this.carregando.set(true);
    this.erro.set(null);
    this.imagensComErro.set([]);
    this.quantidades.set({});

    this.carregarSub = this.produtoService.listar().subscribe({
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

  protected falhouImagem(id: number): boolean {
    return this.imagensComErro().includes(id);
  }

  protected marcarImagemComErro(id: number): void {
    this.imagensComErro.update((ids) =>
      ids.includes(id) ? ids : [...ids, id],
    );
  }

  protected quantidadeDo(produto: Produto): number {
    const limite = Math.max(1, produto.qtdeEstoque);
    return Math.min(Math.max(this.quantidades()[produto.id] ?? 1, 1), limite);
  }

  protected alterarQuantidade(produto: Produto, delta: number): void {
    const proxima = Math.min(
      Math.max(this.quantidadeDo(produto) + delta, 1),
      Math.max(1, produto.qtdeEstoque),
    );
    this.quantidades.update((mapa) => ({...mapa, [produto.id]: proxima}));
  }

  protected definirQuantidade(produto: Produto, campo: HTMLInputElement): void {
    const parsed = Number.parseInt(campo.value, 10);
    if (!Number.isNaN(parsed)) {
      const proxima = Math.min(Math.max(parsed, 1), Math.max(1, produto.qtdeEstoque));
      this.quantidades.update((mapa) => ({...mapa, [produto.id]: proxima}));
    }
    campo.value = String(this.quantidadeDo(produto));
  }

  protected adicionar(produto: Produto): void {
    const anterior = document.activeElement as HTMLElement | null;
    const quantidade = this.quantidadeDo(produto);
    for (let i = 0; i < quantidade; i++) {
      this.carrinho.adicionar(produto);
    }
    this.animarBotao(produto.id);
    const referencia = this.snackBar.open('Adicionado ao carrinho', 'Ver carrinho', {
      duration: 3000,
    });
    referencia.onAction().subscribe(() => this.router.navigate(['/carrinho']));

    if (!this.carrinhoAberto()) {
      this.elementoFocoAnterior = anterior;
      this.carrinhoAberto.set(true);
      if (this.focoTimeout !== null) {
        clearTimeout(this.focoTimeout);
      }
      this.focoTimeout = setTimeout(() => {
        this.painelCarrinho
          ?.nativeElement.querySelector<HTMLElement>('button, a, input')
          ?.focus();
        this.focoTimeout = null;
      }, 60);
    }
  }

  protected fecharCarrinho(): void {
    if (!this.carrinhoAberto()) {
      return;
    }
    this.carrinhoAberto.set(false);
    if (this.focoTimeout !== null) {
      clearTimeout(this.focoTimeout);
      this.focoTimeout = null;
    }
    const anterior = this.elementoFocoAnterior;
    this.elementoFocoAnterior = null;
    if (anterior?.isConnected) {
      anterior.focus();
    }
  }

  private animarBotao(produtoId: number): void {
    if (this.animacaoTimeout !== null) {
      clearTimeout(this.animacaoTimeout);
    }
    if (this.adicionadoId() === produtoId) {
      this.adicionadoId.set(null);
      queueMicrotask(() => this.adicionadoId.set(produtoId));
    } else {
      this.adicionadoId.set(produtoId);
    }
    this.animacaoTimeout = setTimeout(() => {
      this.adicionadoId.set(null);
      this.animacaoTimeout = null;
    }, 1000);
  }

  protected formatarPreco(precoCent: number): string {
    return this.formatadorMoeda.format(precoCent / 100);
  }
}
