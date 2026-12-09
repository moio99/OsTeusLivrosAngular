import { inject } from "@angular/core";
import { ResolveFn } from "@angular/router";
import { Outros } from "@interfaces";
import { OutrosService } from "@servizosApi";
import { DadosOutrosService } from "@servizosFlow";
import { of, tap } from "rxjs";

export const dadosOutrosResolver: ResolveFn<Outros> = () => {
  const outrosService = inject(OutrosService);
  const dadosOutrosService = inject(DadosOutrosService);

  const dadosOutrosCache = dadosOutrosService.getDadosOutrosCache();
  const observavel1 = dadosOutrosCache
    ? of(dadosOutrosCache)
    : outrosService.getTodo().pipe(
        tap((res) => dadosOutrosService.setDadosOutrosCache(res))
      );

  // Angular esperará a que esta chamada HTTP remate antes de abrir a páxina
  return observavel1;
};
