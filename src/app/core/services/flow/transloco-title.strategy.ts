import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TranslocoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly transloco = inject(TranslocoService);
  private subscription?: Subscription;

  override updateTitle(routerState: RouterStateSnapshot): void {
    const titleKey = this.buildTitle(routerState);
    this.subscription?.unsubscribe();

    if (titleKey) {
      if (titleKey === 'common.nothing') {    // Esta traduçom nom existe a uso para deixar só 'OTL'
        this.title.setTitle('OTL');
      }
      else {
        // Escoita cambios de idioma en tempo real
        this.subscription = this.transloco
          .selectTranslate(titleKey)
          .subscribe((translatedTitle) => {
            this.title.setTitle(`OTL - ${translatedTitle}`);
          });
      }
    }
  }
}
