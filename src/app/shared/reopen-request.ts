import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ReopenRequestData {
  employeeId: number;
  year: number;
  cycle: number;
}

@Injectable({
  providedIn: 'root',
})
export class ReopenRequestService {
  private reopenRequestSubject = new BehaviorSubject<ReopenRequestData | null>(null);

  reopenRequest$ = this.reopenRequestSubject.asObservable();

  setReopenRequest(data: ReopenRequestData) {
    console.log('setting',data);
    
    this.reopenRequestSubject.next(data);
  }

  clear() {
    this.reopenRequestSubject.next(null);
  }
}
