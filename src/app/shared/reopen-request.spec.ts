import { TestBed } from '@angular/core/testing';

import { ReopenRequest } from './reopen-request';

describe('ReopenRequest', () => {
  let service: ReopenRequest;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReopenRequest);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
