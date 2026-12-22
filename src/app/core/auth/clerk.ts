import {Injectable, Service, signal} from '@angular/core';
import { Clerk } from '@clerk/clerk-js';
import {environment} from '../../../environments/environment';
import {ui} from '@clerk/ui';

@Injectable({providedIn: 'root'})
export class ClerkService {
  private clerk: Clerk | null = null;
  private initPromise: Promise<void> | null = null;

  readonly isLoaded = signal(false);
  readonly user = signal<Clerk['user']>(undefined);
   init(): Promise<void>{
     if (this.initPromise){
       return this.initPromise;
     }
     this.initPromise = (async () => {
       this.clerk = new Clerk(environment.clerkPublishableKey);
       await this.clerk.load({ui});

       this.user.set(this.clerk.user ?? null);
       this.clerk.addListener(({user}) => {
         this.user.set(user ?? null);
       });
       this.isLoaded.set(true);
     })();
     return this.initPromise;
   }
   async getToken(): Promise<string | null>{
     if (!this.clerk?.session){
       return null;
     }
     return this.clerk.session.getToken();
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
