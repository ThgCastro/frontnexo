import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NaoEncontrado } from './nao-encontrado';

describe('NaoEncontrado', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NaoEncontrado],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('deve ser criado', () => {
    const fixture = TestBed.createComponent(NaoEncontrado);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renderiza mensagem de página não encontrada e link para o catálogo', () => {
    const fixture = TestBed.createComponent(NaoEncontrado);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Página não encontrada');
    expect(compiled.textContent).toContain('O endereço pode estar incorreto ou expirado.');
    expect(compiled.querySelector('a[href="/"]')?.textContent).toContain('Voltar ao catálogo');
  });
});
