import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ProdutoService } from './produto';
import { Produto } from '../models/produto.model';

const produtoFone: Produto = {
  id: 1,
  nome: 'Fone Bluetooth',
  descricao: 'Fone sem fio',
  precoCent: 12990,
  qtdeEstoque: 5,
  imagemUrl: '/fone.jpg',
  ativo: true,
  slug: 'fone',
  categoriaId: 1,
  categoriaNome: 'Áudio',
};

describe('ProdutoService', () => {
  let service: ProdutoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProdutoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('listar() faz GET para /produtos', () => {
    let resultado: Produto[] | undefined;
    service.listar().subscribe((produtos) => (resultado = produtos));

    const req = httpMock.expectOne(`${environment.apiUrl}/produtos`);
    expect(req.request.method).toBe('GET');
    req.flush([produtoFone]);

    expect(resultado).toEqual([produtoFone]);
  });

  it('buscarPorSlug() faz GET para /produtos/:slug', () => {
    let resultado: Produto | undefined;
    service.buscarPorSlug('fone').subscribe((produto) => (resultado = produto));

    const req = httpMock.expectOne(`${environment.apiUrl}/produtos/fone`);
    expect(req.request.method).toBe('GET');
    req.flush(produtoFone);

    expect(resultado).toEqual(produtoFone);
  });
});
