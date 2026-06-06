import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { DesignationListComponent } from './designation-list/designation-list.component';

const routes: Routes = [
  { path: '', component: DesignationListComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DesignationsRoutingModule { }
