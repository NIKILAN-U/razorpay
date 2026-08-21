import React, { useState } from 'react';
import { Network, ShieldAlert, Cpu, Layers } from 'lucide-react';

interface Node {
  id: string;
  label: string;
  type: string;
}

interface Edge {
  id: string;
  source: string;
  target: string;
  relation: string;
  weight: number;
}

interface FraudGraphVisualizerProps {
  nodes: Node[];
  edges: Edge[];
}

export const FraudGraphVisualizer: React.FC<FraudGraphVisualizerProps> = ({ nodes, edges }) => {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  // Position nodes in a radial / circular layout for clean interactive visual graph
  const nodePositions = React.useMemo(() => {
    const positions: Record<string, { x: number; y: number }> = {};
    const total = nodes.length;
    const centerX = 350;
    const centerY = 200;
    const radius = 140;

    nodes.forEach((node, i) => {
      const angle = (i / total) * 2 * Math.PI;
      positions[node.id] = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      };
    });
    return positions;
  }, [nodes]);

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'CUSTOMER': return '#3B82F6'; // Blue
      case 'DEVICE': return '#F43F5E'; // Rose / Red (High risk)
      case 'IP': return '#8B5CF6'; // Purple
      case 'MERCHANT': return '#10B981'; // Emerald
      case 'UPI': return '#F59E0B'; // Amber
      default: return '#94A3B8';
    }
  };

  return (
    <div className="glass-panel p-5 rounded-2xl border border-[#1E2638]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Network className="w-5 h-5 text-rose-400" />
            <h3 className="font-bold text-sm text-slate-100">AI Fraud-Ring Entity Network Graph</h3>
          </div>
          <p className="text-xs text-slate-400">Multi-hop graph relationships: Shared Devices, Proxy IPs & Cross-Merchant Patterns</p>
        </div>
        <div className="flex items-center space-x-3 text-[11px]">
          <span className="flex items-center space-x-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"/> <span className="text-slate-400">Customer</span></span>
          <span className="flex items-center space-x-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"/> <span className="text-slate-400">Device</span></span>
          <span className="flex items-center space-x-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500"/> <span className="text-slate-400">IP</span></span>
          <span className="flex items-center space-x-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"/> <span className="text-slate-400">Merchant</span></span>
        </div>
      </div>

      <div className="relative w-full h-[400px] bg-[#0B0E14]/80 rounded-xl border border-[#1E2638] overflow-hidden flex items-center justify-center">
        <svg className="w-full h-full">
          {/* Draw Edges */}
          {edges.map((edge) => {
            const srcPos = nodePositions[edge.source];
            const tgtPos = nodePositions[edge.target];
            if (!srcPos || !tgtPos) return null;
            return (
              <g key={edge.id}>
                <line
                  x1={srcPos.x}
                  y1={srcPos.y}
                  x2={tgtPos.x}
                  y2={tgtPos.y}
                  stroke="#F43F5E"
                  strokeWidth={edge.weight * 2.5}
                  strokeDasharray="4 2"
                  className="opacity-60 hover:opacity-100 transition-opacity"
                />
              </g>
            );
          })}

          {/* Draw Nodes */}
          {nodes.map((node) => {
            const pos = nodePositions[node.id];
            if (!pos) return null;
            const isSelected = selectedNode?.id === node.id;
            const color = getNodeColor(node.type);

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => setSelectedNode(node)}
                className="cursor-pointer transition-transform hover:scale-110"
              >
                <circle
                  r={isSelected ? 18 : 14}
                  fill={color}
                  opacity={0.85}
                  stroke={isSelected ? '#FFFFFF' : '#1E2638'}
                  strokeWidth={isSelected ? 3 : 1.5}
                  className="shadow-lg"
                />
                <text
                  y={26}
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize="10"
                  fontWeight="500"
                >
                  {node.id}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected Node Details Drawer */}
        {selectedNode && (
          <div className="absolute bottom-4 right-4 bg-[#121722]/95 backdrop-blur-md border border-[#1E2638] p-3 rounded-xl shadow-xl w-64 text-xs">
            <div className="flex items-center justify-between border-b border-[#1E2638] pb-1.5 mb-2">
              <span className="font-bold text-slate-200">Entity Details</span>
              <button onClick={() => setSelectedNode(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <p className="text-slate-300 font-semibold">{selectedNode.label}</p>
            <p className="text-slate-500 text-[11px] mt-0.5">Entity Type: <span className="text-blue-400">{selectedNode.type}</span></p>
            <div className="mt-2 text-[11px] bg-rose-500/10 text-rose-300 border border-rose-500/20 p-2 rounded-lg">
              ⚠ High Degree Centrality: Connected to 3 flagged transactions.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
