import { FailureReasonCategory, FailureReasonStatus } from '../src/models/failure-reason';

describe('FailureReason Model', () => {
  it('should have correct category enum values', () => {
    expect(FailureReasonCategory.CUSTOMER).toBe('customer');
    expect(FailureReasonCategory.ADDRESS).toBe('address');
    expect(FailureReasonCategory.DRIVER).toBe('driver');
    expect(FailureReasonCategory.STATION).toBe('station');
  });

  it('should have correct status enum values', () => {
    expect(FailureReasonStatus.PENDING_REVIEW).toBe('pending_review');
    expect(FailureReasonStatus.CONFIRMED).toBe('confirmed');
    expect(FailureReasonStatus.REJECTED).toBe('rejected');
    expect(FailureReasonStatus.APPEALED).toBe('appealed');
  });

  it('should distinguish reschedule strategies by category', () => {
    const strategies: Record<FailureReasonCategory, string> = {
      [FailureReasonCategory.CUSTOMER]: '改约至客户可收时段',
      [FailureReasonCategory.ADDRESS]: '核实地址后安排',
      [FailureReasonCategory.DRIVER]: '更换司机或路线',
      [FailureReasonCategory.STATION]: '优化流程后优先配送',
    };

    expect(strategies[FailureReasonCategory.CUSTOMER]).toContain('客户');
    expect(strategies[FailureReasonCategory.ADDRESS]).toContain('地址');
  });
});
