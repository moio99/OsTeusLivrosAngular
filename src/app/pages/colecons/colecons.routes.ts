import { Routes } from "@angular/router";
import { ColecomComponent } from "./colecom/colecom.component";
import { ListadoColeconsComponent } from "./listado-colecons/listado-colecons.component";

export const conleconsChildRoutes: Routes = [
  {
    path: '',
    component: ListadoColeconsComponent,
  },
  {
    path: 'colecom',
    component: ColecomComponent
  }
];
