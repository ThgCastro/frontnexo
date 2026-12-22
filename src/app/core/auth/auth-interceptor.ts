import { HttpInterceptorFn } from '@angular/common/http';
import {inject} from '@angular/core';
import {ClerkService} from './clerk';
import {switchMap, from} from 'rxjs';
import {environment} from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)){
    return next(req);
  }

  const clerlService = inject(ClerkService);

  return from(clerlService.getToken()).pipe(
    switchMap((token) => {
      if (!token) {
        return next(req);
      }
      const authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
      return next(authReq);
    }),
  );
};
