import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Observable} from 'rxjs';
import {Produto} from '../models/produto.model';

@Injectable({providedIn: 'root'})
export class ProdutoService {
  protected readonly http = inject(HttpClient);
  protected readonly baseUrl = `${environment.apiUrl}/produtos`;

  listar(): Observable<Produto[]> {
    return this.http.get<Produto[]>(this.baseUrl);
  }

  buscarPorSlug(slug: string): Observable<Produto>{
    return this.http.get<Produto>(`${this.baseUrl}/${slug}`);
  }
}
