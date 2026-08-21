import { Request, Response, Router } from 'express';
import { LedgerService } from '../services/ledgerService';
import { PolicyEngine } from '../services/policyEngine';
import { ReconciliationService } from '../services/reconciliationService';
import { MLClient } from '../services/mlClient';
import { getRows, getRow, runQuery } from '../config/db';

export const apiRouter = Router();

// ==========================================
// 1. AI FINANCE TRACKER ENDPOINTS
// ==========================================

apiRouter.get('/finance/overview', async (req: Request, res: Response) => {
  try {
    const data = await LedgerService.getFinancialOverview();
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

apiRouter.get('/finance/cashflow-forecast', async (req: Request, res: Response) => {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const forecast = await MLClient.getForecast(days);
    res.json({ success: true, data: forecast });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

apiRouter.get('/finance/reconciliation', async (req: Request, res: Response) => {
  try {
    const issues = await ReconciliationService.runReconciliation();
    res.json({ success: true, count: issues.length, data: issues });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 2. AI RISK MANAGER ENDPOINTS
// ==========================================

apiRouter.get('/risk/overview', async (req: Request, res: Response) => {
  try {
    const riskStats = await getRow<any>(`
      SELECT 
        AVG(risk_score) as avg_risk,
        SUM(CASE WHEN risk_level = 'CRITICAL' THEN 1 ELSE 0 END) as critical_count,
        SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as high_count,
        SUM(CASE WHEN risk_level = 'MEDIUM' THEN 1 ELSE 0 END) as medium_count,
        SUM(CASE WHEN risk_level = 'LOW' THEN 1 ELSE 0 END) as low_count
      FROM transactions
    `);

    const pendingReviews = await getRows<any>(`
      SELECT * FROM ai_recommendations WHERE status = 'PENDING' ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      data: {
        averageRiskScore: parseFloat((riskStats?.avg_risk || 18.5).toFixed(1)),
        criticalCount: riskStats?.critical_count || 0,
        highCount: riskStats?.high_count || 0,
        mediumCount: riskStats?.medium_count || 0,
        lowCount: riskStats?.low_count || 0,
        pendingManualReviews: pendingReviews
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

apiRouter.post('/risk/evaluate', async (req: Request, res: Response) => {
  try {
    const result = await MLClient.evaluateRisk(req.body);
    
    // If high risk, submit to policy engine for human approval workflow
    if (result.riskScore >= 80) {
      await PolicyEngine.submitRecommendation({
        userId: req.body.userId || 'SYSTEM_EVENT',
        userRole: 'SYSTEM',
        actionType: 'MANUAL_REVIEW',
        targetEntity: 'TRANSACTION',
        targetId: req.body.transactionId || `TX-${Date.now()}`,
        amount: req.body.amount || 0,
        riskScore: result.riskScore,
        reason: result.reasons.join(', '),
        modelVersion: result.modelVersion,
        confidence: result.confidence
      });
    }

    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Fraud Ring Graph Visualization Endpoint
apiRouter.get('/risk/fraud-graph', async (req: Request, res: Response) => {
  try {
    const relationships = await getRows<any>(`SELECT * FROM fraud_relationships LIMIT 100`);
    
    // Transform into Nodes and Edges format for UI visualization
    const nodesMap = new Map<string, { id: string, label: string, type: string }>();
    const edges: any[] = [];

    relationships.forEach((rel) => {
      if (!nodesMap.has(rel.source_id)) {
        nodesMap.set(rel.source_id, { id: rel.source_id, label: `${rel.source_type}:${rel.source_id}`, type: rel.source_type });
      }
      if (!nodesMap.has(rel.target_id)) {
        nodesMap.set(rel.target_id, { id: rel.target_id, label: `${rel.target_type}:${rel.target_id}`, type: rel.target_type });
      }
      edges.push({
        id: rel.id,
        source: rel.source_id,
        target: rel.target_id,
        relation: rel.relation_type,
        weight: rel.weight
      });
    });

    res.json({
      success: true,
      data: {
        nodes: Array.from(nodesMap.values()),
        edges
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 3. AI REVENUE CONTROLLER ENDPOINTS
// ==========================================

apiRouter.get('/revenue/overview', async (req: Request, res: Response) => {
  try {
    const overview = await LedgerService.getFinancialOverview();
    const leakage = await getRows<any>(`
      SELECT payment_method, COUNT(*) as failed_count, SUM(amount) as lost_revenue
      FROM transactions WHERE status = 'FAILED'
      GROUP BY payment_method
    `);

    res.json({
      success: true,
      data: {
        revenueAtRisk: overview.revenueAtRisk,
        recoverableRevenue: parseFloat((overview.revenueAtRisk * 0.65).toFixed(2)),
        leakageByMethod: leakage,
        smartRetryOpportunities: [
          { id: 'RETRY-01', customerName: 'Rahul Verma', amount: 8500, instrument: 'UPI', failureReason: 'Bank Server Timeout', retryProbability: 0.88, recommendedTime: 'Retry after 10 min' },
          { id: 'RETRY-02', customerName: 'Priya Sharma', amount: 45000, instrument: 'CARD', failureReason: 'Network Latency', retryProbability: 0.74, recommendedTime: 'Retry via UPI link' },
          { id: 'RETRY-03', customerName: 'Apex Merchants', amount: 120000, instrument: 'NETBANKING', failureReason: 'Session Expired', retryProbability: 0.92, recommendedTime: 'Immediate retry' }
        ]
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 4. HUMAN APPROVAL & AUDIT LOG ENDPOINTS
// ==========================================

apiRouter.post('/actions/approve', async (req: Request, res: Response) => {
  try {
    const { recommendationId, approverId, approverRole, decision, reason } = req.body;
    const result = await PolicyEngine.processHumanApproval(
      recommendationId,
      approverId || 'SUPER_ADMIN_01',
      approverRole || 'SUPER_ADMIN',
      decision,
      reason || 'Approved after human verification.'
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

apiRouter.get('/audit-logs', async (req: Request, res: Response) => {
  try {
    const logs = await getRows<any>(`SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100`);
    res.json({ success: true, data: logs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 5. RAG AI ASSISTANT ENDPOINT
// ==========================================

apiRouter.post('/assistant/query', async (req: Request, res: Response) => {
  try {
    const { query, userId, role } = req.body;
    const response = await MLClient.askAssistant(query, userId || 'USER_01', role || 'FINANCE_ADMIN');
    res.json({ success: true, data: response });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});
