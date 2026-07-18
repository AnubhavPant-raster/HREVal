import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KraService } from '../services/kra.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-supervisor',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './supervisor.html',
  styleUrls: ['./supervisor.css'],
})
export class Supervisor {
  // kras: any[];
  // expandedKraId: number | null = null;
  // showRejectModal = false;
  // selectedKpiForReject: any = null;
  // rejectComment = '';
  // showKraRejectModal = false;
  // selectedKraForReject: any = null;
  // kraRejectComment = '';

  // constructor(private kraService: KraService) {
  //   this.kras = this.kraService.getSupervisorKras();
  // }

  // toggleKra(kraId: number) {
  //   this.expandedKraId = this.expandedKraId === kraId ? null : kraId;
  // }

  // selectAll(kra: any) {
  //   kra.kpis.forEach((kpi: any) => {
  //     kpi.approved = true;
  //   });
  // }

  // submitKra(kra: any) {
  //   alert('KRA Submitted: ' + kra.title);
  // }

  // approveKra(kra: any) {
  //   kra.status = 'Approved';
  //   this.kraService.save();
  // }

  // openKraRejectModal(kra: any) {
  //   this.selectedKraForReject = kra;
  //   this.showKraRejectModal = true;
  // }

  // closeKraRejectModal() {
  //   this.showKraRejectModal = false;
  //   this.kraRejectComment = '';
  //   this.selectedKraForReject = null;
  // }

  // confirmKraReject() {
  //   if (!this.kraRejectComment.trim()) return;

  //   this.selectedKraForReject.status = 'Rejected';
  //   this.selectedKraForReject.comment = this.kraRejectComment;

  //   this.kraService.save();

  //   this.closeKraRejectModal();
  // }

  // submitKpi(kpi: any) {
  //   alert('Submitted KPI: ' + kpi.title);
  // }

  // submitAll(kra: any) {
  //   alert('Submitted all KPIs for: ' + kra.title);
  // }

  // approveKpi(kpi: any) {
  //   kpi.status = 'Approved';

  //   // If all KPIs approved → mark KRA approved
  //   const parentKra = this.kras.find((k) => k.kpis.includes(kpi));

  //   const allApproved = parentKra.kpis.every(
  //     (kp: any) => kp.status === 'Approved',
  //   );

  //   if (allApproved) {
  //     parentKra.status = 'Approved';
  //   }
  // }

  // openRejectModal(kpi: any) {
  //   this.selectedKpiForReject = kpi;
  //   this.showRejectModal = true;
  // }

  // closeRejectModal() {
  //   this.showRejectModal = false;
  //   this.rejectComment = '';
  //   this.selectedKpiForReject = null;
  // }

  // confirmReject() {
  //   if (!this.rejectComment.trim()) return;

  //   this.selectedKpiForReject.status = 'Rejected';
  //   this.selectedKpiForReject.comment = this.rejectComment;

  //   const parentKra = this.kras.find((k) =>
  //     k.kpis.includes(this.selectedKpiForReject),
  //   );

  //   this.kraService.rejectKra(parentKra);
  //   this.closeRejectModal();
  // }

  // calculateProgress(kra: any): number {
  //   if (!kra.kpis.length) return 0;

  //   const total = kra.kpis.reduce(
  //     (sum: number, k: any) => sum + (k.weightage || 0),
  //     0,
  //   );

  //   return total;
  // }
}
