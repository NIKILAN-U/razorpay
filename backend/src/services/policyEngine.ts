import { runQuery, getRow, getRows } from '../config/db';
import { LedgerService } from './ledgerService';

export interface ActionRequest {
  userId: string;
  userRole: string;
  recommendationId?: string;
  actionType: 'ALLOW' | 'MONITOR' | 'STEP_UP' | 'MANUAL_REVIEW' | 'HOLD' | 'BLOCK' | 'RETRY_PAYMENT' | 'RECONCILE_SETTLEMENT';
  targetEntity: 'TRANSACTION' | 'MERCHANT' | 'CUSTOMER' | 'SETTLEMENT';
  targetId: string;
  amount?: number;
  riskScore: number;
  reason: string;
  modelVersion: string;
  confidence: number;
}

export class PolicyEngine {
  /**
   * Evaluate financial action against safety policy rules
   */
  static evaluatePolicy(req: ActionRequest): { 
    approved: boolean; 
    requiresHumanApproval: boolean; 
    policyDecision: string;
    message: string;
  } {
    // Safety Rule 1: High risk (> 80) or High value (> 1,00,000 INR) MUST go to human approval
    const isHighRisk = req.riskScore >= 80;
    const isHighValue = (req.amount || 0) >= 100000;
    const isBlockingOrHolding = req.actionType === 'BLOCK' || req.actionType === 'HOLD';

    if (isHighRisk || isHighValue || isBlockingOrHolding) {
      // Permission check: Viewer / Analyst cannot approve high-risk actions
      if (['VIEWER', 'ANALYST'].includes(req.userRole)) {
        return {
          approved: false,
          requiresHumanApproval: true,
          policyDecision: 'DENIED_INSUFFICIENT_PERMISSIONS',
          message: 'Action requires SUPER_ADMIN or RISK_MANAGER approval due to high risk/value policy.'
        };
      }

      return {
        approved: false,
        requiresHumanApproval: true,
        policyDecision: 'SENT_TO_HUMAN_APPROVAL',
        message: 'Action policy triggered: High risk score or high financial value requires human verification.'
      };
    }

    // Standard low/medium risk bounded automation
    return {
      approved: true,
      requiresHumanApproval: false,
      policyDecision: 'AUTO_APPROVED_BOUNDED_POLICY',
      message: 'Action satisfied bounded policy criteria and was executed automatically.'
    };
  }

  /**
   * Submit an AI recommendation for approval or bounded execution
   */
  static async submitRecommendation(req: ActionRequest) {
    const evaluation = this.evaluatePolicy(req);
    const recId = req.recommendationId || `REC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const status = evaluation.requiresHumanApproval ? 'PENDING' : 'APPROVED';

    await runQuery(`
      INSERT OR REPLACE INTO ai_recommendations (
        id, module, problem, cause, impact, confidence, recommended_action,
        target_entity, target_id, requires_approval, status, model_version, created_at
      ) VALUES (?, 'RISK', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `, [
      recId,
      req.reason,
      `Detected risk score ${req.riskScore}/100`,
      `Potential impact: ₹${req.amount || 0}`,
      req.confidence,
      req.actionType,
      req.targetEntity,
      req.targetId,
      evaluation.requiresHumanApproval ? 1 : 0,
      status,
      req.modelVersion
    ]);

    // Log the policy evaluation in immutable audit log
    await LedgerService.logAudit({
      userId: req.userId,
      action: `RECOMMENDATION_SUBMITTED_${req.actionType}`,
      reason: req.reason,
      modelVersion: req.modelVersion,
      prediction: `Risk Score ${req.riskScore}/100`,
      confidence: req.confidence,
      policyDecision: evaluation.policyDecision,
      approvalStatus: evaluation.requiresHumanApproval ? 'PENDING' : 'AUTO_EXECUTED',
      actionResult: evaluation.message
    });

    return {
      recommendationId: recId,
      status,
      evaluation
    };
  }

  /**
   * Process human approval / rejection for a pending financial action
   */
  static async processHumanApproval(
    recommendationId: string,
    approverId: string,
    approverRole: string,
    decision: 'APPROVE' | 'REJECT',
    reason: string
  ) {
    const rec = await getRow<any>(`SELECT * FROM ai_recommendations WHERE id = ?`, [recommendationId]);
    if (!rec) {
      throw new Error(`Recommendation ${recommendationId} not found.`);
    }

    if (['VIEWER', 'ANALYST', 'SUPPORT'].includes(approverRole)) {
      throw new Error(`Role ${approverRole} is not authorized to approve financial actions.`);
    }

    const newStatus = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    await runQuery(`UPDATE ai_recommendations SET status = ? WHERE id = ?`, [newStatus, recommendationId]);

    // Execute target action if approved
    let actionResult = `Action ${rec.recommended_action} on ${rec.target_entity} ${rec.target_id} set to ${newStatus}`;
    
    if (decision === 'APPROVE' && rec.recommended_action === 'BLOCK') {
      if (rec.target_entity === 'TRANSACTION') {
        await runQuery(`UPDATE transactions SET status = 'BLOCKED' WHERE id = ?`, [rec.target_id]);
      } else if (rec.target_entity === 'MERCHANT') {
        await runQuery(`UPDATE merchants SET health_score = 10, risk_category = 'CRITICAL' WHERE id = ?`, [rec.target_id]);
      }
    }

    // Log in Immutable Audit Log
    await LedgerService.logAudit({
      userId: approverId,
      action: `HUMAN_${decision}_${rec.recommended_action}`,
      reason,
      modelVersion: rec.model_version,
      prediction: rec.problem,
      confidence: rec.confidence,
      policyDecision: `HUMAN_${decision}`,
      approvalStatus: newStatus as any,
      actionResult
    });

    return {
      recommendationId,
      status: newStatus,
      approvedBy: approverId,
      actionResult
    };
  }
}
