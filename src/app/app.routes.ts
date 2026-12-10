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
  { path: '', redirectTo: rotaPorDefecto, pathMatch:'full', },
  {
    path: 'login',
    // title: () => inject(TranslocoService).selectTranslate('common.author'),
    title: 'common.nothing',
    component: LayoutBaleiroComponent,
    children: [{ path: '', component: LoginComponent }]
  },
  {
    path: 'alta',
    title: 'common.nothing',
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
        title: 'nav.statistics',
        canActivate: [autorizacomAccessoGuard],       // Pode ir o usuario a esta ruta?
        canDeactivate: [peticomPendenteRequestGuard]  // Pode o usuario abandonar esta ruta? (formulario imcompleto, se já se obtiverom todos os dados, etc.)
      },
      /* { path: 'livros', title: 'OTL - livros'
        , loadComponent: () => import('./../app/pages/livros/listado-livros/listado-livros.component')  // Para carregar en diferido um único componhente
          .then(m => m.ListadoLivrosComponent) }, */
      { path: 'graficos',
        title: 'common.nothing',
        loadChildren: () => import('./../app/pages/graficos/anos-paginas-idiomas/anos-paginas-idiomas.component')
          .then(m => m.childRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'livros',
        title: 'nav.books',
        loadChildren: () => import('./pages/livros/livros.routes').then(m => m.livrosChildRoutes),
        canActivate: [autorizacomAccessoGuard],
        data: { precarregaDoComponhente: true } // para que se precarregue co primeira carrega da aplicaçom (nas outras por defecto está false)
      },
      {
        path: 'autores',
        title: 'nav.authors',
        loadChildren: () => import('./../app/pages/autores/autores.routes').then(m => m.autoresChildRoutes),
        canActivate: [autorizacomAccessoGuard],
        data: { precarregaDoComponhente: true }   // Todos os que tenham isto a true seram precarregados, no login ou na primeira
                                                  // página que se carregue, o que se precarrega é o chunk (o javaScript)
                                                  // para este caso pregarregase a página do listado, por tipos, e a de Autor
      },
      {
        path: 'editoriais',
        title: 'nav.publishers',
        loadChildren: () => import('./../app/pages/editoriais/editoriais.routes').then(m => m.editoriaisChildRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'generos',
        title: 'nav.genres',
        loadChildren: () => import('./../app/pages/generos/generos.routes').then(m => m.generosChildRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'bibliotecas',
        title: 'nav.libraries',
        loadChildren: () => import('./../app/pages/bibliotecas/bibliotecas.routes').then(m => m.bibliotecasChildRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'colecons',
        title: 'nav.collections',
        loadChildren: () => import('./../app/pages/colecons/colecons.routes').then(m => m.conleconsChildRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'estilos-literarios',
        title: 'nav.literaryStyles',
        loadChildren: () => import('./../app/pages/estilos-literarios/estilos-literarios.routes').then(m => m.estilosLiterariosChildRoutes),
        canActivate: [autorizacomAccessoGuard]
      },
      {
        path: 'usuario',
        title: 'nav.user',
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
