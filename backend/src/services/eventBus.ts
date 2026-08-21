import { EventEmitter } from 'events';

class NikilanEventBus extends EventEmitter {}

export const eventBus = new NikilanEventBus();

export enum PaymentEvents {
  PAYMENT_CREATED = 'payment.created',
  PAYMENT_AUTHORIZED = 'payment.authorized',
  PAYMENT_FAILED = 'payment.failed',
  REFUND_CREATED = 'refund.created',
  CHARGEBACK_CREATED = 'chargeback.created',
  SETTLEMENT_CREATED = 'settlement.created',
  RISK_ALERT_TRIGGERED = 'risk.alert',
  REVENUE_LEAKAGE_DETECTED = 'revenue.leakage',
  RECOMMENDATION_CREATED = 'recommendation.created',
  AUDIT_LOGGED = 'audit.logged'
}
