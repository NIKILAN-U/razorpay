import React from 'react';
import { Sparkles, Eye, TrendingUp, ShieldAlert, CheckCircle, ArrowRight } from 'lucide-react';

interface AIInsightsProps {
  onOpenApproval: (rec: any) => void;
}

export const AIInsights: React.FC<AIInsightsProps> = ({ onOpenApproval }) => {
  const steps = [
    {
      stage: '1. OBSERVE',
      title: 'Ledger Data & Signal Ingestion',
      icon: Eye,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10 border-blue-500/20',
      description: 'Continuous real-time ingestion of 100k+ transactions, customer device fingerprints, NPCI gateway responses, and bank settlement files.'
    },
    {
      stage: '2. PREDICT',
      title: 'XGBoost & Time-Series Forecasting',
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10 border-purple-500/20',
      description: 'Multi-dimensional risk classification (0-100), 30-day cashflow forecast with 95% confidence corridor, and Smart Retry probability estimators.'
    },
    {
      stage: '3. RECOMMEND',
      title: 'Actionable Intelligence & XAI',
      icon: Sparkles,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
      description: 'Human-readable explanations for revenue drops, merchant risk surges, and specific payment retry window recommendations.'
    },
    {
      stage: '4. CONTROL',
      title: 'Fintech Safety Policy & Approval',
      icon: ShieldAlert,
      color: 'text-rose-400',
      bgColor: 'bg-rose-500/10 border-rose-500/20',
      description: 'Strict policy engine preventing direct LLM execution. Sensitive financial actions require human approval with immutable audit logs.'
    }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-[#1E2638] pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          Nikilan AI Intelligence Hub
        </h2>
        <p className="text-xs text-slate-400">The 4-layer autonomous financial control paradigm: OBSERVE → PREDICT → RECOMMEND → CONTROL.</p>
      </div>

      {/* 4-Layer Process Workflow Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={idx} className={`glass-panel p-4 rounded-xl border ${step.bgColor} space-y-2 relative`}>
              <div className="flex justify-between items-center">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${step.color}`}>{step.stage}</span>
                <Icon className={`w-4 h-4 ${step.color}`} />
              </div>
              <h3 className="font-bold text-sm text-slate-100">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
            </div>
          );
        })}
      </div>

      {/* Executive AI Insights & Recommended Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-[#1E2638] space-y-4">
          <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            Today's AI Executive Financial Diagnosis
          </h3>

          <div className="space-y-3 text-xs">
            <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl space-y-1">
              <span className="font-bold text-blue-400">FINANCIAL HEALTH: OPTIMAL</span>
              <p className="text-slate-300">Total GMV tracking at ₹14.2 Cr (+12.4% vs baseline). Net gateway margin performing at steady 1.8% gross capture.</p>
            </div>

            <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl space-y-1">
              <span className="font-bold text-amber-400">RISK HEALTH: MODERATE ALERT</span>
              <p className="text-slate-300">Average system risk score is 18.5/100. 3 high-velocity transactions flagged for DEV-FRAUD-X9 device cluster link.</p>
            </div>

            <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl space-y-1">
              <span className="font-bold text-emerald-400">REVENUE HEALTH: HIGH RECOVERY POTENTIAL</span>
              <p className="text-slate-300">Revenue at risk is ₹23.0 Lakh, with ₹15.0 Lakh estimated recoverable via UPI NPCI peak routing realignment.</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-[#1E2638] space-y-4">
          <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Top Prioritized Action Recommendations
          </h3>

          <div className="space-y-3 text-xs">
            <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-100">1. Investigate UPI Failure Increase</p>
                <p className="text-slate-400 text-[11px]">NPCI evening timeout impact: ₹4.8 Lakh loss. Confidence: 92%</p>
              </div>
              <button className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded font-semibold text-xs cursor-pointer">
                Execute Routing
              </button>
            </div>

            <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-100">2. Review Merchant MERCH-1007</p>
                <p className="text-slate-400 text-[11px]">Chargebacks surge +31%. Risk Score: 87/100</p>
              </div>
              <button 
                onClick={() => onOpenApproval({
                  id: 'REC-101',
                  target_entity: 'MERCHANT',
                  target_id: 'MERCH-1007',
                  recommended_action: 'HOLD',
                  problem: 'Chargeback surge 31% on MERCH-1007',
                  confidence: 0.94,
                  model_version: 'risk-xgb-v4.2'
                })}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded font-semibold text-xs cursor-pointer"
              >
                Human Approval
              </button>
            </div>

            <div className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-100">3. Reconcile Settlement Batch #SETT-08</p>
                <p className="text-slate-400 text-[11px]">Discrepancy: ₹1,48,500 mismatch detected</p>
              </div>
              <button className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded font-semibold text-xs cursor-pointer">
                Reconcile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
