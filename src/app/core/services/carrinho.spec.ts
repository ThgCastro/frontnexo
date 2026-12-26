import { TestBed } from '@angular/core/testing';
import { CarrinhoService } from './carrinho';
import { Produto } from '../models/produto.model';

const STORAGE_KEY = 'nexo_carrinho';

const produtoFone: Produto = {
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

describe('CarrinhoService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  function criarServico(): CarrinhoService {
    return TestBed.inject(CarrinhoService);
  }

  it('deve ser criado', () => {
    expect(criarServico()).toBeTruthy();
  });

  it('começa vazio com totalItens e subtotalCent em 0', () => {
    const service = criarServico();

    expect(service.itens()).toEqual([]);
    expect(service.totalItens()).toBe(0);
    expect(service.subtotalCent()).toBe(0);
  });

  it('adicionar incrementa totalItens e subtotalCent reativamente', () => {
    const service = criarServico();
    service.adicionar(produtoFone);

    expect(service.itens().length).toBe(1);
    expect(service.totalItens()).toBe(1);
    expect(service.subtotalCent()).toBe(12990);
  });

  it('adicionar o mesmo produto não duplica item e respeita o estoque', () => {
    const service = criarServico();
    service.adicionar(produtoFone);
    service.adicionar(produtoFone);

    expect(service.itens().length).toBe(1);
    expect(service.itens()[0].quantidade).toBe(2);
    expect(service.totalItens()).toBe(2);
    expect(service.subtotalCent()).toBe(25980);

    service.adicionar(produtoFone);
    expect(service.itens()[0].quantidade).toBe(3);
    expect(service.totalItens()).toBe(3);
    expect(service.subtotalCent()).toBe(38970);
  });

  it('atualizarQuantidade limita ao estoque e remove quando quantidade <= 0', () => {
    const service = criarServico();
    service.adicionar(produtoFone);

    service.atualizarQuantidade(produtoFone.id, 99);
    expect(service.itens()[0].quantidade).toBe(produtoFone.qtdeEstoque);
    expect(service.totalItens()).toBe(3);
    expect(service.subtotalCent()).toBe(38970);

    service.atualizarQuantidade(produtoFone.id, 0);
    expect(service.itens()).toEqual([]);
    expect(service.totalItens()).toBe(0);
    expect(service.subtotalCent()).toBe(0);
  });

  it('remover e limpar zeram totalItens e subtotalCent', () => {
    const service = criarServico();
    service.adicionar(produtoFone);
    service.remover(produtoFone.id);

    expect(service.itens()).toEqual([]);
    expect(service.totalItens()).toBe(0);
    expect(service.subtotalCent()).toBe(0);

    service.adicionar(produtoFone);
    service.limpar();

    expect(service.itens()).toEqual([]);
    expect(service.totalItens()).toBe(0);
    expect(service.subtotalCent()).toBe(0);
  });

  it('ignora JSON inválido armazenado sem lançar exceção', () => {
    localStorage.setItem(STORAGE_KEY, '{"x":1}');

    let service!: CarrinhoService;
    expect(() => {
      service = criarServico();
    }).not.toThrow();
    expect(service.itens()).toEqual([]);
    expect(service.totalItens()).toBe(0);
  });

  it('ignora texto que não é JSON sem lançar exceção', () => {
    localStorage.setItem(STORAGE_KEY, 'carrinho-corruto');

    let service!: CarrinhoService;
    expect(() => {
      service = criarServico();
    }).not.toThrow();
    expect(service.itens()).toEqual([]);
  });

  it('filtra entradas malformadas mantendo apenas itens válidos', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        null,
        'invalido',
        42,
        {produto: null, quantidade: 2},
        {produto: {id: 1, precoCent: 100, qtdeEstoque: 5}, quantidade: -1},
        {produto: {id: 1, precoCent: 100}, quantidade: 1},
        {produto: {id: 2, precoCent: 500, qtdeEstoque: 2}, quantidade: 1},
      ]),
    );

    let service!: CarrinhoService;
    expect(() => {
      service = criarServico();
    }).not.toThrow();
    expect(service.itens().length).toBe(1);
    expect(service.itens()[0].produto.id).toBe(2);
    expect(service.totalItens()).toBe(1);
    expect(service.subtotalCent()).toBe(500);
  });

  it('não quebra quando localStorage.setItem lança exceção', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage bloqueado');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const service = criarServico();
    service.adicionar(produtoFone);
    TestBed.flushEffects();

    expect(service.itens().length).toBe(1);
    expect(service.totalItens()).toBe(1);
    expect(service.subtotalCent()).toBe(12990);
    expect(console.warn).toHaveBeenCalled();
  });
});
