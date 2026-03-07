import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class KraService {

  private employeeKras: any[] = [];

  constructor() {
    const stored = localStorage.getItem('employeeKras');
    this.employeeKras = stored ? JSON.parse(stored) : [];
  }

  getEmployeeKras() {
    return this.employeeKras;
  }

  getSupervisorKras() {
    return this.employeeKras.filter(
      k => k.status === 'Submitted'
    );
  }

  

  save() {
    localStorage.setItem(
      'employeeKras',
      JSON.stringify(this.employeeKras)
    );
  }

  addKra(kra: any) {
    this.employeeKras.push(kra);
    this.save();
  }

  submitKra(kra: any) {
    kra.status = 'Pending Approval';
    this.save();
  }

  rejectKra(kra: any) {
    kra.status = 'Rejected';
    this.save();
  }

  approveKra(kra: any) {
    kra.status = 'Approved';
    this.save();
  }
}