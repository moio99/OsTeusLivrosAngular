import { Routes } from "@angular/router";
import { GeneroComponent } from "./genero/genero.component";
import { ListadoGenerosComponent } from "./listado-generos/listado-generos.component";
import { inject } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";

export const generosChildRoutes: Routes = [
  {
    path: '',
    component: ListadoGenerosComponent,
  },
  {
    path: 'genero',
    title: () => inject(TranslocoService).selectTranslate('common.genre'),
    component: GeneroComponent
  }
];
