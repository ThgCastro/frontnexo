import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { Pedidos } from './pedidos';
import { ClerkService } from '../../core/auth/clerk';
import { PedidoResponse } from '../../core/models/pedido.model';

type ClerkUser = ReturnType<ClerkService['user']>;

const URL_PEDIDOS = `${environment.apiUrl}/pedidos`;
const URL_CHECKOUT = `${environment.apiUrl}/pagamentos/checkout/10`;

function usuario(id: string): ClerkUser {
  return {id, primaryEmailAddress: {emailAddress: `${id}@teste.com`}} as unknown as ClerkUser;
}

function pedidoMock(id: number, usuarioId: number, statusPedido = 'PENDENTE'): PedidoResponse {
  return {
    id,
    usuarioId,
    statusPedido,
    totalCents: 9990,
    stripeSessionId: `sess_${id}`,
    dataCriacao: '2026-01-01T12:00:00Z',
    itens: [{produtoId: 1, produtoNome: 'Fone', quantidade: 1, precoUnitarioCents: 9990}],
  };
}

describe('Pedidos', () => {
  let fixture: ComponentFixture<Pedidos>;
  let component: Pedidos;
  let httpMock: HttpTestingController;
  let clerk: ClerkService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Pedidos],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    clerk = TestBed.inject(ClerkService);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('deve ser criado', () => {
    clerk.user.set(null);
    fixture = TestBed.createComponent(Pedidos);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('sem usuário não dispara requisição e encerra o carregamento', () => {
    clerk.user.set(null);
    fixture = TestBed.createComponent(Pedidos);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component['carregando']()).toBe(false);
    expect(component['pedidos']()).toEqual([]);
    httpMock.expectNone(URL_PEDIDOS);
  });

  it('login em sessão carrega pedidos, logout limpa e novo login recarrega sem duplicar', () => {
    clerk.user.set(usuario('1'));
    fixture = TestBed.createComponent(Pedidos);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const req1 = httpMock.expectOne(URL_PEDIDOS);
    expect(req1.request.method).toBe('GET');
    const pedidosA = [pedidoMock(10, 1)];
    req1.flush(pedidosA);
    httpMock.expectNone(URL_PEDIDOS);

    expect(component['pedidos']()).toEqual(pedidosA);
    expect(component['carregando']()).toBe(false);

    component['erroPagamento'].set('erro anterior');
    clerk.user.set(null);
    TestBed.flushEffects();

    expect(component['pedidos']()).toEqual([]);
    expect(component['erro']()).toBeNull();
    expect(component['erroPagamento']()).toBeNull();
    expect(component['carregando']()).toBe(false);
    httpMock.expectNone(URL_PEDIDOS);

    clerk.user.set(usuario('2'));
    TestBed.flushEffects();

    const req2 = httpMock.expectOne(URL_PEDIDOS);
    expect(req2.request.method).toBe('GET');
    const pedidosB = [pedidoMock(20, 2)];
    req2.flush(pedidosB);
    httpMock.expectNone(URL_PEDIDOS);

    expect(component['pedidos']()).toEqual(pedidosB);
    expect(component['carregando']()).toBe(false);
  });

  it('cancela requisição anterior ao trocar de usuário durante o carregamento', () => {
    clerk.user.set(usuario('A'));
    fixture = TestBed.createComponent(Pedidos);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const reqA = httpMock.expectOne(URL_PEDIDOS);
    expect(reqA.request.method).toBe('GET');

    clerk.user.set(usuario('B'));
    TestBed.flushEffects();

    const reqB = httpMock.expectOne(URL_PEDIDOS);
    expect(reqA.cancelled).toBe(true);

    const pedidosB = [pedidoMock(20, 2, 'PAGO')];
    reqB.flush(pedidosB);

    expect(component['pedidos']()).toEqual(pedidosB);
    expect(component['carregando']()).toBe(false);
  });

  it('pagar() impede dois POSTs de checkout no mesmo tick e mantém pedidos em caso de erro', () => {
    clerk.user.set(usuario('1'));
    fixture = TestBed.createComponent(Pedidos);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const pedidosA = [pedidoMock(10, 1)];
    httpMock.expectOne(URL_PEDIDOS).flush(pedidosA);

    component['pagar'](10);
    component['pagar'](10);

    const checkout = httpMock.expectOne(URL_CHECKOUT);
    expect(checkout.request.method).toBe('POST');
    checkout.flush('erro', {status: 500, statusText: 'Server Error'});

    expect(component['erroPagamento']()).toBe('Não foi possível iniciar o pagamento deste pedido');
    expect(component['pedidos']()).toEqual(pedidosA);
    httpMock.expectNone(URL_CHECKOUT);
  });
});
