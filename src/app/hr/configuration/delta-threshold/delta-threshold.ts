import { Component } from '@angular/core';
import { DeltaConfigService } from '../../../services/delta-config.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OrganizationService } from '../../../services/organization.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-delta-threshold',
  imports: [
    FormsModule,
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  templateUrl: './delta-threshold.html',
  styleUrl: './delta-threshold.css',
})
export class DeltaThreshold {
  year: number = 2026;
  years: number[] = [];
  isEditMode = false;
  editingConfig: any = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  configs: any[] = [];
  groups: any[] = [];

  showModal = false;

  form = {
    evaluationYear: 2026,
    groupId: null as number | null,
    thresholdValue: null as number | null,
  };

  constructor(
    private service: DeltaConfigService,
    private orgService: OrganizationService,
  ) {}

  ngOnInit() {
    const currentYear = new Date().getFullYear();

    this.years = [
      currentYear - 1,
      currentYear,
      currentYear + 1,
      currentYear + 2,
    ];
    this.loadConfigs();
    this.loadGroups();
  }

  loadConfigs() {
    this.service.getConfigs(this.year).subscribe((res: any) => {
      this.configs = res;
    });
  }

  loadGroups() {
    this.orgService.getUserGroups().subscribe((res: any) => {
      this.groups = res;
    });
  }

  openEditModal(config: any) {
    this.isEditMode = true;
    this.editingConfig = config;
    this.showModal = true;

    this.form = {
      evaluationYear: config.evaluationYear,
      groupId: config.groupId,
      thresholdValue: config.thresholdValue,
    };
  }

  openModal() {
    this.isEditMode = false;
    this.showModal = true;

    this.form = {
      evaluationYear: this.year,
      groupId: null,
      thresholdValue: null,
    };
  }

  closeModal() {
    this.showModal = false;
  }

  save() {
    if (!this.form.thresholdValue) {
      this.showMessage('Enter threshold', 'error');
      return;
    }

    const payload = {
      evaluationYear: this.form.evaluationYear,
      groupId: this.form.groupId,
      thresholdValue: this.form.thresholdValue,

      
      isActive: true,
    };

    this.service.saveConfig(payload).subscribe({
      next: () => {
        this.showMessage(this.isEditMode ? 'Updated' : 'Created', 'success');

        this.closeModal();
        this.loadConfigs();
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Error', 'error');
      },
    });
  }

  cancelEdit() {
    if (!this.isEditMode) {
      this.closeModal();
      return;
    }

    
    const payload = {
      evaluationYear: this.editingConfig.evaluationYear,
      groupId: this.editingConfig.groupId,
      thresholdValue: this.editingConfig.thresholdValue,
    };

    this.service.saveConfig(payload).subscribe(() => {
      this.closeModal();
      this.loadConfigs();
    });
  }

  toggle(config: any) {
    if (config.isActive) {
      this.service
        .deactivate(this.year, config.groupId)
        .subscribe(() => this.loadConfigs());
    } else {
      this.service
        .saveConfig({
          evaluationYear: this.year,
          groupId: config.groupId,
          thresholdValue: config.thresholdValue,
          isActive: !config.isActive,
        })
        .subscribe(() => this.loadConfigs());
    }
  }

  getGroupName(groupId: number | null): string {
    if (!groupId) return 'Global';

    const group = this.groups.find((g) => g.id === groupId);
    return group ? group.name : `Group ${groupId}`;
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
