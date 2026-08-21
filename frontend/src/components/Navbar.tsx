import React from 'react';
import { ShieldCheck, Bot, Activity, UserCheck } from 'lucide-react';

interface NavbarProps {
  currentRole: string;
  onRoleChange: (role: string) => void;
  onOpenAssistant: () => void;
  wsConnected: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRole, onRoleChange, onOpenAssistant, wsConnected }) => {
  return (
    <header className="h-16 border-b border-[#1E2638] bg-[#0B0E14]/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-emerald-400 p-0.5 shadow-lg shadow-blue-500/20">
          <div className="w-full h-full bg-[#0B0E14] rounded-[10px] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
          </div>
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-bold text-lg tracking-tight text-white">NIKILAN PAYMENT</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/20">
              AI PLATFORM v2026
            </span>
          </div>
          <p className="text-xs text-slate-400">Autonomous Financial Control & Intelligence Center</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Real-time SSE / WS Status Badge */}
        <div className="flex items-center space-x-2 text-xs bg-[#121722] border border-[#1E2638] px-3 py-1.5 rounded-lg">
          <Activity className={`w-3.5 h-3.5 ${wsConnected ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
          <span className="text-slate-300 font-medium">
            {wsConnected ? 'Live Alert Stream' : 'Connecting Stream...'}
          </span>
        </div>

        {/* Active User Role Selector */}
        <div className="flex items-center space-x-2 bg-[#121722] border border-[#1E2638] px-3 py-1 rounded-lg">
          <UserCheck className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-medium">Role:</span>
          <select 
            value={currentRole}
            onChange={(e) => onRoleChange(e.target.value)}
            className="bg-transparent text-xs font-semibold text-blue-400 outline-none cursor-pointer"
          >
            <option value="SUPER_ADMIN" className="bg-[#121722] text-slate-200">SUPER_ADMIN (Full Access)</option>
            <option value="FINANCE_ADMIN" className="bg-[#121722] text-slate-200">FINANCE_ADMIN</option>
            <option value="RISK_MANAGER" className="bg-[#121722] text-slate-200">RISK_MANAGER</option>
            <option value="REVENUE_MANAGER" className="bg-[#121722] text-slate-200">REVENUE_MANAGER</option>
            <option value="ANALYST" className="bg-[#121722] text-slate-200">ANALYST (Read-Only)</option>
          </select>
        </div>

        {/* Trigger AI Assistant */}
        <button
          onClick={onOpenAssistant}
          className="flex items-center space-x-2 px-4 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Bot className="w-4 h-4" />
          <span>Ask Nikilan AI</span>
        </button>
      </div>
    </header>
  );
};
