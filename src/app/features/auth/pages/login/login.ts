import { Component, inject, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { AuthService } from '../../services/auth-service';
import { getErrorMessage } from '../../../../shared/utils/error-message';

/**
 * Página de inicio de sesión de la aplicación.
 *
 * Gestiona la captura y validación de las credenciales del usuario,
 * delegando el proceso de autenticación al servicio AuthService.
 *
 * Una vez completada la autenticación, redirige al usuario hacia
 * la funcionalidad correspondiente a su rol.
 *
 * Utiliza formularios reactivos para gestionar las validaciones
 * y Signals para representar el estado de la interfaz.
 */
@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /**
   * Indica si existe una solicitud de autenticación en curso.
   */
  readonly loading = signal(false);

  /**
   * Contiene el mensaje de error de la última operación fallida.
   */
  readonly errorMessage = signal('');

  /**
   * Formulario reactivo de credenciales.
   *
   * Los controles son no anulables y requieren un correo
   * electrónico válido y una contraseña.
   */
  readonly form = this.formBuilder.nonNullable.group({
    email: [
      '',
      [Validators.required, Validators.email]
    ],
    password: [
      '',
      Validators.required
    ]
  });

  /**
   * Procesa el envío del formulario de autenticación.
   *
   * Valida los datos ingresados y evita solicitudes simultáneas.
   * Si la autenticación es exitosa, dirige al usuario hacia
   * el panel administrativo o el catálogo de productos.
   *
   * En caso de error, presenta el mensaje correspondiente.
   * El estado de carga se restablece al finalizar la solicitud,
   * independientemente de su resultado.
   */
  submit(): void {

    if (this.loading()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.auth.login(this.form.getRawValue()).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: user => {

        const destination =
          user.roleName === 'ADMIN'
            ? '/admin'
            : '/catalog';

        void this.router.navigateByUrl(destination);
      },
      error: error => {
        this.errorMessage.set(getErrorMessage(error));
      }
    });
  }
}