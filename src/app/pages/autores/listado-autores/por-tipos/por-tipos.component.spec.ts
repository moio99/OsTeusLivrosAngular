import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { PorTiposComponent } from './por-tipos.component';
import { AutoresService } from '../../../../core/services/api/autores.service';
import { LayoutService } from '@servizosFlow';
import { TranslocoService } from '@jsverse/transloco';
import { ListadosAutoresTipos } from '@enumerados';
import { of } from 'rxjs';

describe('PorTiposComponent', () => {
  let fixture: ComponentFixture<PorTiposComponent>;

  async function createComponent(path: string) {
    const autoresServiceMock = {
      getListadoAutoresPorNacons: jest.fn().mockReturnValue(of({ data: [] })),
      getListadoAutoresPorPaises: jest.fn().mockReturnValue(of({ data: [] })),
      setListadoAutoresPorNacons: jest.fn(),
      setListadoAutoresPorPaises: jest.fn()
    };

    await TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { routeConfig: { path } } } },
        { provide: AutoresService, useValue: autoresServiceMock },
        { provide: LayoutService, useValue: { amosarInfo: jest.fn() } },
        { provide: TranslocoService, useValue: { translate: jest.fn().mockReturnValue('') } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PorTiposComponent);
    return fixture.componentInstance;
  }

  afterEach(() => TestBed.resetTestingModule());

  it('selects nationality for the porNacionalidade route', async () => {
    const component = await createComponent('porNacionalidade');

    expect(component.tipo()).toBe(ListadosAutoresTipos.porNacionalidade);
  });

  it('selects country for the porPais route', async () => {
    const component = await createComponent('porPais');

    expect(component.tipo()).toBe(ListadosAutoresTipos.porPais);
  });
});
