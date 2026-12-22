import {inject, Injectable, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {CheckoutResponse} from '../models/pagamento.model';

@Injectable({providedIn: 'root'})
export class PagamentoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/pagamentos`;

  criarCheckout(pedidoId: number): Observable<CheckoutResponse>{
    return this.http.post<CheckoutResponse>(`${this.baseUrl}/checkout/${pedidoId}`, null);
  }
}
