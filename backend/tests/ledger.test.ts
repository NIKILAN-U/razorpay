import { PolicyEngine } from '../src/services/policyEngine';
import { LedgerService } from '../src/services/ledgerService';

describe('Nikilan Payment Fintech Safety & Ledger Engine Tests', () => {
  test('High risk score (> 80) must trigger human approval policy', () => {
    const evalResult = PolicyEngine.evaluatePolicy({
      userId: 'ANALYST_01',
      userRole: 'ANALYST',
      actionType: 'BLOCK',
      targetEntity: 'TRANSACTION',
      targetId: 'TX-TEST-001',
      amount: 250000,
      riskScore: 88,
      reason: 'High velocity anomaly',
      modelVersion: 'risk-xgb-v4.2',
      confidence: 0.94
    });

    expect(evalResult.approved).toBe(false);
    expect(evalResult.requiresHumanApproval).toBe(true);
    expect(evalResult.policyDecision).toContain('DENIED');
  });

  test('Low risk bounded automation should auto-approve', () => {
    const evalResult = PolicyEngine.evaluatePolicy({
      userId: 'SYSTEM',
      userRole: 'SUPER_ADMIN',
      actionType: 'MONITOR',
      targetEntity: 'TRANSACTION',
      targetId: 'TX-TEST-002',
      amount: 1500,
      riskScore: 12,
      reason: 'Normal baseline',
      modelVersion: 'risk-xgb-v4.2',
      confidence: 0.98
    });

    expect(evalResult.approved).toBe(true);
    expect(evalResult.requiresHumanApproval).toBe(false);
  });
});
