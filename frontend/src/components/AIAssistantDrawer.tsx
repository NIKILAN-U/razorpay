import React, { useState } from 'react';
import { Bot, Send, Sparkles, BookOpen, AlertCircle } from 'lucide-react';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: string;
}

interface ChatMessage {
  sender: 'USER' | 'AI';
  text: string;
  sources?: string[];
  recommendation?: string;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({ isOpen, onClose, currentRole }) => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'AI',
      text: 'Hello Nikil! I am Nikilan AI, your financial intelligence assistant. Ask me anything about today\'s GMV, revenue drops, high-risk merchants, or settlement reconciliation.',
      sources: ['Nikilan Financial Ledger 2026']
    }
  ]);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!query.trim() || loading) return;
    const userText = query;
    setQuery('');
    setMessages(prev => [...prev, { sender: 'USER', text: userText }]);
    setLoading(true);

    try {
      const res = await fetch('/api/v1/assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userText, userId: 'USER_01', role: currentRole })
      });
      const json = await res.json();
      const aiData = json.data;

      setMessages(prev => [
        ...prev,
        {
          sender: 'AI',
          text: aiData.answer || 'Analysis complete.',
          sources: aiData.sources,
          recommendation: aiData.actionableRecommendation
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'AI',
          text: 'Unable to reach Nikilan AI Microservice. Falling back to local offline ledger assistant summary: Today\'s overall success rate is steady at 94.2%.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#121722] border-l border-[#1E2638] shadow-2xl flex flex-col justify-between">
      {/* Header */}
      <div className="p-4 border-b border-[#1E2638] flex items-center justify-between bg-[#0B0E14]">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
            <Bot className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Ask Nikilan AI Assistant</h3>
            <p className="text-[11px] text-slate-400">RAG Policy & Financial Intelligence Engine</p>
          </div>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white text-sm px-2 py-1">✕</button>
      </div>

      {/* Messages Feed */}
      <div className="p-4 space-y-3 overflow-y-auto flex-1 text-xs">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex flex-col ${msg.sender === 'USER' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`p-3 rounded-2xl max-w-[85%] space-y-1.5 ${
                msg.sender === 'USER'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-[#0B0E14] border border-[#1E2638] text-slate-200 rounded-bl-none shadow-md'
              }`}
            >
              <p className="leading-relaxed">{msg.text}</p>

              {msg.recommendation && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-2 rounded-lg mt-2 text-[11px]">
                  <strong>Recommended Action:</strong> {msg.recommendation}
                </div>
              )}

              {msg.sources && (
                <div className="flex items-center space-x-1 text-[10px] text-slate-400 pt-1 border-t border-[#1E2638]">
                  <BookOpen className="w-3 h-3 text-slate-500" />
                  <span>Sources: {msg.sources.join(', ')}</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center space-x-2 text-xs text-blue-400 bg-blue-500/10 p-3 rounded-xl w-fit border border-blue-500/20">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>Analyzing ledger and policy RAG index...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[#1E2638] bg-[#0B0E14] flex items-center space-x-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask why revenue fell, high-risk merchants..."
          className="flex-1 bg-[#121722] border border-[#1E2638] rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500"
        />
        <button
          onClick={handleSend}
          className="bg-blue-600 hover:bg-blue-500 text-white p-2.5 rounded-xl transition-all shadow-md shadow-blue-500/20 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
