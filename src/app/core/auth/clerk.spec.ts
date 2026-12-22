import { TestBed } from '@angular/core/testing';
import { Clerk } from './clerk';

describe('Clerk', () => {
  let service: Clerk;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Clerk);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
