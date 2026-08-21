import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { FinanceView } from './pages/FinanceView';
import { RiskView } from './pages/RiskView';
import { RevenueView } from './pages/RevenueView';
import { AIInsights } from './pages/AIInsights';
import { ModelsView } from './pages/ModelsView';
import { AuditLogsView } from './pages/AuditLogsView';
import { ApprovalModal } from './components/ApprovalModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentRole, setCurrentRole] = useState('SUPER_ADMIN');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [approvalRec, setApprovalRec] = useState<any>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [pendingReviewCount, setPendingReviewCount] = useState(3);

  // WebSocket Live Alert Connection
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.hostname}:5000/ws/alerts`;
    let ws: WebSocket | null = null;

    try {
      ws = new WebSocket(wsUrl);
      ws.onopen = () => setWsConnected(true);
      ws.onclose = () => setWsConnected(false);
      ws.onerror = () => setWsConnected(false);
    } catch (e) {
      setWsConnected(false);
    }

    return () => {
      if (ws) ws.close();
    };
  }, []);

  const handleProcessApproval = async (decision: 'APPROVE' | 'REJECT', reason: string) => {
    if (!approvalRec) return;
    try {
      await fetch('/api/v1/actions/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recommendationId: approvalRec.id,
          approverId: 'NIKIL_ADMIN_01',
          approverRole: currentRole,
          decision,
          reason
        })
      });
      setApprovalRec(null);
      setPendingReviewCount(prev => Math.max(0, prev - 1));
      // Trigger smooth re-render by switching tabs or re-fetching if on risk tab
    } catch (err: any) {
      alert(`Error processing approval: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col font-sans">
      <Navbar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        wsConnected={wsConnected}
      />

      <div className="flex flex-1">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          pendingReviewCount={pendingReviewCount}
        />

        <main className="flex-1 overflow-y-auto min-h-[calc(100vh-4rem)] bg-[#0B0E14]">
          {activeTab === 'dashboard' && (
            <Dashboard
              currentRole={currentRole}
              onOpenApproval={(rec) => setApprovalRec(rec)}
            />
          )}
          {activeTab === 'finance' && <FinanceView />}
          {activeTab === 'risk' && (
            <RiskView onOpenApproval={(rec) => setApprovalRec(rec)} />
          )}
          {activeTab === 'revenue' && <RevenueView />}
          {activeTab === 'insights' && (
            <AIInsights onOpenApproval={(rec) => setApprovalRec(rec)} />
          )}
          {activeTab === 'models' && <ModelsView />}
          {activeTab === 'audit' && <AuditLogsView />}
        </main>
      </div>

      <ApprovalModal
        isOpen={!!approvalRec}
        recommendation={approvalRec}
        currentRole={currentRole}
        onClose={() => setApprovalRec(null)}
        onConfirm={handleProcessApproval}
      />

      <AIAssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        currentRole={currentRole}
      />
    </div>
  );
}

export default App;
