import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Data } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';

import { PagePlaceholder } from './page-placeholder';

/**
 * Verifica la presentación de los datos definidos
 * en la configuración de navegación.
 */
describe('PagePlaceholder', () => {

  let fixture: ComponentFixture<PagePlaceholder>;
  let component: PagePlaceholder;
  let routeData: BehaviorSubject<Data>;

  beforeEach(async () => {

    routeData = new BehaviorSubject<Data>({
      heading: 'Productos',
      description: 'Administración de productos.'
    });

    await TestBed.configureTestingModule({
      imports: [PagePlaceholder],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: routeData.asObservable(),
            snapshot: {
              data: routeData.value
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PagePlaceholder);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe mostrar el título de la ruta', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h1')?.textContent)
      .toContain('Productos');
  });

  it('debe mostrar la descripción de la ruta', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent)
      .toContain('Administración de productos.');
  });

  it('debe informar que la funcionalidad está pendiente', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent)
      .toContain('Funcionalidad pendiente de implementación.');
  });

  it('debe actualizar el contenido cuando cambian los datos de la ruta', () => {

    routeData.next({
      heading: 'Inventario',
      description: 'Consulta de existencias.'
    });

    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h1')?.textContent)
      .toContain('Inventario');

    expect(element.textContent)
      .toContain('Consulta de existencias.');
  });

});