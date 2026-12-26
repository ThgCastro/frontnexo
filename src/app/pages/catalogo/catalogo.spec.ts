import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Catalogo } from './catalogo';
import { CarrinhoService } from '../../core/services/carrinho';
import { Produto } from '../../core/models/produto.model';

const URL_PRODUTOS = `${environment.apiUrl}/produtos`;

function produtoMock(id: number, ativo: boolean): Produto {
  return {
    id,
    nome: `Produto ${id}`,
    descricao: 'Descrição do produto',
    precoCent: 9990,
    qtdeEstoque: 5,
    imagemUrl: `/produto-${id}.jpg`,
    ativo,
    slug: `produto-${id}`,
    categoriaId: 1,
    categoriaNome: 'Geral',
  };
}

describe('Catalogo', () => {
  let httpMock: HttpTestingController;
  let snackBar: MatSnackBar;
  let fixture: ComponentFixture<Catalogo>;
  let component: Catalogo;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Catalogo],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    snackBar = TestBed.inject(MatSnackBar);
    vi.spyOn(snackBar, 'open').mockReturnValue({
      onAction: () => of(undefined),
    } as unknown as ReturnType<MatSnackBar['open']>);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(Catalogo);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpMock.verify();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('deve ser criado', () => {
    fixture.detectChanges();
    httpMock.expectOne(URL_PRODUTOS).flush([produtoMock(1, true)]);

    expect(component).toBeTruthy();
  });

  it('exibe apenas produtos ativos e encerra o carregamento', () => {
    const ativo = produtoMock(1, true);
    const inativo = produtoMock(2, false);
    fixture.detectChanges();

    const req = httpMock.expectOne(URL_PRODUTOS);
    expect(req.request.method).toBe('GET');
    req.flush([ativo, inativo]);
    fixture.detectChanges();

    expect(component['produtos']()).toEqual([ativo]);
    expect(component['carregando']()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Produto 1');
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Produto 2');
  });

  it('define erro em falha HTTP e "Tentar novamente" reexecuta o GET', () => {
    fixture.detectChanges();
    httpMock.expectOne(URL_PRODUTOS).flush('erro', {status: 500, statusText: 'Server Error'});
    fixture.detectChanges();

    expect(component['erro']()).toBe('Não foi possível carregar os produtos');
    expect(component['carregando']()).toBe(false);

    const tentarNovamente = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find((botao) => botao.textContent?.includes('Tentar novamente'));
    expect(tentarNovamente).toBeTruthy();
    tentarNovamente?.click();

    const novaReq = httpMock.expectOne(URL_PRODUTOS);
    expect(novaReq.request.method).toBe('GET');
    novaReq.flush([produtoMock(1, true)]);

    expect(component['erro']()).toBeNull();
    expect(component['produtos']()).toEqual([produtoMock(1, true)]);
    expect(component['carregando']()).toBe(false);
  });

  it('trata lista vazia sem erro', () => {
    fixture.detectChanges();
    httpMock.expectOne(URL_PRODUTOS).flush([]);
    fixture.detectChanges();

    expect(component['produtos']()).toEqual([]);
    expect(component['erro']()).toBeNull();
    expect(component['carregando']()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Nenhum produto disponível no momento.',
    );
  });

  it('adicionar atualiza o carrinho e abre o snackbar', () => {
    const ativo = produtoMock(1, true);
    fixture.detectChanges();
    httpMock.expectOne(URL_PRODUTOS).flush([ativo]);
    fixture.detectChanges();

    component['adicionar'](ativo);

    const carrinho = TestBed.inject(CarrinhoService);
    expect(carrinho.itens()).toEqual([{produto: ativo, quantidade: 1}]);
    expect(snackBar.open).toHaveBeenCalledWith(
      'Adicionado ao carrinho',
      'Ver carrinho',
      {duration: 3000},
    );
    expect(component['carrinhoAberto']()).toBe(true);
    expect(component['adicionadoId']()).toBe(ativo.id);
  });

  it('permite escolher quantidade por produto com limite de estoque e adiciona essa quantidade', () => {
    const ativo = produtoMock(1, true); // estoque 5
    fixture.detectChanges();
    httpMock.expectOne(URL_PRODUTOS).flush([ativo]);
    fixture.detectChanges();

    const campo = (fixture.nativeElement as HTMLElement).querySelector(
      '.quantidade-valor',
    ) as HTMLInputElement;

    component['definirQuantidade'](ativo, campo);
    expect(component['quantidadeDo'](ativo)).toBe(1);
    component['alterarQuantidade'](ativo, 2);
    expect(component['quantidadeDo'](ativo)).toBe(3);
    component['definirQuantidade'](ativo, campo);
    campo.value = '99';
    component['definirQuantidade'](ativo, campo);
    expect(component['quantidadeDo'](ativo)).toBe(5);
    expect(campo.value).toBe('5');
    campo.value = '';
    component['definirQuantidade'](ativo, campo);
    expect(component['quantidadeDo'](ativo)).toBe(5);
    expect(campo.value).toBe('5');
    component['alterarQuantidade'](ativo, -10);
    expect(component['quantidadeDo'](ativo)).toBe(1);

    campo.value = '3';
    component['definirQuantidade'](ativo, campo);
    component['adicionar'](ativo);
    const carrinho = TestBed.inject(CarrinhoService);
    expect(carrinho.totalItens()).toBe(3);
    expect(carrinho.subtotalCent()).toBe(ativo.precoCent * 3);

    campo.value = '5';
    component['definirQuantidade'](ativo, campo);
    component['adicionar'](ativo);
    expect(carrinho.totalItens()).toBe(5);
  });

  it('abre a barra lateral do carrinho ao adicionar e permite fechar e ajustar itens', () => {
    const ativo = produtoMock(1, true);
    fixture.detectChanges();
    httpMock.expectOne(URL_PRODUTOS).flush([ativo]);
    fixture.detectChanges();

    const painel = (fixture.nativeElement as HTMLElement).querySelector('.carrinho-lateral');
    expect(painel?.getAttribute('aria-hidden')).toBe('true');

    component['alterarQuantidade'](ativo, 1);
    component['adicionar'](ativo);
    fixture.detectChanges();

    expect(component['carrinhoAberto']()).toBe(true);
    expect(painel?.getAttribute('aria-hidden')).toBe('false');
    expect(painel?.textContent).toContain('Produto 1');
    expect(painel?.textContent).toContain('R$');

    const aumentar = painel?.querySelector(
      'button[aria-label="Aumentar quantidade de Produto 1"]',
    ) as HTMLButtonElement | null;
    aumentar?.click();
    expect(TestBed.inject(CarrinhoService).totalItens()).toBe(3);

    const fechar = painel?.querySelector(
      'button[aria-label="Fechar carrinho"]',
    ) as HTMLButtonElement | null;
    fechar?.click();
    expect(component['carrinhoAberto']()).toBe(false);
  });

  it('expõe rótulos acessíveis no seletor de quantidade e fecha a barra com Escape', () => {
    const ativo = produtoMock(1, true);
    fixture.detectChanges();
    httpMock.expectOne(URL_PRODUTOS).flush([ativo]);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('input[aria-label="Quantidade de Produto 1"]')).toBeTruthy();
    expect(root.querySelector('button[aria-label="Aumentar quantidade de Produto 1"]')).toBeTruthy();
    expect(root.querySelector('button[aria-label="Diminuir quantidade de Produto 1"]')).toBeTruthy();

    component['adicionar'](ativo);
    expect(component['carrinhoAberto']()).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}));
    expect(component['carrinhoAberto']()).toBe(false);
  });

  it('restaura o foco ao botão de origem quando a barra lateral é fechada', () => {
    const ativo = produtoMock(1, true);
    fixture.detectChanges();
    httpMock.expectOne(URL_PRODUTOS).flush([ativo]);
    fixture.detectChanges();

    const btn = (fixture.nativeElement as HTMLElement).querySelector(
      '.btn-adicionar',
    ) as HTMLButtonElement;
    btn.focus();
    expect(document.activeElement).toBe(btn);

    component['adicionar'](ativo);
    component['fecharCarrinho']();
    expect(component['carrinhoAberto']()).toBe(false);
    expect(document.activeElement).toBe(btn);
  });
});
