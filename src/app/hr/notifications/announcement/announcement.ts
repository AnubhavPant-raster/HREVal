import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-announcement',
  imports: [CommonModule, FormsModule],
  templateUrl: './announcement.html',
  styleUrl: './announcement.css',
})
export class Announcement {
  employees: any[] = [];

  loadingUserId: number | null = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  loading = false;
  loadingMessage = '';
  selectedEmployeeIds: number[] = [];
  loadingState: 'loading' | 'success' | 'error' = 'loading';

  selectAll = false;

  constructor(
    private authService: AuthService,
    private userService: UserService,
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        console.log('Users:', res);
        this.employees = res.data.filter(
          (user: any) => user.role !== 'DIRECTOR' && user.role !== 'SERVICE',
        );
      },
      error: (err) => {
        console.error(err);
        this.showMessage('Failed to load users', 'error');
      },
    });
  }

  toggleSelection(userId: number, event: any) {
    if (event.target.checked) {
      if (!this.selectedEmployeeIds.includes(userId)) {
        this.selectedEmployeeIds.push(userId);
      }
    } else {
      this.selectedEmployeeIds = this.selectedEmployeeIds.filter(
        (id) => id !== userId,
      );
    }

    this.selectAll = this.selectedEmployeeIds.length === this.employees.length;
  }

  toggleSelectAll() {
    if (this.selectAll) {
      this.selectedEmployeeIds = this.employees.map((e) => e.id);
    } else {
      this.selectedEmployeeIds = [];
    }
  }

  sendSelectedLinks() {
    if (this.selectedEmployeeIds.length === 0) {
      this.showMessage('Please select employees', 'error');
      return;
    }

    this.loading = true;
    this.loadingState = 'loading';
    this.loadingMessage = 'Sending magic links...';

    const payload = {
      userIds: this.selectedEmployeeIds,
    };

    setTimeout(() => {
      this.authService.sendBulkMagicLinks(payload).subscribe({
        next: (res) => {
          console.log('SUCCESS');
          console.log(res);

          this.loadingState = 'success';
          this.loadingMessage = 'Magic links sent successfully';

          setTimeout(() => {
            this.loading = false;
          }, 2000);
        },

        error: (err) => {
          console.log('ERROR');
          console.log(err);

          this.loadingState = 'error';
          this.loadingMessage = 'Failed to send magic links';

          setTimeout(() => {
            this.loading = false;
          }, 3000);
        },
      });
    }, 100);
  }

  // sendLink(userId: number) {
  //   this.loadingUserId = userId;

  //   this.authService.sendMagicLink(userId).subscribe({
  //     next: () => {
  //       alert('Magic link sent ');
  //       this.loadingUserId = null;
  //     },
  //     error: (err) => {
  //       console.error(err);
  //       alert('Failed');
  //       this.loadingUserId = null;
  //     }
  //   });
  // }

  sendLink(userId: number) {
    this.loading = true;
    this.loadingState = 'loading';
    this.loadingMessage = 'Sending magic link...';

    this.authService.sendMagicLink(userId).subscribe({
      next: () => {
        this.loadingState = 'success';
        this.loadingMessage = 'Magic link sent successfully';

        setTimeout(() => {
          this.loading = false;
        }, 2000);
      },

      error: (err) => {
        console.error(err);

        this.loadingState = 'error';
        this.loadingMessage = 'Failed to send magic link';

        setTimeout(() => {
          this.loading = false;
        }, 3000);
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
