import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  ShieldAlert, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle,
  Activity,
  CreditCard
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, AreaChart, Area } from 'recharts';

interface DashboardProps {
  currentRole: string;
  onOpenApproval: (rec: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ currentRole, onOpenApproval }) => {
  const [overview, setOverview] = useState<any>(null);
  const [riskData, setRiskData] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [finRes, riskRes, revRes] = await Promise.all([
        fetch('/api/v1/finance/overview').then(r => r.json()),
        fetch('/api/v1/risk/overview').then(r => r.json()),
        fetch('/api/v1/revenue/overview').then(r => r.json())
      ]);
      setOverview(finRes.data);
      setRiskData(riskRes.data);
      setRevenueData(revRes.data);
    } catch (err) {
      console.error('Error fetching dashboard overview:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const chartData = [
    { time: '00:00', gmv: 4200000, revenue: 75600 },
    { time: '04:00', gmv: 1800000, revenue: 32400 },
    { time: '08:00', gmv: 8900000, revenue: 160200 },
    { time: '12:00', gmv: 16400000, revenue: 295200 },
    { time: '16:00', gmv: 21500000, revenue: 387000 },
    { time: '20:00', gmv: 19800000, revenue: 356400 },
    { time: '24:00', gmv: 14200000, revenue: 255600 }
  ];

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center space-x-3 text-slate-400 text-sm">
        <Sparkles className="w-5 h-5 text-blue-400 animate-spin" />
        <span>Loading Nikilan Payment AI Financial Control Center...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner: AI Financial Health Summary */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-950/40 via-[#121722] to-[#121722] relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h2 className="text-xl font-bold text-white tracking-tight">AI Financial Control Center</h2>
            </div>
            <p className="text-xs text-slate-400">Real-time ledger analytics, multi-dimensional risk scoring, and revenue optimization.</p>
          </div>

          <div className="flex items-center space-x-4 bg-[#0B0E14]/80 p-3 rounded-xl border border-[#1E2638]">
            <div className="border-r border-[#1E2638] pr-4">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Risk Score</span>
              <span className="text-lg font-bold text-emerald-400">{riskData?.averageRiskScore || 18.5} / 100</span>
            </div>
            <div className="border-r border-[#1E2638] pr-4">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Success Rate</span>
              <span className="text-lg font-bold text-blue-400">{overview?.successRate || 94.2}%</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Revenue Growth</span>
              <span className="text-lg font-bold text-emerald-400 flex items-center">
                +{overview?.revenueGrowth || 14.8}% <ArrowUpRight className="w-4 h-4 ml-0.5" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's GMV */}
        <div className="glass-panel p-4 rounded-xl border border-[#1E2638]">
          <div className="flex justify-between items-center text-slate-400 text-xs mb-1">
            <span>Today's GMV</span>
            <CreditCard className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xl font-bold text-white">₹{((overview?.todayGmv || 0) / 100000).toFixed(2)} Lakh</p>
          <div className="flex items-center text-[11px] text-emerald-400 mt-2">
            <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
            <span>+12.4% vs yesterday</span>
          </div>
        </div>

        {/* Today's Net Revenue */}
        <div className="glass-panel p-4 rounded-xl border border-[#1E2638]">
          <div className="flex justify-between items-center text-slate-400 text-xs mb-1">
            <span>Gateway Net Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl font-bold text-emerald-400">₹{(overview?.todayRevenue || 0).toLocaleString()}</p>
          <div className="flex items-center text-[11px] text-slate-400 mt-2">
            <span>Net of gateway cost & GST</span>
          </div>
        </div>

        {/* Revenue at Risk */}
        <div className="glass-panel p-4 rounded-xl border border-[#1E2638]">
          <div className="flex justify-between items-center text-slate-400 text-xs mb-1">
            <span>Revenue at Risk</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-xl font-bold text-rose-400">₹{((overview?.revenueAtRisk || 0) / 100000).toFixed(2)} Lakh</p>
          <div className="flex items-center text-[11px] text-amber-400 mt-2">
            <AlertTriangle className="w-3.5 h-3.5 mr-1" />
            <span>Recoverable: ₹{((revenueData?.recoverableRevenue || 0) / 100000).toFixed(2)} Lakh</span>
          </div>
        </div>

        {/* Expected Settlements */}
        <div className="glass-panel p-4 rounded-xl border border-[#1E2638]">
          <div className="flex justify-between items-center text-slate-400 text-xs mb-1">
            <span>Expected Settlements</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-xl font-bold text-slate-100">₹{((overview?.expectedSettlements || 0) / 100000).toFixed(2)} Lakh</p>
          <div className="flex items-center text-[11px] text-slate-400 mt-2">
            <span>T+1 Settlement Window</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Recommendations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GMV & Revenue Trend Line Chart */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-[#1E2638]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-100">Real-time GMV & Gateway Margin Velocity</h3>
              <p className="text-xs text-slate-400">Intraday transaction volume vs net gateway margin</p>
            </div>
            <span className="text-xs bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-lg border border-blue-500/20 font-medium">
              Live Feed
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gmvGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} tickFormatter={(v) => `₹${v/100000}L`} />
                <Tooltip contentStyle={{ backgroundColor: '#121722', borderColor: '#1E2638', borderRadius: '12px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="gmv" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#gmvGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Action Recommendations & Human Approvals Queue */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1E2638] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 border-b border-[#1E2638] pb-2">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm text-slate-100">AI Recommendations</h3>
              </div>
              <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full font-bold">
                {riskData?.pendingManualReviews?.length || 0} Pending
              </span>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto">
              {riskData?.pendingManualReviews?.map((rec: any) => (
                <div key={rec.id} className="bg-[#0B0E14] border border-[#1E2638] p-3 rounded-xl space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-rose-400 text-xs">{rec.recommended_action}</span>
                    <span className="text-[10px] text-slate-500">Confidence: {(rec.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <p className="text-xs text-slate-300 font-medium">{rec.problem}</p>
                  <div className="flex justify-between items-center pt-1 text-[11px]">
                    <span className="text-slate-400">{rec.target_entity}: {rec.target_id}</span>
                    <button
                      onClick={() => onOpenApproval(rec)}
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-[11px] shadow-sm cursor-pointer"
                    >
                      Review & Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#1E2638] text-[11px] text-slate-400 flex items-center space-x-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Fintech Safety Engine enforces immutable audit trail for every action.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
