import { RescheduleWindowStatus } from '../src/models/reschedule-window';
import { DriverShiftStatus } from '../src/models/driver-shift';
import { ReviewTagStatus } from '../src/models/review-tag';
import { CustomerNoteStatus } from '../src/models/customer-note';

describe('Status Enums', () => {
  it('should have correct RescheduleWindow status values', () => {
    expect(RescheduleWindowStatus.AVAILABLE).toBe('available');
    expect(RescheduleWindowStatus.BOOKED).toBe('booked');
    expect(RescheduleWindowStatus.EXPIRED).toBe('expired');
    expect(RescheduleWindowStatus.CANCELLED).toBe('cancelled');
  });

  it('should have correct DriverShift status values', () => {
    expect(DriverShiftStatus.SCHEDULED).toBe('scheduled');
    expect(DriverShiftStatus.IN_PROGRESS).toBe('in_progress');
    expect(DriverShiftStatus.COMPLETED).toBe('completed');
    expect(DriverShiftStatus.ABNORMAL).toBe('abnormal');
    expect(DriverShiftStatus.CANCELLED).toBe('cancelled');
  });

  it('should have correct ReviewTag status values', () => {
    expect(ReviewTagStatus.ACTIVE).toBe('active');
    expect(ReviewTagStatus.INACTIVE).toBe('inactive');
    expect(ReviewTagStatus.ARCHIVED).toBe('archived');
  });

  it('should have correct CustomerNote status values', () => {
    expect(CustomerNoteStatus.ACTIVE).toBe('active');
    expect(CustomerNoteStatus.ARCHIVED).toBe('archived');
    expect(CustomerNoteStatus.DELETED).toBe('deleted');
  });
});
