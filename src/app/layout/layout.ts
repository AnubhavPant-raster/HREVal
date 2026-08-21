import { Component, HostListener, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { WorkflowService } from '../services/workflow.service';
import { Assessment } from '../employee/employee-assessment/assessment';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NotificationService } from '../services/notifications.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {MatDividerModule} from '@angular/material/divider';
import { ReopenRequestService } from '../shared/reopen-request';

@Component({
  selector: 'app-layout',
  imports: [
    CommonModule,
    RouterModule,
    Assessment,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  role: string = '';
  unreadCount = 0;

  showHrMenu = false;
  showEmpMenu = false;
  showOrgMenu = false;
  showEvalMenu = false;
  showNoticeMenu = false;
  showLogMenu = false;
  showConfigMenu = false;
  showCycleMenu = false;
  showEvaluation = false;
  showPasswordModal = false;
  showPermissionMenu = false;
  showServiceMenu = false;
  showSupervisorMenu = false;
  showDirectorMenu = false;
  showTemplateMenu = false;
  showMandateMenu = false;
  showReportMenu = false;
  showApproveMenu = false;
  showLogoutModal = false;
  showEmployeeMenu = false;
  showMasterMenu = false;
  showTeamMenu = false;
  showHrTeamMenu = false;
  showHrMyMenu = false;
  loggedInUser: any = {};
  isSidebarCollapsed = false;
  showNotificationPanel = false;
  showHrDashboardMenu = false;
  showDirectorReviewMenu = false;
  showReopenMenu = false;

  notifications: any[] = [];

  currentPage = 0;
  pageSize = 20;

  pageSizeOptions = [5, 10, 20, 50];

  oldPassword: string = '';
  newPassword: string = '';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  profileImagePreview: string | null = null;
  selectedProfileImage: File | null = null;

  private baseUrl = 'http://localhost:8090/api/v1';
  // selectedSection: string = 'kra';

  constructor(
    private router: Router,
    public workflow: WorkflowService,
    private http: HttpClient,
    private notificationService: NotificationService,
    private reopenRequestService: ReopenRequestService,
  ) {}

  ngOnInit() {
    if (window.innerWidth <= 992) {
      this.isSidebarCollapsed = true;
    }
    this.role = (localStorage.getItem('role') || '').toUpperCase();

    this.loadWorkflow();
    this.loadLoggedInUser();

    const url = this.router.url;

    if (url.includes('/dashboard/hr')) {
      this.showHrMenu = true;
    }

    if (url.includes('configuration')) {
      this.showConfigMenu = true;
    }

    if (url.includes('assessment-cycle')) {
      this.showConfigMenu = true;
      this.showCycleMenu = true;
    }
  }

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth > 992) {
      this.isSidebarCollapsed = false;
    } else {
      this.isSidebarCollapsed = true;
    }
  }

  // loadWorkflow() {
  //   fetch(
  //     'http://localhost:8090/api/v1/workflow/getAllowedActions?year=2026&cycle=1',
  //   )
  //     .then((res) => res.json())
  //     .then((res: any) => {
  //       const workflow = res.data ?? res;

  //       const actions = workflow.allowedActions ?? [];

  //       // UPDATE STORAGE
  //       localStorage.setItem('allowedActions', JSON.stringify(actions));
  //       localStorage.setItem('role', workflow.role);

  //       //  NOW DECIDE UI
  //       this.showEvaluation =
  //         actions.includes('FILL_SELF_REVIEW') ||
  //         actions.includes('SUBMIT_SELF_REVIEW');

  //       console.log('Updated Actions:', actions);
  //       console.log('Show Evaluation:', this.showEvaluation);
  //     })
  //     .catch(() => {
  //       console.error('Workflow fetch failed');
  //     });
  // }

  loadWorkflow() {
    const yearStr = localStorage.getItem('year');
    const cycleStr = localStorage.getItem('cycle');

    if (!yearStr || !cycleStr) {
      console.error('Year/Cycle missing in localStorage');
      return;
    }

    console.log('Allowed Actions:', this.workflow.getActions());
    console.log('showEvaluation:', this.showEvaluation);

    const year = Number(yearStr);
    const cycle = Number(cycleStr);

    // console.log('WORKFLOW YEAR:', year);
    // console.log('WORKFLOW CYCLE:', cycle);
    // console.log('TOKEN:', localStorage.getItem('token'));

    this.workflow.getWorkflow(year, cycle).subscribe({
      next: (res: any) => {
        const workflow = res.data ?? res;

        const actions = workflow.allowedActions ?? [];

        localStorage.setItem('allowedActions', JSON.stringify(actions));
        localStorage.setItem('role', workflow.role);

        this.role = (workflow.role || '').toUpperCase();

        this.showEvaluation =
          actions.includes('FILL_SELF_REVIEW') ||
          actions.includes('SUBMIT_SELF_REVIEW');

        console.log('Workflow loaded:', workflow);
      },

      error: (err) => {
        console.error('Workflow failed', err);
      },
    });
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  closeSidebarOnMobile() {
    if (window.innerWidth <= 992) {
      this.isSidebarCollapsed = true;
    }
  }

  loadNotifications() {
    this.notificationService
      .loadNotifications(this.currentPage, this.pageSize)
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? res;

          this.notifications = data;

          this.notificationService.setNotifications(data);
        },
        error: (err) => {
          console.error('Failed to load notifications', err);
        },
      });
  }

  toggleNotificationPanel() {
    this.showNotificationPanel = !this.showNotificationPanel;

    if (this.showNotificationPanel) {
      this.currentPage = 0;
      this.loadNotifications();
    }
  }

  nextPage() {
    this.currentPage++;
    this.loadNotifications();
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadNotifications();
    }
  }

  changePageSize() {
    this.currentPage = 0;
    this.loadNotifications();
  }

  markAllNotificationsAsRead() {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map((notification) => ({
          ...notification,
          isRead: true,
        }));

        this.unreadCount = 0;

        this.notificationService.setNotifications(this.notifications);
      },
      error: (err) => {
        console.error('Failed to mark notifications as read', err);
      },
    });
  }

  loadUnreadCount() {
    this.notificationService.getUnreadCount().subscribe({
      next: (res: any) => {
        this.unreadCount = res.count ?? res.unreadCount ?? 0;
      },
      error: (err) => {
        console.error('Failed to load unread count', err);
      },
    });
  }

  closeNotificationPanel() {
    this.showNotificationPanel = false;
  }

  loadLoggedInUser() {
    const userId = localStorage.getItem('userId');

    if (!userId) {
      console.error('User ID not found in localStorage');
      return;
    }

    this.http.get(`${this.baseUrl}/users/employees?id=${userId}`).subscribe({
      next: (res: any) => {
        const user = res.data ?? [];

        this.loggedInUser = user;

        if (this.loggedInUser) {
          this.notificationService.connect(this.loggedInUser.id);
          this.loadUnreadCount();

          this.notificationService.notifications$.subscribe((data) => {
            this.notifications = data;
            this.unreadCount = data.filter((n) => !n.isRead).length;
          });
        }

        console.log(this.loggedInUser);

        if (!this.loggedInUser) {
          console.error('Logged-in user not found');
        }
      },
      error: (err) => {
        console.error('Failed to load logged-in user', err);
      },
    });
  }

  logout() {
    this.notificationService.disconnect();

    localStorage.clear();

    this.showLogoutModal = false;

    this.router.navigate(['/']);
  }

  openNotification(notification: any) {
    if (!notification?.actionUrl) return;

    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe(() => {
        notification.isRead = true;
        this.unreadCount = Math.max(0, this.unreadCount - 1);
      });
    }

    const route = notification.actionUrl.replace('http://localhost:4200', '');

    // Special handling for reopen request
    if (notification.entityType === 'REOPEN_REQUEST') {
      this.router
        .navigate(['/dashboard/director/reopen-request'])
        .then(() => window.location.reload());

      this.closeNotificationPanel();
      return;
    }

    // Default navigation for every other notification
    this.router.navigateByUrl(route).then(() => {
      window.location.reload();
    });

    this.closeNotificationPanel();
  }

  // selectSection(section: string) {
  //   this.selectedSection = section;
  // }

  navigateToUser() {
    this.router.navigate(['']);
  }

  toggleServiceMenu() {
    this.showServiceMenu = !this.showServiceMenu;
  }

  toggleHrMenu() {
    this.showHrMenu = !this.showHrMenu;
  }

  toggleEmpMenu() {
    this.showEmpMenu = !this.showEmpMenu;
  }

  toggleOrgMenu() {
    this.showOrgMenu = !this.showOrgMenu;
  }

  toggleReportMenu() {
    this.showReportMenu = !this.showReportMenu;
  }

  toggleEvalMenu() {
    this.showEvalMenu = !this.showEvalMenu;
  }

  toggleNoticeMenu() {
    this.showNoticeMenu = !this.showNoticeMenu;
  }

  toggleLogMenu() {
    this.showLogMenu = !this.showLogMenu;
  }

  toggleConfigMenu() {
    this.showConfigMenu = !this.showConfigMenu;
  }

  toggleCycleMenu() {
    this.showCycleMenu = !this.showCycleMenu;
  }

  togglePermissionMenu() {
    this.showPermissionMenu = !this.showPermissionMenu;
  }

  toggleSupervisorMenu() {
    this.showSupervisorMenu = !this.showSupervisorMenu;
  }

  toggleDirectorMenu() {
    this.showDirectorMenu = !this.showDirectorMenu;
  }
  toggleTemplateMenu() {
    this.showTemplateMenu = !this.showTemplateMenu;
  }
  toggleMandateMenu() {
    this.showMandateMenu = !this.showMandateMenu;
  }
  toggleApproveMenu() {
    this.showApproveMenu = !this.showApproveMenu;
  }

  toggleEmployeeMenu() {
    this.showEmployeeMenu = !this.showEmployeeMenu;
  }

  toggleMasterMenu() {
    this.showMasterMenu = !this.showMasterMenu;
  }

  toggleTeamMenu() {
    this.showTeamMenu = !this.showTeamMenu;
  }

  toggleHrTeamMenu() {
    this.showHrTeamMenu = !this.showHrTeamMenu;
  }

  toggleHrMyMenu() {
    this.showHrMyMenu = !this.showHrMyMenu;
  }

  toggleHrDashboardMenu() {
    this.showHrDashboardMenu = !this.showHrDashboardMenu;
  }

  toggleDirectorReviewMenu() {
    this.showDirectorReviewMenu = !this.showDirectorReviewMenu;
  }

  toggleReopenMenu() {
    this.showReopenMenu = !this.showReopenMenu;
  }

  showProfileModal = false;

  openProfileModal() {
    this.showProfileModal = true;
    this.loadProfilePhoto();
  }

  closeProfileModal() {
    this.showProfileModal = false;
  }

  openPasswordModal() {
    this.showProfileModal = false;

    setTimeout(() => {
      this.showPasswordModal = true;
    }, 150);
  }

  openLogoutModal() {
    this.showLogoutModal = true;
  }

  closeLogoutModal() {
    this.showLogoutModal = false;
  }

  closePasswordModal() {
    this.showPasswordModal = false;

    this.oldPassword = '';
    this.newPassword = '';
  }

  onProfileImageSelected(event: any) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    this.selectedProfileImage = file;

    const reader = new FileReader();

    reader.onload = () => {
      this.profileImagePreview = reader.result as string;

      this.uploadProfilePhoto();
    };

    reader.readAsDataURL(file);
  }

  uploadProfilePhoto() {
    if (!this.selectedProfileImage) {
      return;
    }

    const token = localStorage.getItem('token');

    const formData = new FormData();
    formData.append('file', this.selectedProfileImage);

    this.http
      .post('http://localhost:8090/api/v1/auth/profile-photo', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'Profile photo uploaded successfully',
            'success',
          );

          this.selectedProfileImage = null;

          this.loadProfilePhoto();
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to upload profile photo',
            'error',
          );
        },
      });
  }

  loadProfilePhoto() {
    const token = localStorage.getItem('token');

    this.http
      .get('http://localhost:8090/api/v1/auth/profile-photo', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .subscribe({
        next: (res: any) => {
          const imagePath = res.data;

          this.http
            .get(`http://localhost:8090${imagePath}`, {
              responseType: 'blob',
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
            .subscribe({
              next: (blob) => {
                this.profileImagePreview = URL.createObjectURL(blob);
              },
            });
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  resetPassword() {
    if (!this.oldPassword || !this.newPassword) {
      this.showMessage('Please fill all fields', 'error');
      return;
    }

    const userId = this.loggedInUser?.id;

    if (!userId) {
      this.showMessage('User not found', 'error');
      return;
    }

    const payload = {
      oldPassword: this.oldPassword,
      newPassword: this.newPassword,
    };

    this.http
      .put(`${this.baseUrl}/users/changeUserPassowrd?userId=${userId}`, payload)
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'Password changed successfully',
            'success',
          );

          this.closePasswordModal();
        },

        error: (err) => {
          console.error(err);

          this.showMessage(
            err?.error?.message || 'Failed to change password',
            'error',
          );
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
