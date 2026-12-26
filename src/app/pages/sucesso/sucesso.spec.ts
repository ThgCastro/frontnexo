import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Sucesso } from './sucesso';

describe('Sucesso', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sucesso],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('deve ser criado', () => {
    const fixture = TestBed.createComponent(Sucesso);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renderiza confirmação e links para /pedidos e /', () => {
    const fixture = TestBed.createComponent(Sucesso);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Pagamento confirmado!');
    expect(compiled.querySelector('a[href="/pedidos"]')?.textContent).toContain('Ver meus pedidos');
    expect(compiled.querySelector('a[href="/"]')?.textContent).toContain('Voltar ao catálogo');
  });
});
