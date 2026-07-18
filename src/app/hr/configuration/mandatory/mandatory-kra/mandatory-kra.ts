import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mandatory-kra',
  imports: [CommonModule, FormsModule],
  templateUrl: './mandatory-kra.html',
  styleUrl: './mandatory-kra.css',
})
export class MandatoryKra {
  mandatoryKras: any[] = [];

  title = '';
  isActive = true;

  editingId: number | null = null;

  loading = false;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  showDeleteModal = false;
  selectedDeleteId: number | null = null;

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadMandatoryKras();
  }

  loadMandatoryKras() {
    this.loading = true;

    this.http.get(`${this.baseUrl}/mandatory-kra`).subscribe({
      next: (res: any) => {
        this.mandatoryKras = res ?? [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  saveMandatoryKra() {
    if (!this.title.trim()) {
      this.showMessage('Please enter title', 'error');
      return;
    }

    const payload = {
      title: this.title,
      isActive: this.isActive,
    };

    if (this.editingId) {
      this.http
        .put(`${this.baseUrl}/mandatory-kra/update/${this.editingId}`, payload)
        .subscribe({
          next: () => {
            this.showMessage('Mandatory KRA updated', 'success');
            this.resetForm();
            this.loadMandatoryKras();
          },
          error: (err) => {
            this.showMessage(err.error?.message || 'Update failed', 'error');
          },
        });
    } else {
      this.http.post(`${this.baseUrl}/mandatory-kra/save`, payload).subscribe({
        next: () => {
          this.showMessage('Mandatory KRA added', 'success');
          this.resetForm();
          this.loadMandatoryKras();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Save failed', 'error');
        },
      });
    }
  }

  editMandatoryKra(kra: any) {
    this.editingId = kra.id;
    this.title = kra.title;
    this.isActive = kra.isActive;
  }

  deleteMandatoryKra(id: number) {
    this.selectedDeleteId = id;
    this.showDeleteModal = true;
  }

  toggleActive(kra: any) {
    const payload = {
      title: kra.title,
      isActive: !kra.isActive,
    };

    this.http
      .put(`${this.baseUrl}/mandatory-kra/update/${kra.id}`, payload)
      .subscribe({
        next: () => {
          kra.isActive = !kra.isActive;
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Status update failed',
            'error',
          );
        },
      });
  }

  resetForm() {
    this.editingId = null;
    this.title = '';
    this.isActive = true;
  }

  openDeleteModal(id: number) {
    this.selectedDeleteId = id;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedDeleteId = null;
  }

  confirmDeleteMandatoryKra() {
    if (!this.selectedDeleteId) {
      return;
    }

    this.http
      .delete(`${this.baseUrl}/mandatory-kra/delete/${this.selectedDeleteId}`)
      .subscribe({
        next: () => {
          this.showMessage('Mandatory KRA deleted', 'success');

          this.closeDeleteModal();
          this.loadMandatoryKras();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Delete failed', 'error');

          this.closeDeleteModal();
        },
      });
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
