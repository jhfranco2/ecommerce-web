import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

/** Pantalla de dashboard. */
@Component({selector:'app-dashboard',imports:[RouterLink, MatButtonModule],templateUrl:'./dashboard.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class Dashboard {

}
