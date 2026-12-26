import { Routes } from '@angular/router';

export const routes: Routes = [
  {path: '', loadComponent: () => import('./pages/catalogo/catalogo').then((m) => m.Catalogo)},
  {path: 'carrinho', loadComponent: () => import('./pages/carrinho/carrinho').then((m) => m.Carrinho)},
  {path: 'pedidos', loadComponent: () => import('./pages/pedidos/pedidos').then((m) => m.Pedidos)},
  { path: 'sucesso', loadComponent: () => import('./pages/sucesso/sucesso').then((m) => m.Sucesso) },
  { path: '**', loadComponent: () => import('./pages/nao-encontrado/nao-encontrado').then((m) => m.NaoEncontrado) },
];
