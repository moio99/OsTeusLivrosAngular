import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Genero, GeneroForm } from '@interfaces';
import { GenerosService, LivrosService} from '@servizosApi';
import { BaseElementoComponent } from '@componhentesComuns';
import { TranslocoPipe } from '@jsverse/transloco';
import { HtmlCompartilhadoRFComponent } from '../../../core/components/base/elemento/html-compartilhado-reactive-forms.component';
import { O_MEU_SERVIZO_TOKEN } from '../../../core/components/base/elemento/base-gardar.component';

@Component({
  selector: 'omla-genero',
  standalone: true,
  imports: [ CommonModule, FormsModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule, TranslocoPipe,
    HtmlCompartilhadoRFComponent /* , MatDatepickerModule, MatNativeDateModule */],
  templateUrl: './genero.component.html',
  styleUrls: ['./genero.component.scss'],
  providers: [ {provide: O_MEU_SERVIZO_TOKEN, useClass: GenerosService} ]
})
export class GeneroComponent extends BaseElementoComponent<Genero, GenerosService> {

  override dadosDoElemento: Genero | undefined = {
    id: 0,
    nome: '',
    comentario: ''
  };

  private fb = inject(FormBuilder);
  generoForm = this.fb.group<GeneroForm>({
      nome: new FormControl({ value: '', disabled: this.disabledFormulario}, [Validators.required, Validators.maxLength(150)]),
      comentario: new FormControl({ value: '', disabled: this.disabledFormulario}, Validators.maxLength(50000))
    });

  private livrosService = inject(LivrosService);

  protected get formuario(): FormGroup<GeneroForm> {
    return this.generoForm;
  }

  protected serviceGetLivros(id: string) {
    return this.livrosService.getListadoLivrosPorGenero(id);
  }

  protected updateFormValues(genero: Genero) {
    this.generoForm.patchValue({
      nome: genero.nome,
      comentario: genero.comentario
    });
  }

  protected createElementoForm(): Genero {
    const genero: Genero = {
      tipo: 'propriedade para saber que o tipo é Género',
      id: Number(this.dadosDoElemento?.id),
      nome: String(this.generoForm.controls.nome.value),
      comentario: (this.generoForm.controls.comentario.value == null) ? null : String(this.generoForm.controls.comentario.value).trim()
    };
    return genero;
  }

  protected getLivrosErrorMessage(): string {
    return 'common.books';
  }

  protected getNomeElemento(): string {
    return this.generoForm.controls.nome.value ?? '';
  }

  protected isFormValid(): boolean {
    return Object.values(this.formuario.controls).every(control => control.status === 'VALID');
  }
}
