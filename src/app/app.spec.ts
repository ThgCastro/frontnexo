import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { App } from './app';
import { routes } from './app.routes';
import { NaoEncontrado } from './pages/nao-encontrado/nao-encontrado';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('deve criar o app', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renderiza a logo Nexo no header, o link do carrinho com aria-label e o botão Entrar desabilitado', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const logo = compiled.querySelector('.brand img.brand-logo');
    expect(logo?.getAttribute('src')).toBe('/logo_nexo.jpeg');
    expect(logo?.getAttribute('alt')).toBe('Nexo');
    expect(compiled.querySelector('a[href="/carrinho"]')?.getAttribute('aria-label')).toBe(
      'Carrinho, 0 itens',
    );

    const entrar = Array.from(compiled.querySelectorAll('button')).find(
      (botao) => botao.textContent?.trim() === 'Entrar',
    );
    expect(entrar).toBeTruthy();
    expect(entrar?.disabled).toBe(true);
  });

  it('renderiza banner role="alert" com botão "Tentar novamente" quando há erro de inicialização do Clerk', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const clerk = fixture.componentInstance['clerk'];
    clerk.erroInicializacao.set('mensagem');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const banner = compiled.querySelector('[role="alert"]');
    expect(banner?.textContent).toContain('mensagem');

    const tentar = Array.from(banner?.querySelectorAll('button') ?? []).find(
      (botao) => botao.textContent?.trim() === 'Tentar novamente',
    );
    expect(tentar).toBeTruthy();
    expect(tentar?.getAttribute('type')).toBe('button');

    const reiniciar = vi.spyOn(clerk, 'reiniciar').mockResolvedValue(undefined);
    tentar?.click();
    expect(reiniciar).toHaveBeenCalledTimes(1);
  });

  it('renderiza o rodapé com a mensagem de direitos reservados', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const footer = compiled.querySelector('footer.site-footer');
    expect(footer).toBeTruthy();
    expect(footer?.textContent).toContain('© 2026 Nexo. Todos os direitos reservados.');
    expect(footer?.querySelector('img')).toBeNull();
  });

  it('renderiza NaoEncontrado para uma rota inexistente', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/rota-inexistente', NaoEncontrado);

    expect(harness.routeNativeElement?.textContent).toContain('Página não encontrada');
  });
});
