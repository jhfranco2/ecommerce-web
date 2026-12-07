import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { PagedState } from '../../../../shared/utils/paged-state';
import { PageControls } from '../../../../shared/components/page-controls/page-controls';
import { AuditEvent } from '../../models/audit';
import { AuditService } from '../../services/audit-service';

/** Pantalla de audit. */
@Component({selector:'app-audit',imports:[CommonModule, FormsModule, MatButtonModule, PageControls],templateUrl:'./audit.html',styleUrl:'../../../../shared/styles/commerce-pages.scss'})
export class Audit {

  private readonly api=inject(AuditService); readonly data=new PagedState<AuditEvent>(); readonly selected=signal<AuditEvent|null>(null);
  entityName=''; entityId:number|null=null; userId:number|null=null;
  constructor(){this.load();}
  load(page=0){this.selected.set(null);this.data.load((p,size)=>this.api.list({entityName:this.entityName,entityId:this.entityId??undefined,userId:this.userId??undefined},p,size),page);}
  clear(){this.entityName='';this.entityId=null;this.userId=null;this.load();}

}
