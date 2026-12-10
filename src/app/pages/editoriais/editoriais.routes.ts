import { Routes } from "@angular/router";
import { EditorialComponent } from "./editorial/editorial.component";
import { ListadoEditoriaisComponent } from "./listado-editoriais/listado-editoriais.component";

export const editoriaisChildRoutes: Routes = [
  {
    path: '',
    component: ListadoEditoriaisComponent,
  },
  {
    path: 'editorial',
    component: EditorialComponent
  }
];
