import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Componente raíz de la aplicación.
 *
 * Actúa como punto de entrada de la interfaz y proporciona
 * el contenedor donde Angular renderiza los componentes
 * asociados a la ruta activa.
 *
 * La lógica de negocio y los elementos de navegación
 * se encuentran distribuidos en sus respectivas funcionalidades.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}