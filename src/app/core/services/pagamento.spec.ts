import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { PagamentoService } from './pagamento';
import { CheckoutResponse } from '../models/pagamento.model';

const checkout: CheckoutResponse = {
  sessionId: 'cs_test_42',
  checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_42',
};

describe('PagamentoService', () => {
  let service: PagamentoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PagamentoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('criarCheckout(42) faz POST para /pagamentos/checkout/42', () => {
    let resultado: CheckoutResponse | undefined;
    service.criarCheckout(42).subscribe((resposta) => (resultado = resposta));

    const req = httpMock.expectOne(`${environment.apiUrl}/pagamentos/checkout/42`);
    expect(req.request.method).toBe('POST');
    req.flush(checkout);

    expect(resultado).toEqual(checkout);
  });
});
