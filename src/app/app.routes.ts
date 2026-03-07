import { RouterModule, Routes } from '@angular/router';
import { Login } from './login/login';
import { NgModule } from '@angular/core';
import { Layout } from './layout/layout';
import { Employee } from './employee/employee';
import { Service } from './service/service';
import { User } from './service/user/user';
import { Supervisor } from './supervisor/supervisor';
import { Hr } from './hr/hr';
import { Director } from './director/director';
import { Assessment } from './employee/employee-assessment/assessment';
import { EmployeeDashboard } from './employee/employee-dashboard/employee-dashboard';
import { SupervisorDashboard } from './supervisor/supervisor-dashboard/supervisor-dashboard';
import { SupervisorAssessment } from './supervisor/supervisor-assessment/supervisor-assessment';

export const routes: Routes = [
  { path: '', component: Login },

  {
    path: 'dashboard',
    component: Layout,
    children: [
      {
        path: 'employee',
        component: Employee,
        children: [
          { path: '', component: EmployeeDashboard },
          { path: 'employee-assessment', component: Assessment },
        ],
      },

      {
        path: 'supervisor',
        component: Supervisor,
        children: [
          { path: '', component: SupervisorDashboard },
          { path: 'supervisor-assessment', component: SupervisorAssessment },
        ],
      },

      { path: 'hr', component: Hr },

      { path: 'director', component: Director },

      {
        path: 'service',
        children: [
          { path: 'user', component: User },
          //   { path: 'user-group', component: UserGroupComponent },
          { path: '', redirectTo: 'user', pathMatch: 'full' },
        ],
      },
    ],
  },
];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
