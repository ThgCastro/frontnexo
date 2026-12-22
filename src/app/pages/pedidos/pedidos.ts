import {Component, inject, OnInit, signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {DatePipe} from '@angular/common';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';
import {PedidoService} from '../../core/services/pedido';
import {ClerkService} from '../../core/auth/clerk';
import {PedidoResponse} from '../../core/models/pedido.model';
import {PagamentoService} from '../../core/services/pagamento';

@Component({
  imports: [MatCardModule, MatButtonModule, MatProgressSpinnerModule, RouterLink, DatePipe],
  selector: 'app-pedidos',
  styleUrl: './pedidos.css',
  templateUrl: './pedidos.html',
})
export class Pedidos implements OnInit{
  private readonly pedidosService = inject(PedidoService);
  protected readonly clerk = inject(ClerkService);
  private readonly pagamentoService = inject(PagamentoService);

  protected readonly pedidos = signal<PedidoResponse[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  private readonly pagandoId = signal<number | null>(null);

  private readonly formatadorMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  ngOnInit(): void {
    if (!this.clerk.user()){
      this.carregando.set(false);
      return;
    }

    this.pedidosService.listar().subscribe({
      next: (lista) => {
        this.pedidos.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os pedidos');
        this.carregando.set(false);
      },
    });
  }

  protected formatarPreco(precoCent: number): string {
    return this.formatadorMoeda.format(precoCent / 100);
  }

  protected pagar(pedidoId: number): void{
    this.pagandoId.set(pedidoId);
    this.erro.set(null);

    this.pagamentoService.criarCheckout(pedidoId).subscribe({
      next: (checkout) => {
        window.location.href = checkout.checkoutUrl;
      },
      error: () => {
        this.erro.set('Não foi possível inicar o pagamento deste pedido');
        this.pagandoId.set(null);
      },
    });
  }
}
