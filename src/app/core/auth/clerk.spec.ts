import { TestBed } from '@angular/core/testing';
import { ClerkService } from './clerk';

const clerkMock = vi.hoisted(() => ({
  shouldFail: false,
  token: 'jwt-de-teste' as string | null,
  user: {id: 'user-1', primaryEmailAddress: {emailAddress: 'user@teste.com'}} as any,
  listener: null as ((evento: {user: any}) => void) | null,
  construcoes: 0,
  carregamentos: 0,
  getTokenChamadas: 0,
}));

vi.mock('@clerk/clerk-js', () => ({
  Clerk: class {
    user = clerkMock.user;

    session = {
      getToken: async () => {
        clerkMock.getTokenChamadas++;
        return clerkMock.token;
      },
    };

    constructor(_publishableKey: string) {
      clerkMock.construcoes++;
    }

    async load(_options: unknown): Promise<void> {
      clerkMock.carregamentos++;
      if (clerkMock.shouldFail) {
        throw new Error('Falha simulada no carregamento do Clerk');
      }
    }

    addListener(listener: (evento: {user: any}) => void): () => void {
      clerkMock.listener = listener;
      return () => {
        clerkMock.listener = null;
      };
    }

    openSignIn(): void {}

    openSignUp(): void {}

    signOut(): void {}
  },
}));

vi.mock('@clerk/ui', () => ({ui: {}}));

describe('ClerkService', () => {
  let service: ClerkService;

  beforeEach(() => {
    clerkMock.shouldFail = false;
    clerkMock.token = 'jwt-de-teste';
    clerkMock.user = {id: 'user-1', primaryEmailAddress: {emailAddress: 'user@teste.com'}};
    clerkMock.listener = null;
    clerkMock.construcoes = 0;
    clerkMock.carregamentos = 0;
    clerkMock.getTokenChamadas = 0;

    vi.spyOn(console, 'error').mockImplementation(() => {});
    TestBed.configureTestingModule({});
    service = TestBed.inject(ClerkService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('inicializa com sucesso, expõe usuário/token e atualiza pelo listener', async () => {
    await service.init();

    expect(service.isLoaded()).toBe(true);
    expect(service.erroInicializacao()).toBeNull();
    expect(service.user()).toEqual(clerkMock.user);
    expect(await service.getToken()).toBe('jwt-de-teste');
    expect(clerkMock.getTokenChamadas).toBe(1);

    const novoUsuario = {
      id: 'user-2',
      primaryEmailAddress: {emailAddress: 'outro@teste.com'},
    };
    clerkMock.listener?.({user: novoUsuario});
    expect(service.user()).toEqual(novoUsuario);

    clerkMock.listener?.({user: null});
    expect(service.user()).toBeNull();
  });

  it('resolve init() mesmo quando load() falha, sem autenticar', async () => {
    clerkMock.shouldFail = true;

    await expect(service.init()).resolves.toBeUndefined();

    expect(service.isLoaded()).toBe(false);
    expect(service.user()).toBeNull();
    expect(service.erroInicializacao()).toContain('Não foi possível carregar o login');
    expect(await service.getToken()).toBeNull();
    expect(clerkMock.getTokenChamadas).toBe(0);
    expect(console.error).toHaveBeenCalled();
  });

  it('initPromise é idempotente e não reinicializa o SDK', async () => {
    const primeira = service.init();
    const segunda = service.init();
    expect(segunda).toBe(primeira);

    await Promise.all([primeira, segunda]);
    await service.init();

    expect(clerkMock.construcoes).toBe(1);
    expect(clerkMock.carregamentos).toBe(1);
    expect(service.isLoaded()).toBe(true);
  });

  it('reiniciar() recupera com sucesso após falha quando load volta a resolver', async () => {
    clerkMock.shouldFail = true;
    await service.init();

    expect(service.isLoaded()).toBe(false);
    expect(service.erroInicializacao()).toContain('Não foi possível carregar o login');

    clerkMock.shouldFail = false;
    await service.reiniciar();

    expect(service.isLoaded()).toBe(true);
    expect(service.erroInicializacao()).toBeNull();
    expect(service.user()).toEqual(clerkMock.user);
    expect(clerkMock.carregamentos).toBe(2);
    expect(await service.getToken()).toBe('jwt-de-teste');
    expect(clerkMock.getTokenChamadas).toBe(1);
  });
});
