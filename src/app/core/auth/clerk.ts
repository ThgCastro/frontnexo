import {Injectable, Service, signal} from '@angular/core';
import type {Clerk as ClerkClient} from '@clerk/clerk-js';
import {environment} from '../../../environments/environment';

@Injectable({providedIn: 'root'})
export class ClerkService {
  private clerk: ClerkClient | null = null;
  private initPromise: Promise<void> | null = null;

  readonly isLoaded = signal(false);
  readonly erroInicializacao = signal<string | null>(null);
  readonly user = signal<ClerkClient['user']>(undefined);

  init(): Promise<void>{
    if (this.initPromise){
      return this.initPromise;
    }
    this.initPromise = this.inicializar();
    return this.initPromise;
  }

  reiniciar(): Promise<void>{
    this.initPromise = null;
    this.erroInicializacao.set(null);
    this.isLoaded.set(false);
    return this.init();
  }

  private async inicializar(): Promise<void>{
    try {
      const [{ Clerk }, { ui }] = await Promise.all([
        import('@clerk/clerk-js'),
        import('@clerk/ui'),
      ]);
      const client = new Clerk(environment.clerkPublishableKey);
      await client.load({ui});

      this.clerk = client;
      this.user.set(client.user ?? null);
      client.addListener(({user}) => {
        this.user.set(user ?? null);
      });
      this.erroInicializacao.set(null);
      this.isLoaded.set(true);
    } catch (error) {
      console.error('Falha ao inicializar o Clerk:', error);
      this.clerk = null;
      this.user.set(null);
      this.isLoaded.set(false);
      this.erroInicializacao.set(
        'Não foi possível carregar o login. Catálogo e carrinho continuam disponíveis; entrar e finalizar pedido estão indisponíveis.'
      );
    }
  }

  async getToken(): Promise<string | null>{
    await this.init();
    if (!this.clerk?.session){
      return null;
    }
    try {
      return await this.clerk.session.getToken();
    } catch (error) {
      console.error('Falha ao obter o token do Clerk:', error);
      return null;
    }
  }

  openSignIn(): void{
    this.clerk?.openSignIn();
  }
  openSignUp(): void{
    this.clerk?.openSignUp();
  }
  async signOut(): Promise<void>{
    this.clerk?.signOut();
  }
}
