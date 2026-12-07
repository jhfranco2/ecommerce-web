import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { PagedState, RequestState } from '../../../../shared/utils/paged-state';
import { PageControls } from '../../../../shared/components/page-controls/page-controls';
import { User } from '../../../auth/models/auth';
import { UserService } from '../../services/users-service';

/** Pantalla de user management. */
@Component({selector:'app-user-management',imports:[CommonModule, FormsModule, MatButtonModule, PageControls],templateUrl:'./user-management.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class UserManagement {

  private readonly api=inject(UserService); readonly data=new PagedState<User>(); readonly action=new RequestState(); readonly editing=signal(false); draft:User|null=null;
  constructor(){this.load();}
  load(page=0){this.data.load((p,size)=>this.api.list(p,size),page);}
  edit(id:number){this.action.run(this.api.getById(id),u=>{this.draft={...u};this.editing.set(true);});}
  save(){const u=this.draft;if(!u||!u.name.trim()||!u.email.trim())return;this.action.run(this.api.update(u.userId,{name:u.name.trim(),email:u.email.trim(),roleName:u.roleName,active:u.active}),()=>{this.editing.set(false);this.load(this.data.page());},'Usuario actualizado.');}
  deactivate(u:User){if(confirm(`¿Desactivar la cuenta de ${u.name}?`))this.action.run(this.api.deactivate(u.userId),()=>this.load(this.data.page()),'Usuario desactivado.');}

}
