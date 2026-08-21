import { runQuery, initDatabase } from '../config/db';

export async function generateSyntheticData(totalTransactions = 1000) {
  console.log(`[Seed] Generating realistic synthetic dataset (${totalTransactions} transactions, merchants, fraud rings)...`);
  
  await initDatabase();

  // 1. Seed Roles & Users
  await runQuery(`INSERT OR IGNORE INTO users (id, name, email, role) VALUES 
    ('USR-001', 'Nikil Director', 'nikil@nikilanpayment.com', 'SUPER_ADMIN'),
    ('USR-002', 'Anita Finance', 'anita@nikilanpayment.com', 'FINANCE_ADMIN'),
    ('USR-003', 'Vikram Risk', 'vikram@nikilanpayment.com', 'RISK_MANAGER'),
    ('USR-004', 'Suresh Revenue', 'suresh@nikilanpayment.com', 'REVENUE_MANAGER');
  `);

  // 2. Seed Merchants (50 merchants for lightweight local seeding)
  const categories = ['E-COMMERCE', 'GAMING', 'SAAS', 'TRAVEL', 'RETAIL', 'EDTECH'];
  const merchants: string[] = [];
  for (let i = 1; i <= 50; i++) {
    const mId = `MERCH-${1000 + i}`;
    merchants.push(mId);
    const category = categories[i % categories.length];
    const isRisky = i % 7 === 0;
    await runQuery(`
      INSERT OR REPLACE INTO merchants (id, name, email, category, verification_status, health_score, risk_category, total_volume, refund_rate, chargeback_rate)
      VALUES (?, ?, ?, ?, 'VERIFIED', ?, ?, ?, ?, ?)
    `, [
      mId,
      `Merchant ${category} #${i}`,
      `contact@merchant${i}.com`,
      category,
      isRisky ? 45.0 : 92.5,
      isRisky ? 'HIGH' : 'LOW',
      isRisky ? 12500000 : 45000000,
      isRisky ? 0.08 : 0.015,
      isRisky ? 0.025 : 0.002
    ]);
  }

  // 3. Seed Customers (200 customers)
  const customers: string[] = [];
  const locations = ['Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata'];
  for (let i = 1; i <= 200; i++) {
    const cId = `CUST-${5000 + i}`;
    customers.push(cId);
    await runQuery(`
      INSERT OR REPLACE INTO customers (id, name, email, phone, location, risk_score)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      cId,
      `Customer ${i}`,
      `user${i}@gmail.com`,
      `+91-98${10000000 + i}`,
      locations[i % locations.length],
      i % 11 === 0 ? 82.0 : 12.0
    ]);
  }

  // 4. Seed Shared Device / IP Fraud Ring Relationships
  await runQuery(`
    INSERT OR REPLACE INTO fraud_relationships (id, source_type, source_id, target_type, target_id, relation_type, weight) VALUES
    ('FR-01', 'CUSTOMER', 'CUST-5011', 'DEVICE', 'DEV-FRAUD-X9', 'SHARED_DEVICE', 0.95),
    ('FR-02', 'CUSTOMER', 'CUST-5022', 'DEVICE', 'DEV-FRAUD-X9', 'SHARED_DEVICE', 0.95),
    ('FR-03', 'CUSTOMER', 'CUST-5033', 'DEVICE', 'DEV-FRAUD-X9', 'SHARED_DEVICE', 0.95),
    ('FR-04', 'DEVICE', 'DEV-FRAUD-X9', 'IP', '192.168.10.45', 'SUSPICIOUS_NETWORK', 0.90),
    ('FR-05', 'IP', '192.168.10.45', 'MERCHANT', 'MERCH-1007', 'SUSPICIOUS_MERCHANT', 0.88),
    ('FR-06', 'CUSTOMER', 'CUST-5044', 'UPI', 'rahul.fraud@paytm', 'SUSPICIOUS_LINK', 0.92);
  `);

  // 5. Seed Transactions (with SUCCESS, FAILED, REFUND, CHARGEBACK distribution)
  const methods = ['UPI', 'CARD', 'NETBANKING', 'WALLET'];

  for (let i = 1; i <= totalTransactions; i++) {
    const txId = `TXN-2026-${100000 + i}`;
    const orderId = `ORD-${90000 + i}`;
    const merchantId = merchants[i % merchants.length];
    const customerId = customers[i % customers.length];
    const method = methods[i % methods.length];
    
    // Simulate periodic fraud spikes & failed payments
    const isFailed = i % 6 === 0;
    const isHighRisk = i % 15 === 0;
    const amount = isHighRisk ? 250000 : Math.floor(Math.random() * 8000) + 200;
    const status = isFailed ? 'FAILED' : 'SUCCESS';

    const gatewayFee = amount * 0.018; // 1.8% gateway commission
    const merchantFee = amount * 0.02;
    const tax = gatewayFee * 0.18;
    const net = amount - gatewayFee - tax;
    const riskScore = isHighRisk ? 88.5 : Math.floor(Math.random() * 25) + 5;
    const riskLevel = riskScore >= 80 ? 'CRITICAL' : riskScore >= 60 ? 'HIGH' : riskScore >= 30 ? 'MEDIUM' : 'LOW';

    await runQuery(`
      INSERT OR REPLACE INTO transactions (
        id, order_id, merchant_id, customer_id, amount, currency, status,
        payment_method, failure_reason, device_id, ip_address, location,
        gateway_fee, merchant_fee, tax, net_amount, risk_score, risk_level, created_at
      ) VALUES (?, ?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `, [
      txId,
      orderId,
      merchantId,
      customerId,
      amount,
      status,
      method,
      isFailed ? 'Bank Gateway Timeout' : null,
      isHighRisk ? 'DEV-FRAUD-X9' : `DEV-STD-${i % 40}`,
      isHighRisk ? '192.168.10.45' : `10.0.${i % 50}.${i % 250}`,
      locations[i % locations.length],
      gatewayFee,
      merchantFee,
      tax,
      net,
      riskScore,
      riskLevel
    ]);

    // Seed Refunds & Chargebacks
    if (i % 25 === 0 && status === 'SUCCESS') {
      await runQuery(`
        INSERT OR REPLACE INTO refunds (id, transaction_id, merchant_id, amount, reason, status)
        VALUES (?, ?, ?, ?, 'Customer Cancellation', 'PROCESSED')
      `, [`REF-${i}`, txId, merchantId, amount]);
    }

    if (i % 70 === 0 && status === 'SUCCESS') {
      await runQuery(`
        INSERT OR REPLACE INTO chargebacks (id, transaction_id, merchant_id, amount, reason, status)
        VALUES (?, ?, ?, ?, 'Fraudulent Authorization Claim', 'OPEN')
      `, [`CB-${i}`, txId, merchantId, amount]);
    }
  }

  // 6. Seed AI Recommendations for Human Approval Queue
  await runQuery(`
    INSERT OR REPLACE INTO ai_recommendations (
      id, module, problem, cause, impact, confidence, recommended_action,
      target_entity, target_id, requires_approval, status, model_version
    ) VALUES
    ('REC-101', 'RISK', 'High Velocity Fraud Pattern', 'Customer CUST-5011 made 5 rapid transactions on shared DEV-FRAUD-X9', 'Potential Loss ₹2,50,000', 0.94, 'BLOCK', 'TRANSACTION', 'TXN-2026-100015', 1, 'PENDING', 'risk-xgb-v4.2'),
    ('REC-102', 'REVENUE', 'UPI Payment Success Drop', 'UPI Gateway success dropped 7.8% on Merchant MERCH-1007', 'Estimated Loss ₹4,80,000', 0.89, 'RETRY_PAYMENT', 'MERCHANT', 'MERCH-1007', 1, 'PENDING', 'revenue-forecaster-v2.1'),
    ('REC-103', 'RISK', 'Merchant Chargeback Spike', 'Merchant MERCH-1014 chargeback rate exceeded 2.5% threshold', 'Financial Risk ₹12,00,000', 0.96, 'HOLD', 'MERCHANT', 'MERCH-1014', 1, 'PENDING', 'risk-xgb-v4.2');
  `);

  // 7. Seed Initial AI Reconciliation Audit Records
  await runQuery(`
    INSERT OR REPLACE INTO reconciliation_records (
      id, transaction_id, order_id, expected_amount, actual_amount, discrepancy_type, severity, status
    ) VALUES
    ('REC-SETT-9001', 'SETT-2026-081', 'MERCH-1007', 450000.0, 412500.0, 'SETTLEMENT_SHORTFALL', 'HIGH', 'UNRESOLVED'),
    ('REC-REF-9002', 'TXN-2026-100045', 'ORD-90045', 12500.0, 25000.0, 'DUPLICATE_REFUND', 'CRITICAL', 'UNRESOLVED'),
    ('REC-FEE-9003', 'TXN-2026-100088', 'ORD-90088', 85000.0, 81600.0, 'FEE_MISMATCH', 'MEDIUM', 'UNRESOLVED');
  `);

  console.log('[Seed] Synthetic data generated successfully.');
}
