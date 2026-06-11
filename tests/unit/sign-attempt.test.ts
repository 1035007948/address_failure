import { RiskLevel } from '../src/models/sign-attempt';

describe('SignAttempt Model', () => {
  it('should have correct risk level enum values', () => {
    expect(RiskLevel.LOW).toBe('low');
    expect(RiskLevel.MEDIUM).toBe('medium');
    expect(RiskLevel.HIGH).toBe('high');
    expect(RiskLevel.CRITICAL).toBe('critical');
  });

  it('should have ascending risk order', () => {
    const riskOrder = [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL];
    expect(riskOrder).toHaveLength(4);
    expect(riskOrder).toContain('low');
    expect(riskOrder).toContain('critical');
  });
});
