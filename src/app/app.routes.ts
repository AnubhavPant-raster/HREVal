import { RouterModule, Routes } from '@angular/router';
import { Login } from './login/login';
import { NgModule } from '@angular/core';
import { Layout } from './layout/layout';
import { Employee } from './employee/employee';

import { Supervisor } from './supervisor/supervisor';
import { Hr } from './hr/hr';

import { Director } from './director/director';
import { EmployeeDashboard } from './employee/employee-dashboard/employee-dashboard';
import { HrDashboard } from './hr/hr-dashboard/hr-dashboard';
import { HrEmployee } from './hr/hr-employee/hr-employee';
import { AddEmployee } from './hr/hr-employee/add-employee/add-employee';
import { EmployeeProfile } from './hr/hr-employee/employee-profile/employee-profile';
import { Notifications } from './hr/notifications/notifications';
import { Announcement } from './hr/notifications/announcement/announcement';
import { OrganisationManagement } from './hr/organisation-management/organisation-management';
import { Department } from './hr/organisation-management/department/department';
import { Designation } from './hr/organisation-management/designation/designation';
import { SupervisorMapping } from './hr/organisation-management/supervisor-mapping/supervisor-mapping';
import { OrganisationHierarchy } from './hr/organisation-management/organisation-hierarchy/organisation-hierarchy';
import { PerformanceManagement } from './hr/performance-management/performance-management';
import { ReviewAndEvaluation } from './hr/review-and-evaluation/review-and-evaluation';
import { QuarterlyReview } from './hr/review-and-evaluation/quarterly-review/quarterly-review';
import { SupervisorReview } from './hr/review-and-evaluation/supervisor-review/supervisor-review';
import { FinalEvaluation } from './hr/review-and-evaluation/final-evaluation/final-evaluation';
import { AuditLogs } from './hr/audit-logs/audit-logs';
import { UserActivityLogs } from './hr/audit-logs/user-activity-logs/user-activity-logs';
import { Configuration } from './hr/configuration/configuration';
import { AssessmentCycle } from './hr/configuration/assessment-cycle/assessment-cycle';
import { RatingScales } from './hr/configuration/rating-scales/rating-scales';
import { RolePermissions } from './hr/configuration/role-permissions/role-permissions';
import { SystemSettings } from './hr/configuration/system-settings/system-settings';
import { MagicLoginComponent } from './magic-login/magic-login';
import { AddKra } from './employee/add-kra/add-kra';
import { AddKpi } from './employee/add-kpi/add-kpi';
import { CreateCycle } from './hr/configuration/assessment-cycle/create-cycle/create-cycle';
import { AssessmentCycleOverview } from './hr/configuration/assessment-cycle/assessment-cycle-overview/assessment-cycle-overview';
import { GroupCycles } from './hr/configuration/assessment-cycle/group-cycles/group-cycles';
import { DeltaThreshold } from './hr/configuration/delta-threshold/delta-threshold';
import { SupervisorDashboard } from './supervisor/supervisor-dashboard/supervisor-dashboard';
import { Assessment } from './employee/employee-assessment/assessment';
import { SupervisorAssessment } from './supervisor/supervisor-assessment/supervisor-assessment';
import { ReviewProgress } from './hr/review-progress/review-progress';
import { UserGroup } from './hr/configuration/role-permissions/user-group/user-group';
import { Permissions } from './hr/configuration/role-permissions/permissions/permissions';
import { Mapping } from './hr/configuration/role-permissions/mapping/mapping';
import { Service } from './service/service';
import { ServiceDashboard } from './service/service-dashboard/service-dashboard';
import { Overview } from './director/overview/overview';
import { YearlyEval } from './director/yearly-eval/yearly-eval';
import { QuarterlyEval } from './director/quarterly-eval/quarterly-eval';
import { SupervisorOverview } from './supervisor/supervisor-overview/supervisor-overview';
import { Template } from './hr/configuration/template/template';
import { TemplateKra } from './hr/configuration/template/template-kra/template-kra';
import { TemplateKpi } from './hr/configuration/template/template-kpi/template-kpi';
import { Approve } from './hr/configuration/template/approve/approve';
import { NotificationLogs } from './hr/audit-logs/notification-logs/notification-logs';
import { Mandatory } from './hr/configuration/mandatory/mandatory';
import { MandatoryKpi } from './hr/configuration/mandatory/mandatory-kpi/mandatory-kpi';
import { MandatoryKra } from './hr/configuration/mandatory/mandatory-kra/mandatory-kra';
import { ApproveKra } from './hr/configuration/template/approve/approve-kra/approve-kra';
import { ApproveKpi } from './hr/configuration/template/approve/approve-kpi/approve-kpi';
import { ForgetPassword } from './forget-password/forget-password';
import { MagicReset } from './magic-reset/magic-reset';
import { EscalationRule } from './hr/configuration/escalation-rule/escalation-rule';
import { MagicLoginError } from './magic-login-error/magic-login-error';
import { MagicResetError } from './magic-reset-error/magic-reset-error';
import { Reports } from './hr/reports/reports';
import { KraKpi } from './hr/reports/kra-kpi/kra-kpi';
import { Evaluation } from './hr/reports/evaluation/evaluation';
import { QuarterlyYearlyReview } from './hr/reports/quarterly-yearly-review/quarterly-yearly-review';
import { EmailTemplate } from './hr/configuration/email-template/email-template';
import { CycleConfig } from './hr/configuration/assessment-cycle/cycle-config/cycle-config';

import { SupervisorReviewList } from './supervisor/supervisor-review-list/supervisor-review-list';
import { PayGrade } from './hr/configuration/pay-grade/pay-grade';
import { EmployeeCompensation } from './hr/hr-employee/employee-compensation/employee-compensation';
import { ReopenEvaluation } from './director/reopen-evaluation/reopen-evaluation';
import { ReopenRequest } from './director/reopen-request/reopen-request';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'magic-login', component: MagicLoginComponent },
  { path: 'magic-login-error', component: MagicLoginError },
  { path: 'magic-reset-error', component: MagicResetError },
  { path: 'forgot-password', component: ForgetPassword },
  { path: 'magic-reset', component: MagicReset },

  {
    path: 'dashboard',
    component: Layout,
    children: [
      {
        path: 'employee',
        component: Employee,
        children: [
          { path: '', component: EmployeeDashboard },
          { path: 'self-evaluation', component: Assessment },
          { path: 'add-kra', component: AddKra },
          { path: 'add-kpi', component: AddKpi },
          // { path: 'employee-assessment', component: Assessment },
        ],
      },
      {
        path: 'supervisor',
        component: Supervisor,
        children: [
          { path: '', redirectTo: 'review-list', pathMatch: 'full' },
          { path: 'review/:employeeId', component: SupervisorDashboard },
          { path: 'review-list', component: SupervisorReviewList },
          // {path:'supervisor-overview',component:SupervisorOverview},
          { path: 'supervisor-evaluation', component: SupervisorAssessment },
          { path: 'reopen-request', component: ReopenRequest },
        ],
      },
      {
        path: 'hr',
        component: Hr,
        children: [
          { path: '', redirectTo: 'overview', pathMatch: 'full' },
          { path: 'overview', component: HrDashboard },
          { path: 'review-progress', component: ReviewProgress },
          {
            path: 'employee',
            component: HrEmployee,
            children: [
              { path: 'employee-profile', component: EmployeeProfile },
              { path: 'add-employee', component: AddEmployee },
              {
                path: 'employee-compensation',
                component: EmployeeCompensation,
              },
            ],
          },
          {
            path: 'organisation-management',
            component: OrganisationManagement,
            children: [
              { path: 'department', component: Department },
              { path: 'designation', component: Designation },
              { path: 'supervisor-mapping', component: SupervisorMapping },
              {
                path: 'organisation-hierarchy',
                component: OrganisationHierarchy,
              },
            ],
          },
          {
            path: 'performance-management',
            component: PerformanceManagement,
          },
          {
            path: 'review-and-evaluation',
            component: ReviewAndEvaluation,
            children: [
              { path: 'quarterly-review', component: QuarterlyReview },
              { path: 'final-evaluation', component: FinalEvaluation },
              {path:'reopen-request',component:ReopenRequest}
            ],
          },
          {
            path: 'reports',
            component: Reports,
            children: [
              { path: 'kra-kpi', component: KraKpi },
              { path: 'evaluation', component: Evaluation },
              {
                path: 'quarterly-yearly-review',
                component: QuarterlyYearlyReview,
              },
            ],
          },
          {
            path: 'notifications',
            component: Notifications,
            children: [{ path: 'announcement', component: Announcement }],
          },
          {
            path: 'audit-logs',
            component: AuditLogs,
            children: [
              { path: 'notification-logs', component: NotificationLogs },
              { path: 'user-activity-logs', component: UserActivityLogs },
            ],
          },
          {
            path: 'configuration',
            component: Configuration,
            children: [
              {
                path: 'assessment-cycle',
                component: AssessmentCycle,
                children: [
                  {
                    path: '',
                    redirectTo: 'assessment-cycle-overview',
                    pathMatch: 'full',
                  },
                  { path: 'create-cycle', component: CreateCycle },
                  { path: 'cycle-config', component: CycleConfig },
                  {
                    path: 'assessment-cycle-overview',
                    component: AssessmentCycleOverview,
                  },
                  { path: 'group-cycles', component: GroupCycles },
                ],
              },
              {
                path: 'template',
                component: Template,
                children: [
                  {
                    path: '',
                    redirectTo: 'approve',
                    pathMatch: 'full',
                  },
                  {
                    path: 'template-kra',
                    component: TemplateKra,
                  },
                  {
                    path: 'template-kpi',
                    component: TemplateKpi,
                  },
                  {
                    path: 'approve',
                    component: Approve,
                    children: [
                      {
                        path: 'approve-kra',
                        component: ApproveKra,
                      },
                      {
                        path: 'approve-kpi',
                        component: ApproveKpi,
                      },
                    ],
                  },
                ],
              },
              {
                path: 'master-template',
                component: EmailTemplate,
              },
              {
                path: 'mandatory',
                component: Mandatory,
                children: [
                  {
                    path: '',
                    redirectTo: 'mandatory-kra',
                    pathMatch: 'full',
                  },
                  {
                    path: 'mandatory-kra',
                    component: MandatoryKra,
                  },
                  {
                    path: 'mandatory-kpi',
                    component: MandatoryKpi,
                  },
                ],
              },
              { path: 'pay-grade', component: PayGrade },
              {
                path: 'rating-scales',
                component: RatingScales,
              },
              {
                path: 'delta-threshold',
                component: DeltaThreshold,
              },
              {
                path: 'escalation-rule',
                component: EscalationRule,
              },
              {
                path: 'reports',
                component: Reports,
              },
              {
                path: 'role-permissions',
                component: RolePermissions,
                children: [
                  { path: '', redirectTo: 'user-group', pathMatch: 'full' },
                  { path: 'user-group', component: UserGroup },
                  { path: 'permissions', component: Permissions },
                  { path: 'mapping', component: Mapping },
                ],
              },
              {
                path: 'system-settings',
                component: SystemSettings,
              },
            ],
          },
        ],
      },

      {
        path: 'director',
        component: Director,
        children: [
          { path: '', redirectTo: 'overview', pathMatch: 'full' },
          { path: 'overview', component: Overview },
          { path: 'quarterly-review', component: QuarterlyEval },
          { path: 'yearly-review', component: YearlyEval },
          { path: 'reopen-evaluation', component: ReopenEvaluation },
          { path: 'reopen-request', component: ReopenRequest },
        ],
      },

      {
        path: 'service',
        component: Service,
        children: [
          { path: '', redirectTo: 'service-dashboard', pathMatch: 'full' },
          { path: 'service-dashboard', component: ServiceDashboard },
          { path: 'department', component: Department },
          { path: 'designation', component: Designation },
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
