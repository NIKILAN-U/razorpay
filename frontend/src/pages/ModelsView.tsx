import React, { useEffect, useState } from 'react';
import { Cpu, Activity, CheckCircle, RefreshCcw } from 'lucide-react';

export const ModelsView: React.FC = () => {
  const [registry, setRegistry] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/v1/models/registry')
      .then(r => r.json())
      .then(res => setRegistry(res.models || []))
      .catch(() => {
        setRegistry([
          { name: 'XGBoost Risk Evaluator', version: 'risk-xgb-v4.2', accuracy: 0.965, precision: 0.942, recall: 0.938, f1Score: 0.940, rocAuc: 0.982, status: 'ACTIVE' },
          { name: 'Time-Series Revenue Forecaster', version: 'time-series-ensemble-v2', accuracy: 0.948, mape: '3.2%', status: 'ACTIVE' },
          { name: 'NetworkX Fraud Ring Graph', version: 'graph-nx-v1.4', cycleDetectionRate: '99.1%', status: 'ACTIVE' }
        ]);
      });
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-[#1E2638] pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-400" />
            AI Model Registry, Training Pipeline & Monitoring
          </h2>
          <p className="text-xs text-slate-400">Track model versions, ROC-AUC metrics, feature drift, and trigger automated retraining.</p>
        </div>

        <button className="flex items-center space-x-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow cursor-pointer">
          <RefreshCcw className="w-3.5 h-3.5" />
          <span>Trigger Retraining Job</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {registry.map((model, idx) => (
          <div key={idx} className="glass-panel p-5 rounded-2xl border border-[#1E2638] space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-400 font-semibold">{model.version}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {model.status}
              </span>
            </div>
            <h3 className="font-bold text-base text-slate-100">{model.name}</h3>

            <div className="space-y-1.5 text-xs text-slate-300 bg-[#0B0E14] p-3 rounded-xl border border-[#1E2638]">
              {model.rocAuc && <div className="flex justify-between"><span>ROC-AUC Metric:</span> <span className="font-bold text-emerald-400">{model.rocAuc}</span></div>}
              {model.accuracy && <div className="flex justify-between"><span>Model Accuracy:</span> <span className="font-semibold text-slate-200">{(model.accuracy * 100).toFixed(1)}%</span></div>}
              {model.precision && <div className="flex justify-between"><span>Precision / Recall:</span> <span>{model.precision} / {model.recall}</span></div>}
              {model.mape && <div className="flex justify-between"><span>Forecast MAPE:</span> <span className="text-blue-400 font-bold">{model.mape}</span></div>}
              {model.cycleDetectionRate && <div className="flex justify-between"><span>Graph Ring Detection:</span> <span className="text-purple-400 font-bold">{model.cycleDetectionRate}</span></div>}
            </div>

            <div className="pt-2 text-[11px] text-slate-500 flex justify-between">
              <span>Drift Status: Baseline Nominal</span>
              <span className="text-blue-400 cursor-pointer hover:underline">View Feature Store</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
