import React, { useEffect, useState } from 'react';
import { FileText, ShieldCheck, Lock } from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);

  const fetchLogs = () => {
    fetch('/api/v1/audit-logs')
      .then(r => r.json())
      .then(res => setLogs(res.data || []));
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-[#1E2638] pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            Immutable Financial & AI Decision Audit Trail
          </h2>
          <p className="text-xs text-slate-400">Cryptographically verifiable, ledger-backed append-only audit trail for compliance and safety auditability.</p>
        </div>
        <div className="flex items-center space-x-1.5 text-xs bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-500/20">
          <Lock className="w-3.5 h-3.5" />
          <span>Append-Only Ledger Active</span>
        </div>
      </div>

      <div className="glass-panel p-5 rounded-2xl border border-[#1E2638]">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-[#0B0E14] text-slate-400 text-[11px] uppercase border-b border-[#1E2638]">
              <tr>
                <th className="p-3">Audit ID</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3">User ID</th>
                <th className="p-3">Action</th>
                <th className="p-3">Model & Version</th>
                <th className="p-3">Policy Decision</th>
                <th className="p-3">Approval Status</th>
                <th className="p-3">Audit Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2638]">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#121722]/50">
                  <td className="p-3 font-mono text-blue-400">{log.id}</td>
                  <td className="p-3 text-slate-400 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="p-3 font-semibold text-slate-200">{log.user_id}</td>
                  <td className="p-3 font-bold text-purple-300">{log.action}</td>
                  <td className="p-3 text-slate-400">{log.model_version || 'N/A'} ({(log.confidence * 100).toFixed(0)}%)</td>
                  <td className="p-3 font-semibold text-blue-400">{log.policy_decision}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.approval_status === 'APPROVED' || log.approval_status === 'AUTO_EXECUTED'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : log.approval_status === 'PENDING'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {log.approval_status}
                    </span>
                  </td>
                  <td className="p-3 text-slate-400 max-w-xs truncate">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
