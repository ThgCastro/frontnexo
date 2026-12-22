import {ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import {provideHttpClient, withInterceptors} from '@angular/common/http';
import {authInterceptor} from './core/auth/auth-interceptor';
import {ClerkService} from './core/auth/clerk';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAppInitializer(() => {
      const clerkService = inject(ClerkService);
      return clerkService.init();
    }),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes)
  ]
};
