import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { Carrinho } from './carrinho';
import { CarrinhoService } from '../../core/services/carrinho';
import { ClerkService } from '../../core/auth/clerk';
import { PedidoResponse } from '../../core/models/pedido.model';
import { Produto } from '../../core/models/produto.model';

type ClerkUser = ReturnType<ClerkService['user']>;

const URL_PEDIDOS = `${environment.apiUrl}/pedidos`;

const produto: Produto = {
  id: 1,
  nome: 'Fone Bluetooth',
  descricao: 'Fone sem fio',
  precoCent: 12990,
  qtdeEstoque: 3,
  imagemUrl: '/fone.jpg',
  ativo: true,
  slug: 'fone-bluetooth',
  categoriaId: 1,
  categoriaNome: 'Áudio',
};

const pedido: PedidoResponse = {
  id: 42,
  usuarioId: 7,
  statusPedido: 'PENDENTE',
  totalCents: 12990,
  stripeSessionId: 'sess_42',
  dataCriacao: '2026-01-01T12:00:00Z',
  itens: [{produtoId: 1, produtoNome: 'Fone Bluetooth', quantidade: 1, precoUnitarioCents: 12990}],
};

const usuarioLogado = {
  id: 'user-1',
  primaryEmailAddress: {emailAddress: 'user@teste.com'},
} as unknown as ClerkUser;

describe('Carrinho', () => {
  let fixture: ComponentFixture<Carrinho>;
  let component: Carrinho;
  let httpMock: HttpTestingController;
  let carrinhoService: CarrinhoService;
  let clerk: ClerkService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Carrinho],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    carrinhoService = TestBed.inject(CarrinhoService);
    clerk = TestBed.inject(ClerkService);
    clerk.isLoaded.set(true);
    clerk.user.set(usuarioLogado);
    carrinhoService.adicionar(produto);

    fixture = TestBed.createComponent(Carrinho);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('deve ser criado', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('dupla submissão envia apenas uma requisição POST /pedidos', () => {
    fixture.detectChanges();

    component['finalizarPedido']();
    component['finalizarPedido']();

    const req = httpMock.expectOne(URL_PEDIDOS);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({itens: [{produtoId: produto.id, quantidade: 1}]});
    expect(component['enviando']()).toBe(true);

    req.flush(pedido);
    const checkoutReq = httpMock.expectOne(`${environment.apiUrl}/pagamentos/checkout/${pedido.id}`);
    expect(checkoutReq.request.method).toBe('POST');
    checkoutReq.flush('erro', {status: 500, statusText: 'Server Error'});
  });

  it('erro no checkout mantém pedido criado, limpa carrinho e encerra envio', () => {
    fixture.detectChanges();
    component['finalizarPedido']();

    httpMock.expectOne(URL_PEDIDOS).flush(pedido);
    expect(component['pedidoCriado']()).toEqual(pedido);
    expect(carrinhoService.itens()).toEqual([]);

    httpMock
      .expectOne(`${environment.apiUrl}/pagamentos/checkout/${pedido.id}`)
      .flush('erro', {status: 502, statusText: 'Bad Gateway'});

    expect(component['pedidoCriado']()).toEqual(pedido);
    expect(component['erro']()).toBe('Pedido criado, mas não foi possível iniciar o pagamento');
    expect(component['enviando']()).toBe(false);
    expect(carrinhoService.totalItens()).toBe(0);

    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Pedido #42 criado com sucesso!',
    );
  });

  it('desabilita "Entrar para finalizar" enquanto o Clerk não está carregado e sem usuário', () => {
    clerk.user.set(null);
    clerk.isLoaded.set(false);
    fixture.detectChanges();

    const entrar = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find((botao) => botao.textContent?.trim() === 'Entrar para finalizar');
    expect(entrar).toBeTruthy();
    expect(entrar?.disabled).toBe(true);
    entrar?.click();
    httpMock.expectNone(URL_PEDIDOS);
  });

  it('troca de usuário durante POST /pedidos não aplica pedidoCriado nem limpa carrinho', () => {
    fixture.detectChanges();
    component['finalizarPedido']();

    const req = httpMock.expectOne(URL_PEDIDOS);
    clerk.user.set(null);
    req.flush(pedido);

    expect(component['pedidoCriado']()).toBeNull();
    expect(component['erro']()).toBeNull();
    expect(component['enviando']()).toBe(false);
    expect(carrinhoService.itens().length).toBe(1);
    httpMock.expectNone(`${environment.apiUrl}/pagamentos/checkout/${pedido.id}`);
  });

  it('troca de usuário durante erro no POST /pedidos não aplica mensagem de erro', () => {
    fixture.detectChanges();
    component['finalizarPedido']();

    const req = httpMock.expectOne(URL_PEDIDOS);
    clerk.user.set(null);
    req.flush({detail: 'Erro do pedido'}, {status: 400, statusText: 'Bad Request'});

    expect(component['erro']()).toBeNull();
    expect(component['enviando']()).toBe(false);
    expect(carrinhoService.itens().length).toBe(1);
  });

  it('usa fallback quando detail do erro não é string', () => {
    fixture.detectChanges();
    component['finalizarPedido']();

    httpMock.expectOne(URL_PEDIDOS).flush(
      {detail: {mensagem: 'erro inesperado'}},
      {status: 400, statusText: 'Bad Request'},
    );

    expect(component['erro']()).toBe('Não foi possível finalizar o pedido');
    expect(component['enviando']()).toBe(false);
  });

  it('exibe detail do erro quando é string', () => {
    fixture.detectChanges();
    component['finalizarPedido']();

    httpMock
      .expectOne(URL_PEDIDOS)
      .flush({detail: 'Estoque insuficiente'}, {status: 400, statusText: 'Bad Request'});

    expect(component['erro']()).toBe('Estoque insuficiente');
    expect(component['enviando']()).toBe(false);
  });
});
