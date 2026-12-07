import { Component, inject, signal } from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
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
 * Valida la longitud máxima de una contraseña en bytes UTF-8.
 *
 * BCrypt admite un máximo de 72 bytes. La cantidad de caracteres
 * de una cadena puede diferir de su tamaño en bytes cuando
 * contiene caracteres Unicode.
 *
 * Esta validación permite detectar contraseñas que exceden
 * el límite antes de enviarlas al servidor.
 *
 * @param control Control del formulario que contiene la contraseña.
 * @returns Objeto de error cuando se supera el límite permitido,
 * o null cuando la longitud es válida.
 */
function passwordByteLength(
  control: AbstractControl
): ValidationErrors | null {

  const length = new TextEncoder().encode(
    String(control.value ?? '')
  ).length;

  return length > 72
    ? { passwordByteLength: true }
    : null;
}

/**
 * Página de registro de nuevos clientes.
 *
 * Gestiona la captura y validación de los datos necesarios
 * para crear una cuenta de usuario.
 *
 * La creación de la cuenta se delega al servicio AuthService.
 * El servidor es responsable de validar definitivamente los datos,
 * proteger la contraseña y asignar el rol correspondiente.
 *
 * Una vez completado el registro, el usuario es redirigido
 * hacia la pantalla de inicio de sesión.
 */
@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {

  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /**
   * Indica si existe una solicitud de registro en curso.
   */
  readonly loading = signal(false);

  /**
   * Contiene el mensaje de error de la última solicitud fallida.
   */
  readonly errorMessage = signal('');

  /**
   * Formulario reactivo de registro.
   *
   * Las restricciones corresponden al contrato de validación
   * establecido por la API REST.
   */
  readonly form = this.formBuilder.nonNullable.group({
    name: [
      '',
      [
        Validators.required,
        Validators.maxLength(150)
      ]
    ],
    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(254)
      ]
    ],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(12),
        passwordByteLength
      ]
    ]
  });

  /**
   * Procesa el registro de una nueva cuenta de cliente.
   *
   * Comprueba la validez del formulario y evita solicitudes
   * simultáneas mediante el estado de carga.
   *
   * Cuando el registro finaliza correctamente, dirige al usuario
   * hacia la pantalla de autenticación.
   *
   * Si la operación falla, presenta el mensaje de error
   * proporcionado por la API o un mensaje predeterminado.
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

    this.auth.register(this.form.getRawValue()).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: () => {
        void this.router.navigateByUrl('/auth/login');
      },
      error: error => {
        this.errorMessage.set(getErrorMessage(error));
      }
    });
  }
}