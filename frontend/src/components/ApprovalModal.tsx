import React, { useState } from 'react';
import { ShieldAlert, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface ApprovalModalProps {
  isOpen: boolean;
  recommendation: any;
  currentRole: string;
  onClose: () => void;
  onConfirm: (decision: 'APPROVE' | 'REJECT', reason: string) => void;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({
  isOpen,
  recommendation,
  currentRole,
  onClose,
  onConfirm
}) => {
  const [reason, setReason] = useState('');
  if (!isOpen || !recommendation) return null;

  const canApprove = ['SUPER_ADMIN', 'RISK_MANAGER'].includes(currentRole);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#121722] border border-[#1E2638] rounded-2xl w-full max-w-lg shadow-2xl p-6 relative overflow-hidden">
        <div className="flex items-center space-x-3 border-b border-[#1E2638] pb-4 mb-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-base">Human Approval Verification</h3>
            <p className="text-xs text-slate-400">Fintech Safety Policy Triggered • Action ID: {recommendation.id}</p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Target Entity:</span>
              <span className="font-semibold text-slate-200">{recommendation.target_entity} ({recommendation.target_id})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Recommended Action:</span>
              <span className="font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">{recommendation.recommended_action}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">AI Model & Version:</span>
              <span className="text-blue-400">{recommendation.model_version} (Confidence: {(recommendation.confidence * 100).toFixed(0)}%)</span>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">AI Problem & Diagnosis:</label>
            <p className="text-slate-300 bg-[#0B0E14] p-2.5 rounded-lg border border-[#1E2638]">{recommendation.problem}</p>
          </div>

          {!canApprove && (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-3 rounded-xl flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Your current role ({currentRole}) does not have permission to execute this financial action. Requires SUPER_ADMIN or RISK_MANAGER.</span>
            </div>
          )}

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Audit Trail Reason / Justification Note *</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a mandatory reason for the immutable audit log..."
              className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-xl p-2.5 text-slate-200 text-xs outline-none focus:border-blue-500 h-20 resize-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t border-[#1E2638]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200 font-medium text-xs"
          >
            Cancel
          </button>
          <button
            disabled={!canApprove || !reason.trim()}
            onClick={() => onConfirm('REJECT', reason)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 font-medium text-xs disabled:opacity-40 cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span>Reject Action</span>
          </button>
          <button
            disabled={!canApprove || !reason.trim()}
            onClick={() => onConfirm('APPROVE', reason)}
            className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/20 disabled:opacity-40 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Approve & Execute</span>
          </button>
        </div>
      </div>
    </div>
  );
};
