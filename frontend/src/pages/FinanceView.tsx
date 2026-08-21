import React, { useEffect, useState } from 'react';
import { TrendingUp, RefreshCw, AlertTriangle, ArrowUpRight, DollarSign, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

export const FinanceView: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [reconciledIssues, setReconciledIssues] = useState<any[]>([]);
  const [forecastDays, setForecastDays] = useState(30);

  useEffect(() => {
    fetch('/api/v1/finance/overview').then(r => r.json()).then(res => setOverview(res.data));
    fetch(`/api/v1/finance/cashflow-forecast?days=${forecastDays}`).then(r => r.json()).then(res => setForecast(res.data));
    fetch('/api/v1/finance/reconciliation').then(r => r.json()).then(res => setReconciledIssues(res.data || []));
  }, [forecastDays]);

  const forecastData = [
    { day: 'Day 1', cash: (forecast?.projectedCash || 124000000) * 0.96, lower: (forecast?.projectedCash || 124000000) * 0.90, upper: (forecast?.projectedCash || 124000000) * 1.02 },
    { day: 'Day 7', cash: (forecast?.projectedCash || 124000000) * 0.98, lower: (forecast?.projectedCash || 124000000) * 0.92, upper: (forecast?.projectedCash || 124000000) * 1.04 },
    { day: 'Day 15', cash: forecast?.projectedCash || 124000000, lower: (forecast?.confidenceInterval?.lowerBound || 116000000), upper: (forecast?.confidenceInterval?.upperBound || 132000000) },
    { day: `Day ${forecastDays}`, cash: (forecast?.projectedCash || 124000000) * 1.05, lower: (forecast?.projectedCash || 124000000) * 0.97, upper: (forecast?.projectedCash || 124000000) * 1.12 }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-[#1E2638] pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            AI Finance Tracker & Cashflow Intelligence
          </h2>
          <p className="text-xs text-slate-400">Automated financial tracking, ledger balance, expected payouts, and cashflow forecasting.</p>
        </div>

        <div className="flex space-x-2 bg-[#121722] p-1 rounded-xl border border-[#1E2638]">
          {[1, 7, 30, 90].map(days => (
            <button
              key={days}
              onClick={() => setForecastDays(days)}
              className={`px-3 py-1 text-xs rounded-lg font-semibold transition-all ${
                forecastDays === days ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {days}-Day Forecast
            </button>
          ))}
        </div>
      </div>

      {/* Cashflow Forecasting Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-[#1E2638] grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-100">Projected Cashflow & 95% Confidence Corridor</h3>
              <p className="text-xs text-slate-400">Horizon: {forecastDays} Days • Model: {forecast?.modelVersion || 'time-series-ensemble-v2'}</p>
            </div>
            <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 font-bold">
              Range: {forecast?.formattedRange || '₹11.6 Cr - ₹13.2 Cr'}
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData}>
                <defs>
                  <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} tickFormatter={(v) => `₹${(v/10000000).toFixed(1)}Cr`} />
                <Tooltip contentStyle={{ backgroundColor: '#121722', borderColor: '#1E2638', borderRadius: '12px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="upper" stroke="none" fill="#10B981" fillOpacity={0.1} />
                <Area type="monotone" dataKey="cash" stroke="#10B981" strokeWidth={2.5} fill="url(#forecastGrad)" />
                <Area type="monotone" dataKey="lower" stroke="none" fill="#0B0E14" fillOpacity={0.4} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0B0E14] border border-[#1E2638] p-4 rounded-xl flex flex-col justify-between">
          <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider">Projected Cash Balance Formula</h4>
          <div className="space-y-3 text-xs my-2">
            <div className="flex justify-between border-b border-[#1E2638] pb-1.5">
              <span className="text-slate-400">Current Cash Reserve</span>
              <span className="text-slate-200 font-semibold">₹12.00 Cr</span>
            </div>
            <div className="flex justify-between border-b border-[#1E2638] pb-1.5 text-emerald-400">
              <span>+ Expected Inflows</span>
              <span className="font-semibold">+₹{((forecast?.expectedInflows || 0) / 10000000).toFixed(2)} Cr</span>
            </div>
            <div className="flex justify-between border-b border-[#1E2638] pb-1.5 text-rose-400">
              <span>- Expected Outflows (Payouts)</span>
              <span className="font-semibold">-₹{((forecast?.expectedOutflows || 0) / 10000000).toFixed(2)} Cr</span>
            </div>
            <div className="flex justify-between pt-1 font-bold text-sm text-white">
              <span>= Projected Cash ({forecastDays}d)</span>
              <span className="text-emerald-400">₹{((forecast?.projectedCash || 0) / 10000000).toFixed(2)} Cr</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">Includes expected refunds, merchant payouts, gateway fees, and GST reserves.</p>
        </div>
      </div>

      {/* AI Reconciliation Issues Panel */}
      <div className="glass-panel p-5 rounded-2xl border border-[#1E2638]">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <RefreshCw className="w-4 h-4 text-blue-400" />
            <h3 className="font-bold text-sm text-slate-100">AI Financial Reconciliation Issues</h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">Auto-matched: Transactions ↔ Orders ↔ Refunds ↔ Settlements ↔ Bank Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-[#0B0E14] text-slate-400 text-[11px] uppercase border-b border-[#1E2638]">
              <tr>
                <th className="p-3">Issue ID</th>
                <th className="p-3">Discrepancy Type</th>
                <th className="p-3">Severity</th>
                <th className="p-3">Expected vs Actual</th>
                <th className="p-3">AI Description</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2638]">
              {reconciledIssues.map((issue) => (
                <tr key={issue.id} className="hover:bg-[#121722]/50">
                  <td className="p-3 font-mono text-blue-400">{issue.id}</td>
                  <td className="p-3 font-semibold">{issue.discrepancyType}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      issue.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      issue.severity === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {issue.severity}
                    </span>
                  </td>
                  <td className="p-3 font-semibold">
                    Expected: ₹{issue.expectedAmount.toLocaleString()} | Actual: ₹{issue.actualAmount.toLocaleString()}
                  </td>
                  <td className="p-3 text-slate-400 max-w-md">{issue.description}</td>
                  <td className="p-3 font-bold text-amber-400">{issue.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
