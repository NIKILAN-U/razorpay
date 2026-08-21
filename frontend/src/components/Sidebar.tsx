import React from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  ShieldAlert, 
  DollarSign, 
  Sparkles, 
  Cpu, 
  FileText 
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingReviewCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, pendingReviewCount }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Control Center', icon: LayoutDashboard },
    { id: 'finance', label: 'AI Finance Tracker', icon: TrendingUp },
    { id: 'risk', label: 'AI Risk Manager', icon: ShieldAlert, badge: pendingReviewCount },
    { id: 'revenue', label: 'AI Revenue Controller', icon: DollarSign },
    { id: 'insights', label: 'AI Intelligence Hub', icon: Sparkles },
    { id: 'models', label: 'Models & Monitoring', icon: Cpu },
    { id: 'audit', label: 'Audit Trail', icon: FileText },
  ];

  return (
    <aside className="w-64 border-r border-[#1E2638] bg-[#0B0E14] flex flex-col justify-between h-[calc(100vh-4rem)] sticky top-16">
      <div className="p-4 space-y-1">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">Main Navigation</p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-sm shadow-blue-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#121722]'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && item.badge > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-[#1E2638] bg-[#121722]/50 m-3 rounded-xl">
        <div className="flex items-center space-x-2 text-xs text-slate-400 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-semibold text-slate-200">Ledger Engine Status</span>
        </div>
        <p className="text-[11px] text-slate-500">Double-entry accounting active. Zero record overwrites.</p>
      </div>
    </aside>
  );
};
