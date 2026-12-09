import { Component, computed, inject, OnInit, signal, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, Routes } from '@angular/router';
import { first, map, tap } from 'rxjs/operators';
import { GenerosService, LivrosService, OutrosService } from '@servizosApi';
import { LayoutService, DadosPaginasService, CoresIdiomasService, DadosPagina } from '@servizosFlow';
import { CommonModule } from '@angular/common';
import { MatTooltipModule} from '@angular/material/tooltip';
import { ListadoLivros, ParametrosLivroListado } from '@interfaces';
import { ChartComponent, NgApexchartsModule } from "ng-apexcharts";
import { FormsModule } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { OrdeColunaComponent } from '@componhentesComuns';
import { ListadosLivrosTipos, EstadisticasTipo, InformacomPeTipo } from '@enumerados';
import { BaseListadoDadosApi } from '@models';
import { environment, environments } from '../../../../environments/environment';
import { TartaChartOptions } from '../../../core/types/chart.options';
import { Ordeacom } from '../../../shared/classes/ordeacom';
import { LivroComponent } from '../livro/livro.component';
import { dadosOutrosResolver } from '../../../core/resolvers/dados-outros.resolver';

@Component({
  selector: 'omla-listado-livros',
  standalone: true,
  imports: [ CommonModule, OrdeColunaComponent, NgApexchartsModule, MatTooltipModule, FormsModule, TranslocoPipe ],
  templateUrl: './listado-livros.component.html',
  styleUrls: ['./listado-livros.component.scss']
})
export class ListadoLivrosComponent implements OnInit {
  @ViewChild("chart") chart!: ChartComponent;
  public chartOptions: Partial<TartaChartOptions>;

  soVisualizar = environment.whereIAm === environments.pre || environment.whereIAm === environments.pro;
  titulo = signal<string>('');
  tituloFiltro = signal<string>('');
  autorFiltro = signal<string>('');
  ordeTituloAlfabetico = 'common.sortTitleAlphabetical';
  ordeAutorAlfabetico = 'common.sortAuthorAlphabetical';
  ordePaginas = 'common.sortPageCount';
  ordeRelecturas = 'common.sortRereadCount';
  tituloUltimaLectura = 'common.sortLastReading';
  tipoOrdeacom = signal<string>(this.tituloUltimaLectura);
  inverso = signal<boolean>(true);
  listadoDados = signal<ListadoLivros[]>([]);
  tipo = ListadosLivrosTipos.alfabetico;
  tipos = ListadosLivrosTipos;
  parametros: ParametrosLivroListado = { tipo: EstadisticasTipo.Ano, id: '0' };

  listadoFiltrado = computed(() => {
    const textoTitulo = this.tituloFiltro().toLowerCase().trim();
    const textoAutor = this.autorFiltro().toLowerCase().trim();

    if (!textoTitulo && !textoAutor) {
      return this.listadoDados();
    }

    return this.listadoDados().filter(elemento => {
      const cumpreTitulo = !textoTitulo ||
        elemento.titulo?.toLowerCase().includes(textoTitulo);

      const cumpreAutor = !textoAutor ||
        (elemento.autores && elemento.autores.some(autor =>
          autor.nome?.toLowerCase().includes(textoAutor)
        ));
      return cumpreTitulo && cumpreAutor;
    });
  });

  private coresIdiomasService = inject(CoresIdiomasService);
  private translocoService = inject(TranslocoService);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private layoutService: LayoutService,
    private livrosService: LivrosService,
    private generosService: GenerosService,
    private outrosService: OutrosService,
    private dadosPaginasService: DadosPaginasService) {
      this.chartOptions = {
        series: [],
        colors: [],
        chart: {
          width: 380,
          type: "pie"
        },
        labels: [],
        responsive: [
          {
            breakpoint: 480,
            options: {
              chart: {
                width: 200
              },
              legend: {
                position: "bottom"
              }
            }
          }
        ]
      };
    }

  ngOnInit(): void {
    this.route.queryParams
      .subscribe(params => {
        this.parametros = <ParametrosLivroListado>params;
        this.obterDadosDoListado();
      }
    );
  }

  private obterDadosDoListado(): void {
    if (this.parametros.tipo) {
      switch (+this.parametros.tipo) {    // Póde-se chegar para amosar o listado de livros por Ano, por Idioma etc
        case EstadisticasTipo.Idioma:
          this.titulo.set(this.translocoService.translate('booksList.byLanguage'));
          this.livrosService
            .getListadoLivrosPorIdioma(this.parametros.id)
            .pipe(first())
            .subscribe({
              next: (v) => {
                if (v) this.listadoDados.set(this.dadosObtidos(v, false));
              },
              error: (e) => { console.error(e),
                this.layoutService.amosarInfo({
                  tipo: InformacomPeTipo.Erro,
                  mensagem: this.translocoService.translate('booksList.loadByLanguageError', {
                    language: this.parametros.id
                  })
                }); },
              //complete: () => console.info('completado listado de livros por Idioma')
          });
          this.outrosService.getIdiomaNome(this.parametros.id)
            .pipe(first())
            .subscribe({
              next: (v) => this.titulo.update((textoOriginal) => `${textoOriginal} ${v}`),
              error: (e) => { console.error(e) },
            //complete: () => console.info('completado listado de livros por Idioma')
            });
          break;
        case EstadisticasTipo.Ano:
          this.titulo.set(this.translocoService.translate('booksList.byYear', {
            year: this.parametros.id
          }));
          this.livrosService
            .getListadoLivrosPorAno(this.parametros.id)
            .pipe(first())
            .subscribe({
              next: (v) => {
                if (v) this.listadoDados.set(this.dadosObtidos(v, false, true));
              },
              error: (e) => { console.error(e),
                this.layoutService.amosarInfo({
                  tipo: InformacomPeTipo.Erro,
                  mensagem: this.translocoService.translate('booksList.loadByYearError', {
                    year: this.parametros.id
                  })
                }); },
            //complete: () => console.info('completado listado de livros por Ano')
          });
          break;
        case EstadisticasTipo.Genero:
          this.titulo.set(this.translocoService.translate('booksList.byGenre'));
          this.livrosService.getListadoLivrosPorGenero(this.parametros.id)
            .pipe(first())
            .subscribe({
              next: (v) => {
                if (v) this.listadoDados.set(this.dadosObtidos(v, false, true));
              },
              error: (e) => { console.error(e),
                this.layoutService.amosarInfo({
                  tipo: InformacomPeTipo.Erro,
                  mensagem: this.translocoService.translate('booksList.loadByGenreError', {
                    genre: this.parametros.id
                  })
                }); },
              //complete: () => console.info('completado listado de livros por Genero')
          });
          this.generosService.getPorNome(this.parametros.id)
            .pipe(
              first(),
              map(res => res.data[0])
            )
            .subscribe({
              next: (v) => {
                if (v) this.titulo.update(textoActual => `${textoActual} ${v.nome}`);
              },
              error: (e) => console.error(e)
              //complete: () => console.info('completado listado de livros por Genero')
            });
          break;
        default:
          this.listadoPorDefectoAlfabetico();
          break;
      }
    }
    else {
      this.listadoPorDefectoAlfabetico();
    }
  }

  listadoPorDefectoAlfabetico() {
    this.titulo.set(this.translocoService.translate('common.list'));
    this.livrosService
      .getListadoLivros()
      .pipe(
        first(),
        tap((v) => {
          // console.log(v)
        }),
        /* map((v) => {
          const dados = <BaseDadosApi<ListadoLivros>>v;
          return dados.data;
        }) */
      )
      .subscribe({
        next: (v) => this.listadoDados.set(this.dadosObtidos(v, false)),
        error: (e) => { console.error(e),
          this.layoutService.amosarInfo({
            tipo: InformacomPeTipo.Erro,
            mensagem: this.translocoService.translate('booksList.loadError')
          }); },
      //complete: () => console.info('completado listado de livros')
    });
  }

  private dadosObtidos(data: BaseListadoDadosApi<ListadoLivros>, listadoCompleto: boolean, amosarGrafico?: boolean): ListadoLivros[] {
    let resultados: ListadoLivros[];
    const dados = <BaseListadoDadosApi<ListadoLivros>>data;
    if (dados != null) {
      this.layoutService.amosarInfo({
        tipo: InformacomPeTipo.Info,
        mensagem: this.translocoService.translate('common.recordsLoaded', {
          count: dados.data.length
        })
      });
      if (listadoCompleto) {
        this.livrosService.setListadoLivros(dados);   // Se é o listado completo vou guardar os dados na cache
      }
      resultados = dados.data.sort((a, b) => new Ordeacom().ordear(a.dataFimLeitura, b.dataFimLeitura, this.inverso(), false));
      if (amosarGrafico) {
        this.separarDadosGrafico(resultados);
      }
    } else {
      resultados = [];
      this.layoutService.amosarInfo({
        tipo: InformacomPeTipo.Aviso,
        mensagem: this.translocoService.translate('booksList.noDataReceived')
      });
      console.debug('Nom se obtiverom dados');
    }
    return resultados
  }


  private separarDadosGrafico(dados: ListadoLivros[]) {
    let paginasPorIdioma: { [key: number]: number } = {};   // Dados agrupados por idioma
    let totalIdiomasIds: number[] = [];
    let labelsIdiomas: string[] = [];                       // Etiquetas para amosar no gráfico eijo das x

    dados.forEach(dado => {
      if (!paginasPorIdioma[dado.idioma]) {   // Se nom existe a matriz a vou criar
        paginasPorIdioma[dado.idioma] = 0;
      }
      paginasPorIdioma[dado.idioma] += dado.paginasLidas

      if (dado.idioma && !totalIdiomasIds.includes(dado.idioma)) {
        totalIdiomasIds.push(dado.idioma);
        labelsIdiomas.push(dado.nomeIdioma);
      }
    });

    let totalPaginasPorIdioma: number[] = [];
    let cores: string[] = [];                               // cores para amosar
    totalIdiomasIds.forEach(idioma => {
      totalPaginasPorIdioma.push(paginasPorIdioma[idioma]);
      this.coresIdiomasService.obterOuXerarCor(idioma);
      cores.push(this.coresIdiomasService.getCoreIdioma(idioma));
    });

    this.chartOptions.series = totalPaginasPorIdioma;
    this.chartOptions.labels = labelsIdiomas;
    this.chartOptions.colors = cores;
  }

  setOrdeTituloAlfabetico() {
    this.inverso.update((v) => this.tipoOrdeacom() === this.ordeTituloAlfabetico ? !v : false);
    this.tipoOrdeacom.set(this.ordeTituloAlfabetico);

    this.listadoDados.update(dados =>
      [...dados].sort((a, b) => new Ordeacom().ordear(
        a.titulo.replace(/[¿?¡!]/g,''), b.titulo.replace(/[¿?¡!]/g,''), this.inverso()))
    );
  }

  setOrdeAutorAlfabetico() {
    this.inverso.update((v) => this.tipoOrdeacom() === this.ordeAutorAlfabetico ? !v : false);
    this.tipoOrdeacom.set(this.ordeAutorAlfabetico);

    this.listadoDados.update(dados =>
      [...dados].sort((a, b) => new Ordeacom().ordear(a.nomeAutor, b.nomeAutor, this.inverso()))
    );
  }

  setOrdePaginas() {
    this.inverso.update((v) => this.tipoOrdeacom() === this.ordePaginas ? !v : false);
    this.tipoOrdeacom.set(this.ordePaginas);

    this.listadoDados.update(dados =>
      [...dados].sort((a, b) => new Ordeacom().ordear(a.paginasLidas, b.paginasLidas, this.inverso(), false))
    );
  }

  setOrdeRelecturas() {
    this.inverso.update((v) => this.tipoOrdeacom() === this.ordeRelecturas ? !v : false);
    this.tipoOrdeacom.set(this.ordeRelecturas);

    this.listadoDados.update(dados =>
      [...dados].sort((a, b) => new Ordeacom().ordear(a.quantidadeRelecturas, b.quantidadeRelecturas, this.inverso(), false))
    );
  }

  setOrdeUltmaLectura() {
    this.inverso.update((v) => this.tipoOrdeacom() === this.tituloUltimaLectura ? !v : false);
    this.tipoOrdeacom.set(this.tituloUltimaLectura);

    this.listadoDados.update(dados =>
      [...dados].sort((a, b) => new Ordeacom().ordear(a.dataFimLeitura, b.dataFimLeitura, this.inverso(), false))
    );
  }

  onIrPagina(rota: string, id: string, idRelectura: string = '0'): void{
    this.layoutService.amosarInfo(undefined);
    if (rota === 'livros/livro') {
      const dadosPagina: DadosPagina = {id: id, nomePagina: 'livro', elemento: undefined};
      this.dadosPaginasService.setDadosPagina(dadosPagina);
      this.router.navigateByUrl(`${rota}?id=${id}&idRelectura=${idRelectura}`);
    } else {
      this.router.navigate(['/autores/autor'], { state: { id: id, outraCousa: 'algo mais de probas' } });
    }
  }

  onBorrarElemento(id: string, nome: string, livrosSerie: number, relecturas: number) {
    if (livrosSerie == undefined || livrosSerie == 0) {
      if (relecturas == undefined || relecturas == 0) {
        if (confirm(this.translocoService.translate('booksList.confirmDelete', { name: nome }))) {
          this.livrosService
            .borrarLivro(id)
            .pipe(first())
            .subscribe({
              next: (v) => console.debug(v),
              error: (e) => { console.error(e),
                this.layoutService.amosarInfo({
                  tipo: InformacomPeTipo.Erro,
                  mensagem: this.translocoService.translate('booksList.deleteError')
                }); },
              complete: () => { // console.debug('Borrado feito'); this.obterDadosDoListado();
                this.layoutService.amosarInfo({
                  tipo: InformacomPeTipo.Sucesso,
                  mensagem: this.translocoService.translate('booksList.deleted')
                });
                this.obterDadosDoListado();
              }
          });
        }
      }
      else {
        const aviso = this.translocoService.translate('booksList.deleteBlockedRereads', {
          name: nome,
          count: relecturas
        });
        this.layoutService.amosarInfo({tipo: InformacomPeTipo.Aviso, mensagem: aviso});
        alert(aviso);
      }
    }
    else {
      const aviso = this.translocoService.translate('booksList.deleteBlockedSeries', {
        name: nome,
        count: livrosSerie
      });
      this.layoutService.amosarInfo({tipo: InformacomPeTipo.Aviso, mensagem: aviso});
      alert(aviso);
    }
  }
}

// chámase dende app.routes.ts
export const childRoutes: Routes = [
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
