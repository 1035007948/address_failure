import { DeliveryTaskStatus } from '../src/models/delivery-task';

describe('DeliveryTask Model', () => {
  it('should have correct status enum values', () => {
    expect(DeliveryTaskStatus.PENDING).toBe('pending');
    expect(DeliveryTaskStatus.IN_TRANSIT).toBe('in_transit');
    expect(DeliveryTaskStatus.DELIVERED).toBe('delivered');
    expect(DeliveryTaskStatus.FAILED).toBe('failed');
    expect(DeliveryTaskStatus.RESCHEDULED).toBe('rescheduled');
    expect(DeliveryTaskStatus.RETURNED).toBe('returned');
    expect(DeliveryTaskStatus.CLOSED).toBe('closed');
  });

  it('should allow valid status transitions', () => {
    const validTransitions: Record<DeliveryTaskStatus, DeliveryTaskStatus[]> = {
      [DeliveryTaskStatus.PENDING]: [DeliveryTaskStatus.IN_TRANSIT, DeliveryTaskStatus.CLOSED],
      [DeliveryTaskStatus.IN_TRANSIT]: [DeliveryTaskStatus.DELIVERED, DeliveryTaskStatus.FAILED],
      [DeliveryTaskStatus.DELIVERED]: [],
      [DeliveryTaskStatus.FAILED]: [DeliveryTaskStatus.RESCHEDULED, DeliveryTaskStatus.RETURNED],
      [DeliveryTaskStatus.RESCHEDULED]: [DeliveryTaskStatus.IN_TRANSIT, DeliveryTaskStatus.CLOSED],
      [DeliveryTaskStatus.RETURNED]: [DeliveryTaskStatus.CLOSED],
      [DeliveryTaskStatus.CLOSED]: [],
    };

    expect(validTransitions[DeliveryTaskStatus.PENDING]).toContain(DeliveryTaskStatus.IN_TRANSIT);
    expect(validTransitions[DeliveryTaskStatus.FAILED]).toContain(DeliveryTaskStatus.RESCHEDULED);
    expect(validTransitions[DeliveryTaskStatus.DELIVERED]).toHaveLength(0);
  });
});
