import {Component, inject, signal} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {CarrinhoService} from '../../core/services/carrinho';
import {ClerkService} from '../../core/auth/clerk';
import {PedidoService} from '../../core/services/pedido';
import {PedidoResponse} from '../../core/models/pedido.model';
import {PagamentoService} from '../../core/services/pagamento';

@Component({
  imports: [MatCardModule, MatButtonModule, MatIconModule, RouterLink],
  selector: 'app-carrinho',
  styleUrl: './carrinho.css',
  templateUrl: './carrinho.html',
})
export class Carrinho {
  protected readonly carrinho = inject(CarrinhoService);
  protected readonly clerk = inject(ClerkService);
  private readonly pedidoService = inject(PedidoService);
  private readonly pagamentoService = inject(PagamentoService);

  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly pedidoCriado = signal<PedidoResponse | null>(null);

  private readonly formatadorMoeda = new Intl.NumberFormat('pt-br', {
    style: "currency",
    currency: "BRL",
  });

  protected formatarPreco(precoCent: number): string{
    return this.formatadorMoeda.format(precoCent/100);
  }

  protected finalizarPedido(): void{
    const payload = {
      itens: this.carrinho.itens().map((item) => ({
        produtoId: item.produto.id,
        quantidade: item.quantidade
      })),
    };
    this.enviando.set(true);
    this.erro.set(null);

    this.pedidoService.criar(payload).subscribe({
      next: (pedido) => {
        this.pedidoCriado.set(pedido);
        this.carrinho.limpar();
        this.pagamentoService.criarCheckout(pedido.id).subscribe({
          next: (checkout) => {
            window.location.href = checkout.checkoutUrl;
          },
          error: () =>{
            this.pedidoCriado.set(pedido);
            this.erro.set('Pedido criado, mas não foi possível iniciar o pagamento');
            this.enviando.set(false);
          },
        });
      },
      error: (err) => {
        this.erro.set(err?.error?.detail ?? "Não foi possível finalizar o pedido");
        this.enviando.set(false);
      }
    })
  }
}
