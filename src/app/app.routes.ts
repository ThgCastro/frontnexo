import { Routes } from '@angular/router';
import {Catalogo} from './pages/catalogo/catalogo';
import {Carrinho} from './pages/carrinho/carrinho';
import {Pedidos} from './pages/pedidos/pedidos';
import {Sucesso} from './pages/sucesso/sucesso';

export const routes: Routes = [
  {path: '', component: Catalogo},
  {path: 'carrinho', component: Carrinho},
  {path: 'pedidos', component: Pedidos},
  { path: 'sucesso', component: Sucesso },
];
