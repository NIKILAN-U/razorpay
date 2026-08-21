import React, { useEffect, useState } from 'react';
import { ShieldAlert, Network, AlertTriangle, CheckCircle, Eye, ShieldCheck, Zap } from 'lucide-react';
import { FraudGraphVisualizer } from '../components/FraudGraphVisualizer';

interface RiskViewProps {
  onOpenApproval: (rec: any) => void;
}

export const RiskView: React.FC<RiskViewProps> = ({ onOpenApproval }) => {
  const [riskOverview, setRiskOverview] = useState<any>(null);
  const [graphData, setGraphData] = useState<any>({ nodes: [], edges: [] });
  const [loading, setLoading] = useState(true);

  const fetchRiskData = async () => {
    try {
      const [overviewRes, graphRes] = await Promise.all([
        fetch('/api/v1/risk/overview').then(r => r.json()),
        fetch('/api/v1/risk/fraud-graph').then(r => r.json())
      ]);
      setRiskOverview(overviewRes.data);
      setGraphData(graphRes.data);
    } catch (err) {
      console.error('Error fetching risk data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskData();
    const interval = setInterval(fetchRiskData, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-[#1E2638] pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            AI Risk Manager & Multi-Dimensional Fraud Engine
          </h2>
          <p className="text-xs text-slate-400">Real-time XGBoost risk scoring (0-100), velocity anomaly detection, and graph entity relationships.</p>
        </div>
      </div>

      {/* Multi-Dimensional Risk Gauge Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-xl border border-[#1E2638]">
          <span className="text-xs text-slate-400 block mb-1">Average System Risk</span>
          <p className="text-2xl font-bold text-emerald-400">{riskOverview?.averageRiskScore || 18.5} / 100</p>
          <span className="text-[11px] text-slate-500">LOW Severity Baseline</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-rose-500/20 bg-rose-500/5">
          <span className="text-xs text-slate-400 block mb-1">Critical Risks (&gt; 80)</span>
          <p className="text-2xl font-bold text-rose-400">{riskOverview?.criticalCount || 3}</p>
          <span className="text-[11px] text-rose-400">Requires Manual Review</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">
          <span className="text-xs text-slate-400 block mb-1">High Risks (61-80)</span>
          <p className="text-2xl font-bold text-amber-400">{riskOverview?.highCount || 7}</p>
          <span className="text-[11px] text-amber-400">Step-Up Auth Triggered</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-blue-500/20">
          <span className="text-xs text-slate-400 block mb-1">Pending Human Approvals</span>
          <p className="text-2xl font-bold text-blue-400">{riskOverview?.pendingManualReviews?.length || 0}</p>
          <span className="text-[11px] text-slate-400">Policy Engine Queue</span>
        </div>
      </div>

      {/* Fraud Ring Graph & Velocity Anomaly Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FraudGraphVisualizer nodes={graphData.nodes} edges={graphData.edges} />
        </div>

        {/* Velocity Anomaly Cards */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1E2638] flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 border-b border-[#1E2638] pb-2 mb-3">
              <Zap className="w-4 h-4 text-amber-400" />
              <h3 className="font-bold text-sm text-slate-100">Velocity Anomaly Detector</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl space-y-1">
                <div className="flex justify-between font-bold text-rose-400">
                  <span>Sudden Amount Spike (24x)</span>
                  <span>Score: 91/100</span>
                </div>
                <p className="text-slate-300">Customer CUST-5011 initiated ₹2,50,000 transaction. Historical average is ₹3,200.</p>
              </div>

              <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl space-y-1">
                <div className="flex justify-between font-bold text-amber-400">
                  <span>Rapid Failure Velocity</span>
                  <span>Score: 78/100</span>
                </div>
                <p className="text-slate-300">Device DEV-FRAUD-X9 triggered 5 failed payment attempts in 4 minutes.</p>
              </div>

              <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl space-y-1">
                <div className="flex justify-between font-bold text-purple-400">
                  <span>Proxy Network Clustering</span>
                  <span>Score: 68/100</span>
                </div>
                <p className="text-slate-300">IP 192.168.10.45 linked to 3 distinct merchant accounts in under 1 hour.</p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1E2638] text-[11px] text-slate-400">
            Explainable AI (XAI): Model risk predictions explicitly itemize top contributing features.
          </div>
        </div>
      </div>

      {/* Manual Review Queue */}
      <div className="glass-panel p-5 rounded-2xl border border-[#1E2638]">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="font-bold text-sm text-slate-100">Manual Review Queue (Human-in-the-Loop)</h3>
            <p className="text-xs text-slate-400">High-risk recommendations awaiting human approval before policy execution.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-[#0B0E14] text-slate-400 text-[11px] uppercase border-b border-[#1E2638]">
              <tr>
                <th className="p-3">Rec ID</th>
                <th className="p-3">Target Entity</th>
                <th className="p-3">Recommended Action</th>
                <th className="p-3">Problem & Reasons</th>
                <th className="p-3">Confidence</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2638]">
              {riskOverview?.pendingManualReviews?.map((rec: any) => (
                <tr key={rec.id} className="hover:bg-[#121722]/50">
                  <td className="p-3 font-mono text-blue-400">{rec.id}</td>
                  <td className="p-3 font-semibold">{rec.target_entity} ({rec.target_id})</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                      {rec.recommended_action}
                    </span>
                  </td>
                  <td className="p-3 text-slate-300 max-w-md">{rec.problem}</td>
                  <td className="p-3 font-bold text-emerald-400">{(rec.confidence * 100).toFixed(0)}%</td>
                  <td className="p-3">
                    <button
                      onClick={() => onOpenApproval(rec)}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-xs shadow cursor-pointer"
                    >
                      Review & Approve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
