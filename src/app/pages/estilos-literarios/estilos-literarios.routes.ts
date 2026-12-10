import { Routes } from "@angular/router";
import { EstiloLiterarioComponent } from "./estilo-literario/estilo-literario.component";
import { ListadoEstilosLiterariosComponent } from "./listado-estilos-literarios/listado-estilos-literarios.component";

export const estilosLiterariosChildRoutes: Routes = [
  {
    path: '',
    component: ListadoEstilosLiterariosComponent,
  },
  {
    path: 'estilo-literario',
    component: EstiloLiterarioComponent
  }
];
