import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { KraService } from '../services/kra.service';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-employee',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './employee.html',
  styleUrl: './employee.css',
})
export class Employee {
  // expandedKraId: number | null = null;

  // showKpiModal = false;
  // newKpiTitle = '';
  // selectedKraForKpi: any = null;
  // newKpiWeightage: number | null = 0;
  // employeeId: number | null = 0;
  // kras: any = [];
  // showKraModal = false;
  // newKraTitle = '';
  // newKpiDescription = '';
  // newKpiTarget = '';
  // newKraWeight: number | null = null;

  // isEditMode = false;
  // editingKraId: number | null = null;

  // constructor(private kraService: KraService) {
  //   this.kras = this.kraService.getEmployeeKras();
  // }

  // toggleKra(kraId: number) {
  //   this.expandedKraId = this.expandedKraId === kraId ? null : kraId;
  // }

  // editKra(kra: any) {
  //   this.isEditMode = true;
  //   this.editingKraId = kra.id;

  //   this.newKraTitle = kra.title;
  //   this.newKraWeight = kra.weightage;

  //   this.showKraModal = true;
  // }

  // editKpi(kpi: any) {
  //   alert('Editing KPI: ' + kpi.title);
  // }

  // openKpiModal(kra: any) {
  //   this.selectedKraForKpi = kra;
  //   this.showKpiModal = true;
  // }

  // closeKpiModal() {
  //   this.showKpiModal = false;
  //   this.newKpiTitle = '';
  //   this.newKpiWeightage = null;
  //   this.selectedKraForKpi = null;
  // }

  // submitKpi() {
  //   if (
  //     !this.newKpiTitle.trim() ||
  //     this.newKpiWeightage === null ||
  //     this.newKpiWeightage <= 0
  //   )
  //     return;

  //   const newKpi = {
  //     id: this.selectedKraForKpi.kpis.length + 1,
  //     employeeId: this.employeeId,
  //     title: this.newKpiTitle,
  //     weightage: this.newKpiWeightage,
  //   };

  //   this.selectedKraForKpi.kpis.push(newKpi);

  //   this.closeKpiModal();
  // }

  // openKpiModalForFirstKra() {
  //   if (this.kras.length > 0) {
  //     this.selectedKraForKpi = this.kras[0];
  //     this.showKpiModal = true;
  //   }
  // }

  // openKraModal() {
  //   this.showKraModal = true;
  // }
  // closeKraModal() {
  //   this.showKraModal = false;
  //   this.isEditMode = false;
  //   this.editingKraId = null;

  //   this.newKraTitle = '';
  //   this.newKraWeight = null;
  // }

  // submitKra() {
  //   if (!this.newKraTitle || !this.newKraWeight) return;

  //   if (this.isEditMode && this.editingKraId !== null) {
  //     const kra = this.kras.find((k:any) => k.id === this.editingKraId);

  //     if (kra) {
  //       kra.title = this.newKraTitle;
  //       kra.weightage = this.newKraWeight;
  //     }
  //   } else {
  //     const newKra = {
  //       id: this.kras.length + 1,
  //       title: this.newKraTitle,
  //       description: '',
  //       weightage: this.newKraWeight,
  //       kpis: [],
  //     };

  //     this.kras.push(newKra);
  //   }

  //   this.closeKraModal();
  // }

  // submitKraToSupervisor(kra: any, event: Event) {
  //   event.stopPropagation();

  //   if (!kra.kpis.length) return;

  //   this.kraService.submitKrasForReview(kra);
  // }

  // calculateProgress(kra: any): number {
  //   if (!kra.kpis.length) return 0;

  //   const total = kra.kpis.reduce(
  //     (sum: number, k: any) => sum + (k.weightage || 0),
  //     0,
  //   );

  //   return total;
  // }

  // calculateTotalWeight(): number {
  //   const len = this.kras.length;

  //   return this.kras.reduce(
  //     (sum: number, k: any) =>
  //       sum + Math.round((Number(k.weightage) || 0) / len),
  //     0,
  //   );
  // }
}
