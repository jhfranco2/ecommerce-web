import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';

/**
 * Página provisional para rutas cuya funcionalidad aún no se ha integrado.
 * Lee el título y la descripción definidos en la configuración de navegación.
 * No consume servicios HTTP ni representa resultados reales del negocio.
 */
@Component({
  selector: 'app-page-placeholder',
  imports: [MatCardModule],
  templateUrl: './page-placeholder.html',
  styleUrl: './page-placeholder.scss'
})
export class PagePlaceholder {
  private readonly route = inject(ActivatedRoute);
  readonly page = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
}
