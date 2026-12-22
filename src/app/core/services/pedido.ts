import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {CriarPedidoRequest, PedidoResponse} from '../models/pedido.model';
import {Observable} from 'rxjs';

@Injectable({providedIn: 'root'})
export class PedidoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/pedidos`;

  criar(payload: CriarPedidoRequest): Observable<PedidoResponse>{
    return this.http.post<PedidoResponse>(this.baseUrl, payload);
  }

  listar(): Observable<PedidoResponse[]>{
    return this.http.get<PedidoResponse[]>(this.baseUrl);
  }
}
