import { runQuery, getRows, getRow } from '../config/db';

export interface ReconciliationIssue {
  id: string;
  transactionId: string;
  orderId: string;
  expectedAmount: number;
  actualAmount: number;
  discrepancyType: 'MISSING_TX' | 'AMOUNT_MISMATCH' | 'SETTLEMENT_SHORTFALL' | 'DUPLICATE_REFUND' | 'FEE_MISMATCH';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  status: string;
}

export class ReconciliationService {
  /**
   * Run full AI-assisted financial reconciliation audit across ledger tables
   */
  static async runReconciliation(): Promise<ReconciliationIssue[]> {
    const issues: ReconciliationIssue[] = [];

    // 1. Check Settlement vs Transaction totals mismatch
    const settlementDiscrepancies = await getRows<any>(`
      SELECT s.id as settlement_id, s.merchant_id, s.gross_amount, 
             COALESCE(SUM(t.amount), 0) as actual_tx_total
      FROM settlements s
      LEFT JOIN transactions t ON t.merchant_id = s.merchant_id AND t.status = 'SUCCESS'
      GROUP BY s.id
      HAVING ABS(s.gross_amount - actual_tx_total) > 1000
    `);

    for (const item of settlementDiscrepancies) {
      const diff = Math.abs(item.gross_amount - item.actual_tx_total);
      const severity = diff > 50000 ? 'CRITICAL' : diff > 10000 ? 'HIGH' : 'MEDIUM';
      const issueId = `REC-SETT-${item.settlement_id}`;
      
      await runQuery(`
        INSERT OR REPLACE INTO reconciliation_records (
          id, transaction_id, order_id, expected_amount, actual_amount,
          discrepancy_type, severity, status, created_at
        ) VALUES (?, ?, ?, ?, ?, 'SETTLEMENT_SHORTFALL', ?, 'UNRESOLVED', CURRENT_TIMESTAMP)
      `, [issueId, item.settlement_id, item.merchant_id, item.gross_amount, item.actual_tx_total, severity]);

      issues.push({
        id: issueId,
        transactionId: item.settlement_id,
        orderId: item.merchant_id,
        expectedAmount: item.gross_amount,
        actualAmount: item.actual_tx_total,
        discrepancyType: 'SETTLEMENT_SHORTFALL',
        severity,
        description: `Settlement gross amount (₹${item.gross_amount}) differs from recorded transactions (₹${item.actual_tx_total}) by ₹${diff}.`,
        status: 'UNRESOLVED'
      });
    }

    // 2. Check Refund mismatch (Refund > Transaction amount)
    const refundDiscrepancies = await getRows<any>(`
      SELECT r.id as refund_id, r.transaction_id, r.amount as refund_amount, t.amount as tx_amount, t.order_id
      FROM refunds r
      JOIN transactions t ON t.id = r.transaction_id
      WHERE r.amount > t.amount
    `);

    for (const r of refundDiscrepancies) {
      const issueId = `REC-REF-${r.refund_id}`;
      await runQuery(`
        INSERT OR REPLACE INTO reconciliation_records (
          id, transaction_id, order_id, expected_amount, actual_amount,
          discrepancy_type, severity, status, created_at
        ) VALUES (?, ?, ?, ?, ?, 'DUPLICATE_REFUND', 'CRITICAL', 'UNRESOLVED', CURRENT_TIMESTAMP)
      `, [issueId, r.transaction_id, r.order_id, r.tx_amount, r.refund_amount]);

      issues.push({
        id: issueId,
        transactionId: r.transaction_id,
        orderId: r.order_id,
        expectedAmount: r.tx_amount,
        actualAmount: r.refund_amount,
        discrepancyType: 'DUPLICATE_REFUND',
        severity: 'CRITICAL',
        description: `Refund amount (₹${r.refund_amount}) exceeds original transaction capture (₹${r.tx_amount}).`,
        status: 'UNRESOLVED'
      });
    }

    // Fetch existing records from database if no new issues generated
    const existing = await getRows<any>(`SELECT * FROM reconciliation_records ORDER BY created_at DESC LIMIT 30`);
    if (existing.length > 0) {
      const dbMapped = existing.map(rec => ({
        id: rec.id,
        transactionId: rec.transaction_id,
        orderId: rec.order_id,
        expectedAmount: rec.expected_amount,
        actualAmount: rec.actual_amount,
        discrepancyType: rec.discrepancy_type,
        severity: rec.severity,
        description: `${rec.discrepancy_type} detected between ledger and gateway settlements. Expected ₹${rec.expected_amount}, Actual ₹${rec.actual_amount}`,
        status: rec.status
      }));

      // Combine dynamic issues and stored records seamlessly
      const combinedMap = new Map<string, ReconciliationIssue>();
      [...dbMapped, ...issues].forEach(item => combinedMap.set(item.id, item));
      return Array.from(combinedMap.values());
    }

    return issues;
  }
}
