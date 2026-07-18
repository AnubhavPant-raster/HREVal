import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-escalation-rule',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './escalation-rule.html',
  styleUrl: './escalation-rule.css',
})
export class EscalationRule {
  workflowStage = '';
  reminderDays: number | null = null;
  escalationDays: number | null = null;
  escalationRole = '';
  isActive = true;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  loading = false;

  private baseUrl = 'http://localhost:8090/api/v1';

  days = Array.from({ length: 30 }, (_, i) => i + 1);

  workflowStages: string[] = [];

  roles: string[] = [];

  rules: any[] = [];

  showEditModal = false;

  editRule: any = {
    id: null,
    workflowStage: '',
    reminderAfterDays: null,
    escalationAfterDays: null,
    escalationToRole: '',
    isActive: true,
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadRules();
    this.loadWorkflowStages();
    this.loadRoles();
  }

  loadRules() {
    this.loading = true;

    this.http.get(`${this.baseUrl}/escalation/rules`).subscribe({
      next: (res: any) => {
        this.rules = res.data ?? [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.showMessage('Failed to load escalation rules', 'error');
      },
    });
  }

  loadWorkflowStages() {
    this.http.get(`${this.baseUrl}/users/workflow-stage`).subscribe({
      next: (res: any) => {
        this.workflowStages = res.data ?? [];
      },
      error: (err) => {
        console.error(err);
        this.showMessage('Failed to load workflow stages', 'error');
      },
    });
  }

  loadRoles() {
    this.http.get(`${this.baseUrl}/users/userRole`).subscribe({
      next: (res: any) => {
        this.roles = (res.data ?? []).filter(
          (role: string) => role !== 'SERVICE',
        );
      },
      error: (err) => {
        console.error(err);
        this.showMessage('Failed to load roles', 'error');
      },
    });
  }

  saveRule() {
    if (
      !this.workflowStage ||
      !this.reminderDays ||
      !this.escalationDays ||
      !this.escalationRole
    ) {
      this.showMessage('Please fill all fields','error');
      return;
    }

    const payload = {
      workflowStage: this.workflowStage,
      reminderAfterDays: this.reminderDays,
      escalationAfterDays: this.escalationDays,
      escalationToRole: this.escalationRole,
      isActive: true,
    };

    this.http.post(`${this.baseUrl}/escalation/rules`, payload).subscribe({
      next: (res: any) => {
        this.showMessage(res.message || 'Escalation rule created successfully','success');

        this.workflowStage = '';
        this.reminderDays = null;
        this.escalationDays = null;
        this.escalationRole = '';

        this.loadRules();
      },
      error: (err) => {
        console.error(err);
        this.showMessage(err.error?.message || 'Failed to create escalation rule','error');
      },
    });
  }

  openEditModal(rule: any) {
    this.editRule = {
      id: rule.id,
      workflowStage: rule.workflowStage,
      reminderAfterDays: rule.reminderAfterDays,
      escalationAfterDays: rule.escalationAfterDays,
      escalationToRole: rule.escalationToRole,
      isActive: rule.isActive,
    };

    this.showEditModal = true;
  }

  closeEditModal() {
    this.showEditModal = false;
  }

  updateRule() {
    const payload = {
      workflowStage: this.editRule.workflowStage,
      reminderAfterDays: this.editRule.reminderAfterDays,
      escalationAfterDays: this.editRule.escalationAfterDays,
      escalationToRole: this.editRule.escalationToRole,
      isActive: this.editRule.isActive,
    };

    this.http
      .put(`${this.baseUrl}/escalation/rules/${this.editRule.id}`, payload)
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'Escalation rule updated successfully',
            'success',
          );

          this.closeEditModal();
          this.loadRules();
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to update escalation rule',
            'error',
          );
        },
      });
  }

  toggleRuleStatus(rule: any) {
    const payload = {
      workflowStage: rule.workflowStage,
      reminderAfterDays: rule.reminderAfterDays,
      escalationAfterDays: rule.escalationAfterDays,
      escalationToRole: rule.escalationToRole,
      isActive: !rule.isActive,
    };

    this.http
      .put(`${this.baseUrl}/escalation/rules/${rule.id}`, payload)
      .subscribe({
        next: (res: any) => {
          rule.isActive = !rule.isActive;

          this.showMessage(
            res.message || 'Escalation rule updated successfully',
            'success',
          );
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to update escalation rule',
            'error',
          );
        },
      });
  }

  deleteRule(index: number) {
    this.rules.splice(index, 1);
  }

  formatLabel(value: string): string {
    return value
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  showMessage(msg: string, type: 'success' | 'error') {
    this.message = msg;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }
}
