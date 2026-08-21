import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../nikilan_payment.sqlite');

// Ensure database file directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new sqlite3.Database(dbPath);

export const runQuery = (sql: string, params: any[] = []): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

export const getRow = <T = any>(sql: string, params: any[] = []): Promise<T | undefined> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row as T);
    });
  });
};

export const getRows = <T = any>(sql: string, params: any[] = []): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows as T[]);
    });
  });
};

export async function initDatabase() {
  console.log('[Database] Initializing Nikilan Payment Ledger Database...');
  
  await runQuery(`PRAGMA foreign_keys = ON;`);

  // 1. Users & Roles
  await runQuery(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL DEFAULT 'VIEWER',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Merchants
  await runQuery(`
    CREATE TABLE IF NOT EXISTS merchants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      category TEXT NOT NULL,
      verification_status TEXT DEFAULT 'VERIFIED',
      health_score REAL DEFAULT 85.0,
      risk_category TEXT DEFAULT 'LOW',
      total_volume REAL DEFAULT 0.0,
      refund_rate REAL DEFAULT 0.0,
      chargeback_rate REAL DEFAULT 0.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 3. Customers
  await runQuery(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      location TEXT NOT NULL,
      risk_score REAL DEFAULT 15.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 4. Ledger Financial Transactions
  await runQuery(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      merchant_id TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT DEFAULT 'INR',
      status TEXT NOT NULL, -- SUCCESS, FAILED, PENDING, REFUNDED
      payment_method TEXT NOT NULL, -- UPI, CARD, NETBANKING, WALLET
      failure_reason TEXT,
      device_id TEXT NOT NULL,
      ip_address TEXT NOT NULL,
      location TEXT NOT NULL,
      gateway_fee REAL DEFAULT 0.0,
      merchant_fee REAL DEFAULT 0.0,
      tax REAL DEFAULT 0.0,
      net_amount REAL DEFAULT 0.0,
      risk_score REAL DEFAULT 0.0,
      risk_level TEXT DEFAULT 'LOW',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (merchant_id) REFERENCES merchants(id),
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );
  `);

  // 5. Refunds & Chargebacks
  await runQuery(`
    CREATE TABLE IF NOT EXISTS refunds (
      id TEXT PRIMARY KEY,
      transaction_id TEXT NOT NULL,
      merchant_id TEXT NOT NULL,
      amount REAL NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'PROCESSED',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id)
    );
  `);

  await runQuery(`
    CREATE TABLE IF NOT EXISTS chargebacks (
      id TEXT PRIMARY KEY,
      transaction_id TEXT NOT NULL,
      merchant_id TEXT NOT NULL,
      amount REAL NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'OPEN',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id)
    );
  `);

  // 6. Settlements & Payouts
  await runQuery(`
    CREATE TABLE IF NOT EXISTS settlements (
      id TEXT PRIMARY KEY,
      merchant_id TEXT NOT NULL,
      gross_amount REAL NOT NULL,
      fees REAL NOT NULL,
      net_settlement REAL NOT NULL,
      status TEXT DEFAULT 'COMPLETED', -- COMPLETED, PENDING, MISMATCH
      bank_reference TEXT,
      settlement_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (merchant_id) REFERENCES merchants(id)
    );
  `);

  // 7. Graph-based Fraud Network Relationships
  await runQuery(`
    CREATE TABLE IF NOT EXISTS fraud_relationships (
      id TEXT PRIMARY KEY,
      source_type TEXT NOT NULL, -- CUSTOMER, MERCHANT, DEVICE, IP, UPI, BANK
      source_id TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      relation_type TEXT NOT NULL, -- SHARED_DEVICE, SHARED_IP, RAPID_TRANSFER, SUSPICIOUS_LINK
      weight REAL DEFAULT 1.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 8. AI Alerts
  await runQuery(`
    CREATE TABLE IF NOT EXISTS ai_alerts (
      id TEXT PRIMARY KEY,
      module TEXT NOT NULL, -- FINANCE, RISK, REVENUE, SECURITY
      severity TEXT NOT NULL, -- LOW, MEDIUM, HIGH, CRITICAL
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      impact_amount REAL DEFAULT 0.0,
      confidence REAL DEFAULT 0.9,
      status TEXT DEFAULT 'ACTIVE', -- ACTIVE, ACKNOWLEDGED, RESOLVED
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 9. AI Action & Recommendation Queue with Human-in-the-Loop
  await runQuery(`
    CREATE TABLE IF NOT EXISTS ai_recommendations (
      id TEXT PRIMARY KEY,
      alert_id TEXT,
      module TEXT NOT NULL,
      problem TEXT NOT NULL,
      cause TEXT NOT NULL,
      impact TEXT NOT NULL,
      confidence REAL NOT NULL,
      recommended_action TEXT NOT NULL,
      target_entity TEXT NOT NULL,
      target_id TEXT NOT NULL,
      requires_approval INTEGER DEFAULT 1,
      status TEXT DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, EXECUTED
      model_version TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 10. Immutable Audit Trail
  await runQuery(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      reason TEXT NOT NULL,
      model_version TEXT,
      prediction TEXT,
      confidence REAL,
      policy_decision TEXT NOT NULL,
      approval_status TEXT NOT NULL,
      action_result TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 11. Reconciliation Records
  await runQuery(`
    CREATE TABLE IF NOT EXISTS reconciliation_records (
      id TEXT PRIMARY KEY,
      transaction_id TEXT NOT NULL,
      order_id TEXT NOT NULL,
      expected_amount REAL NOT NULL,
      actual_amount REAL NOT NULL,
      discrepancy_type TEXT NOT NULL, -- MISSING_TX, AMOUNT_MISMATCH, SETTLEMENT_SHORTFALL, DUPLICATE
      severity TEXT NOT NULL, -- LOW, MEDIUM, HIGH, CRITICAL
      status TEXT DEFAULT 'UNRESOLVED',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 12. AI Models Registry & Metrics
  await runQuery(`
    CREATE TABLE IF NOT EXISTS model_versions (
      id TEXT PRIMARY KEY,
      model_name TEXT NOT NULL,
      version TEXT NOT NULL,
      accuracy REAL,
      precision_val REAL,
      recall_val REAL,
      f1_score REAL,
      roc_auc REAL,
      status TEXT DEFAULT 'ACTIVE',
      trained_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('[Database] Database tables initialized successfully.');
}
