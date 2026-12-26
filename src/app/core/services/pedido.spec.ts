import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { PedidoService } from './pedido';
import { CriarPedidoRequest, PedidoResponse } from '../models/pedido.model';

const payload: CriarPedidoRequest = {
  itens: [{produtoId: 1, quantidade: 2}],
};

const pedido: PedidoResponse = {
  id: 42,
  usuarioId: 7,
  statusPedido: 'PENDENTE',
  totalCents: 25980,
  stripeSessionId: 'sess_42',
  dataCriacao: '2026-01-01T12:00:00Z',
  itens: [{produtoId: 1, produtoNome: 'Fone', quantidade: 2, precoUnitarioCents: 12990}],
};

describe('PedidoService', () => {
  let service: PedidoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PedidoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('listar() faz GET para /pedidos', () => {
    let resultado: PedidoResponse[] | undefined;
    service.listar().subscribe((pedidos) => (resultado = pedidos));

    const req = httpMock.expectOne(`${environment.apiUrl}/pedidos`);
    expect(req.request.method).toBe('GET');
    req.flush([pedido]);

    expect(resultado).toEqual([pedido]);
  });

  it('criar() faz POST para /pedidos com o payload', () => {
    let resultado: PedidoResponse | undefined;
    service.criar(payload).subscribe((criado) => (resultado = criado));

    const req = httpMock.expectOne(`${environment.apiUrl}/pedidos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(pedido);

    expect(resultado).toEqual(pedido);
  });
});
