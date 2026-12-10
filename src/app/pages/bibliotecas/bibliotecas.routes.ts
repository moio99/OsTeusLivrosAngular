import { Routes } from "@angular/router";
import { BibliotecaComponent } from "./biblioteca/biblioteca.component";
import { ListadoBibliotecasComponent } from "./listado-bibliotecas/listado-bibliotecas.component";

// chámase dende app.routes.ts
export const bibliotecasChildRoutes: Routes = [
  {
    path: '',
    component: ListadoBibliotecasComponent,
  },
  {
    path: 'biblioteca',
    component: BibliotecaComponent
  }
];
