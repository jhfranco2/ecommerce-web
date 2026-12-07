import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionStore } from '../../../auth/services/session-store';

/** Pantalla de profile. */
@Component({selector:'app-profile',imports:[CommonModule],templateUrl:'./profile.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class Profile {

  readonly session=inject(SessionStore);

}
