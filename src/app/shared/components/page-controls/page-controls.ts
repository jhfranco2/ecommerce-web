import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

/** Controles de paginación para consultas del servidor. */
@Component({selector:'app-page-controls', imports:[MatButtonModule], template: `
  <div class="pager">
    <button mat-stroked-button type="button" [disabled]="loading() || page() === 0" (click)="pageChange.emit(page()-1)">Anterior</button>
    <span>Página {{page()+1}} · {{total()}} registros</span>
    <button mat-stroked-button type="button" [disabled]="loading() || (page()+1)*size() >= total()" (click)="pageChange.emit(page()+1)">Siguiente</button>
  </div>`, styles:[`.pager{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:flex-end;margin:16px 0}`]})
export class PageControls {
  readonly page = input.required<number>();
  readonly size = input.required<number>();
  readonly total = input.required<number>();
  readonly loading = input(false);
  readonly pageChange = output<number>();
}
