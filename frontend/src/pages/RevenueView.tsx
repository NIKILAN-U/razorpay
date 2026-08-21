import React, { useEffect, useState } from 'react';
import { DollarSign, Zap, ArrowUpRight, AlertCircle, RefreshCw, BarChart2 } from 'lucide-react';

export const RevenueView: React.FC = () => {
  const [revenueOverview, setRevenueOverview] = useState<any>(null);

  useEffect(() => {
    fetch('/api/v1/revenue/overview').then(r => r.json()).then(res => setRevenueOverview(res.data));
  }, []);

  const merchantIntelligence = [
    { name: 'Apex Retail E-Commerce', category: 'E-COMMERCE', revenue: 4200000, growth: 12.4, successRate: 94.2, refundRate: 2.1, risk: 'LOW', revenueAtRisk: 180000, opportunity: 110000 },
    { name: 'Velocity Gaming Zone', category: 'GAMING', revenue: 12500000, growth: -4.2, successRate: 88.5, refundRate: 8.4, risk: 'HIGH', revenueAtRisk: 850000, opportunity: 540000 },
    { name: 'CloudScale SaaS Solutions', category: 'SAAS', revenue: 8900000, growth: 18.2, successRate: 96.8, refundRate: 0.8, risk: 'LOW', revenueAtRisk: 120000, opportunity: 95000 },
    { name: 'SkyLine Travel & Tours', category: 'TRAVEL', revenue: 6400000, growth: 6.5, successRate: 91.4, refundRate: 3.5, risk: 'MEDIUM', revenueAtRisk: 340000, opportunity: 210000 }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b border-[#1E2638] pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-blue-400" />
            AI Revenue Controller & Smart Payment Recovery
          </h2>
          <p className="text-xs text-slate-400">Revenue leakage detection, Smart Retry ML recommendations, and Merchant Revenue Intelligence.</p>
        </div>
      </div>

      {/* Revenue at Risk & Recovery Opportunity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-rose-500/20 bg-rose-500/5">
          <span className="text-xs font-semibold text-rose-400 block mb-1">Live Metric: Revenue at Risk</span>
          <p className="text-3xl font-extrabold text-rose-400">
            ₹{((revenueOverview?.revenueAtRisk || 2300000) / 100000).toFixed(2)} Lakh
          </p>
          <p className="text-xs text-slate-400 mt-2">
            Formula: Failed payments + Checkout abandonment + Chargeback risk + Routing failure latency.
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
          <span className="text-xs font-semibold text-emerald-400 block mb-1">Estimated Recoverable Revenue</span>
          <p className="text-3xl font-extrabold text-emerald-400">
            ₹{((revenueOverview?.recoverableRevenue || 1500000) / 100000).toFixed(2)} Lakh
          </p>
          <p className="text-xs text-slate-400 mt-2">
            Estimated high-probability recovery via AI Smart Retry scheduling & instrument switching.
          </p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-blue-500/20">
          <span className="text-xs font-semibold text-blue-400 block mb-1">Top Leakage Cause</span>
          <p className="text-xl font-bold text-white mt-1">UPI Bank Server Latency</p>
          <p className="text-xs text-slate-400 mt-2">
            NPCI peak evening window timeout accounts for 64% of recoverable leakage.
          </p>
        </div>
      </div>

      {/* Smart Retry ML Recovery Opportunities */}
      <div className="glass-panel p-5 rounded-2xl border border-[#1E2638]">
        <div className="flex items-center space-x-2 border-b border-[#1E2638] pb-3 mb-4">
          <Zap className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="font-bold text-sm text-slate-100">AI Payment Recovery & Smart Retry Recommendations</h3>
            <p className="text-xs text-slate-400">ML failure analysis recommending optimal retry instruments and timing windows.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {revenueOverview?.smartRetryOpportunities?.map((item: any) => (
            <div key={item.id} className="bg-[#0B0E14] border border-[#1E2638] p-4 rounded-xl space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200">{item.customerName}</span>
                <span className="text-emerald-400 font-bold">{(item.retryProbability * 100).toFixed(0)}% Probability</span>
              </div>
              <p className="text-lg font-bold text-white">₹{item.amount.toLocaleString()}</p>
              <div className="text-xs text-slate-400 space-y-1">
                <p>Instrument: <span className="text-blue-400 font-semibold">{item.instrument}</span></p>
                <p>Failure: <span className="text-amber-400">{item.failureReason}</span></p>
              </div>
              <div className="pt-2 border-t border-[#1E2638] flex justify-between items-center text-[11px]">
                <span className="text-emerald-400 font-semibold">{item.recommendedTime}</span>
                <button className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded font-medium shadow cursor-pointer">
                  Execute Retry
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Merchant Revenue Intelligence Table */}
      <div className="glass-panel p-5 rounded-2xl border border-[#1E2638]">
        <div className="flex items-center space-x-2 border-b border-[#1E2638] pb-3 mb-4">
          <BarChart2 className="w-5 h-5 text-purple-400" />
          <h3 className="font-bold text-sm text-slate-100">AI Merchant Revenue Intelligence Matrix</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-[#0B0E14] text-slate-400 text-[11px] uppercase border-b border-[#1E2638]">
              <tr>
                <th className="p-3">Merchant Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Volume</th>
                <th className="p-3">Growth</th>
                <th className="p-3">Success Rate</th>
                <th className="p-3">Refund Rate</th>
                <th className="p-3">Risk Level</th>
                <th className="p-3">Revenue at Risk</th>
                <th className="p-3">Recovery Opportunity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2638]">
              {merchantIntelligence.map((m, i) => (
                <tr key={i} className="hover:bg-[#121722]/50">
                  <td className="p-3 font-semibold text-slate-100">{m.name}</td>
                  <td className="p-3 text-slate-400">{m.category}</td>
                  <td className="p-3 font-semibold">₹{(m.revenue / 100000).toFixed(2)}L</td>
                  <td className={`p-3 font-bold ${m.growth >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {m.growth >= 0 ? `+${m.growth}%` : `${m.growth}%`}
                  </td>
                  <td className="p-3 text-slate-200 font-semibold">{m.successRate}%</td>
                  <td className="p-3 text-slate-300">{m.refundRate}%</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      m.risk === 'HIGH' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {m.risk}
                    </span>
                  </td>
                  <td className="p-3 text-rose-400 font-semibold">₹{(m.revenueAtRisk / 1000).toFixed(0)}k</td>
                  <td className="p-3 text-emerald-400 font-bold">₹{(m.opportunity / 1000).toFixed(0)}k</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
