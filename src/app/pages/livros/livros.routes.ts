import { Routes } from "@angular/router";
import { dadosOutrosResolver } from "../../core/resolvers/dados-outros.resolver";
import { LivroComponent } from "./livro/livro.component";
import { ListadoLivrosComponent } from "./listado-livros/listado-livros.component";

// chámase dende app.routes.ts
export const livrosChildRoutes: Routes = [
  {
    path: '',
    component: ListadoLivrosComponent,
  },
  {
    path: 'livro',
    component: LivroComponent,
    resolve: {
      dadosOutros: dadosOutrosResolver   // <-- O nome da clave ('dadosOutros') debe coincidir co input no compoñente
    },
  }
];
