import { Component, inject } from '@angular/core';
import { AuthService, LayoutService } from '@servizosFlow';
import { RouterModule } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'omla-menu',
  standalone: true,
  imports: [RouterModule, TranslocoPipe],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss']
})
export class MenuComponent {

  private layoutService = inject(LayoutService);
  private authService = inject(AuthService);

  LINKS = [
    { routerLink: 'estadisticas', texto: 'nav.statistics'},
    { routerLink: 'livros', texto: 'nav.books'},
    { routerLink: 'autores', texto: 'nav.authors'},
    { routerLink: 'editoriais', texto: 'nav.publishers'},
    { routerLink: 'generos', texto: 'nav.genres'},
    { routerLink: 'bibliotecas', texto: 'nav.libraries'},
    { routerLink: 'colecons', texto: 'nav.collections'},
    { routerLink: 'estilos-literarios', texto: 'nav.literaryStyles'},
  ];

  onFecharMenu(): void {
    this.layoutService.fecharMenu();
  }

  onSair(): void {
    this.authService.logout();
    this.layoutService.fecharMenu();
  }
}
