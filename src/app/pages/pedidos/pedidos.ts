import {Component, effect, inject, OnDestroy, OnInit, signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {DatePipe} from '@angular/common';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';
import {Subscription} from 'rxjs';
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
export class Pedidos implements OnInit, OnDestroy{
  private readonly pedidosService = inject(PedidoService);
  protected readonly clerk = inject(ClerkService);
  private readonly pagamentoService = inject(PagamentoService);

  protected readonly pedidos = signal<PedidoResponse[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly erroPagamento = signal<string | null>(null);
  protected readonly pagandoId = signal<number | null>(null);
  private ultimoUsuarioId: string | number | null = null;
  private carregarSub: Subscription | null = null;
  private checkoutSub: Subscription | null = null;

  private readonly formatadorMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  constructor() {
    effect(() => {
      const id = this.clerk.user()?.id ?? null;
      if (id === this.ultimoUsuarioId) return;
      this.ultimoUsuarioId = id;
      this.carregarSub?.unsubscribe();
      this.carregarSub = null;
      this.checkoutSub?.unsubscribe();
      this.checkoutSub = null;
      this.pedidos.set([]);
      this.erro.set(null);
      this.erroPagamento.set(null);
      this.pagandoId.set(null);
      if (id !== null) {
        this.carregar();
      } else {
        this.carregando.set(false);
      }
    });
  }

  ngOnInit(): void {
    this.ultimoUsuarioId = this.clerk.user()?.id ?? null;
    if (this.clerk.user()){
      this.carregar();
    } else {
      this.carregando.set(false);
    }
  }

  ngOnDestroy(): void {
    this.carregarSub?.unsubscribe();
    this.carregarSub = null;
    this.checkoutSub?.unsubscribe();
    this.checkoutSub = null;
  }

  protected carregar(): void {
    this.carregarSub?.unsubscribe();
    this.carregando.set(true);
    this.erro.set(null);
    this.erroPagamento.set(null);

    const usuarioId = this.clerk.user()?.id;
    this.carregarSub = this.pedidosService.listar().subscribe({
      next: (lista) => {
        if (this.clerk.user()?.id !== usuarioId) return;
        this.pedidos.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        if (this.clerk.user()?.id !== usuarioId) return;
        this.erro.set('Não foi possível carregar os pedidos');
        this.carregando.set(false);
      },
    });
  }

  protected formatarPreco(precoCent: number): string {
    return this.formatadorMoeda.format(precoCent / 100);
  }

  protected pagar(pedidoId: number): void{
    if (this.pagandoId() !== null) return;
    this.pagandoId.set(pedidoId);
    this.erroPagamento.set(null);

    const usuarioId = this.clerk.user()?.id;
    this.checkoutSub?.unsubscribe();
    this.checkoutSub = this.pagamentoService.criarCheckout(pedidoId).subscribe({
      next: (checkout) => {
        if (this.clerk.user()?.id !== usuarioId) {
          this.pagandoId.set(null);
          return;
        }
        window.location.href = checkout.checkoutUrl;
      },
      error: () => {
        if (this.clerk.user()?.id !== usuarioId) return;
        this.erroPagamento.set('Não foi possível iniciar o pagamento deste pedido');
        this.pagandoId.set(null);
      },
    });
  }
}
