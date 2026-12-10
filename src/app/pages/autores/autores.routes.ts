import { Routes } from "@angular/router";
import { dadosOutrosResolver } from "../../core/resolvers/dados-outros.resolver";
import { AutorComponent } from "./autor/autor.component";
import { ListadoAutoresComponent } from "./listado-autores/listado-autores.component";
import { inject } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";

// chámase dende app.routes.ts
export const autoresChildRoutes: Routes = [
  {
    path: '',
    component: ListadoAutoresComponent,
  },
  {
    path: 'autor',
    title: 'common.author',
    component: AutorComponent,
    resolve: {
      dadosOutros: dadosOutrosResolver   // <-- O nome da clave ('dadosOutros') debe coincidir co input no compoñente
    },
  },
  {
    path: 'porNacionalidade',
    title: 'authorsList.byNationality',
    loadComponent: () => import('./listado-autores/por-tipos/por-tipos.component').then(m => m.PorTiposComponent)
  },
  {
    path: 'porPais',
    title: 'authorsList.byCountry',
    loadComponent: () => import('./listado-autores/por-tipos/por-tipos.component').then(m => m.PorTiposComponent)
  },
];
