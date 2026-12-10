import { provideRouter, Routes, withComponentInputBinding, withPreloading } from '@angular/router';
import { EstadisticasComponent } from './pages/home/estadisticas/estadisticas.component';
import { autorizacomAccessoGuard } from './auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { LayoutBaleiroComponent } from './layouts/layout-baleiro/layout-baleiro.component';
import { LayoutPrincipalComponent } from './layouts/layout-principal/layout-principal.component';
import { environments } from '../environments/environment';
import { peticomPendenteRequestGuard } from './peticom-pendente.guard';
import { UsuarioComponent } from './pages/usuario/usuario.component';
import { MeuPreloadStrategy } from './CustomPreloadStrategy';

const rotaPorDefecto = environments.dev || environments.test ? 'estadisticas' : 'login';

export const routes: Routes = [
  { path: '', redirectTo: rotaPorDefecto, pathMatch:'full', title: 'OTL - login' },
  {
    path: 'login',
    component: LayoutBaleiroComponent,
    children: [{ path: '', component: LoginComponent }]
  },
  {
    path: 'alta',
    component: LayoutBaleiroComponent,
    children: [{ path: '', component: UsuarioComponent }]
  },
  // { path: 'login', component: LoginComponent, title: 'OTL - Login' },
  {
    path: '',
    component: LayoutPrincipalComponent,
    children: [
      { path: 'estadisticas',
        component: EstadisticasComponent,
        title: 'OTL - Estadísticas',
        canActivate: [autorizacomAccessoGuard],       // Pode ir o usuario a esta ruta?
        canDeactivate: [peticomPendenteRequestGuard]  // Pode o usuario abandonar esta ruta? (formulario imcompleto, se já se obtiverom todos os dados, etc.)
      },
      /* { path: 'livros', title: 'OTL - livros'
        , loadComponent: () => import('./../app/pages/livros/listado-livros/listado-livros.component')  // Para carregar en diferido um único componhente
          .then(m => m.ListadoLivrosComponent) }, */
      { path: 'graficos', title: 'OTL - Gráficos',
        loadChildren: () => import('./../app/pages/graficos/anos-paginas-idiomas/anos-paginas-idiomas.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'livros', title: 'OTL - livros',
        loadChildren: () => import('./../app/pages/livros/listado-livros/listado-livros.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard],
        data: { precarregaDoComponhente: true } // para que se precarregue co primeira carrega da aplicaçom (nas outras por defecto está false)
      },
      {
        path: 'autores', title: 'OTL - Autores',
        loadChildren: () => import('./../app/pages/autores/listado-autores/listado-autores.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard],
        data: { precarregaDoComponhente: true }   // Todos os que tenham isto a true seram precarregados, no login ou na primeira
                                                  // página que se carregue, o que se precarrega é o chunk (o javaScript)
                                                  // para este caso pregarregase a página do listado, por tipos, e a de Autor
      },
          {
            path: 'autores/porNacionalidade',
            title: 'Por Nacionalidade',
            loadComponent: () => import('./../app/pages/autores/listado-autores/por-tipos/por-tipos.component')
              .then(m => m.PorTiposComponent) // Standalone component
          },
          {
            path: 'autores/porPais',
            title: 'Por País',
            loadComponent: () => import('./../app/pages/autores/listado-autores/por-tipos/por-tipos.component')
              .then(m => m.PorTiposComponent) // Standalone component
          },
      {
        path: 'editoriais', title: 'OTL - Editoriais',
        loadChildren: () => import('./../app/pages/editoriais/listado-editoriais/listado-editoriais.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'generos', title: 'OTL - Géneros',
        loadChildren: () => import('./../app/pages/generos/listado-generos/listado-generos.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'bibliotecas', title: 'OTL - Bibliotecas',
        loadChildren: () => import('./../app/pages/bibliotecas/listado-bibliotecas/listado-bibliotecas.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'colecons', title: 'OTL - Coleçons',
        loadChildren: () => import('./../app/pages/colecons/listado-colecons/listado-colecons.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'estilos-literarios', title: 'OTL - Estilo Literario',
        loadChildren: () => import('./../app/pages/estilos-literarios/listado-estilos-literarios/listado-estilos-literarios.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'usuario', title: 'Usuario',
        component: UsuarioComponent,
        canActivate: [autorizacomAccessoGuard]
      },
    ]
  }
];

export const appRootingProviders = [
  provideRouter(
    routes,
    // engado o seguinte para que os componhentes dos listados de livros e autroes seja precarregados ao finalizar a primeira carrega
    // mesmo se é a do login.
    withPreloading(MeuPreloadStrategy),
    withComponentInputBinding()           // Activa a vinculaçom para poder obter os dados dos resolvers
  )
];
