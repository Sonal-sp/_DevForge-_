import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addEdge,
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import {
  Activity,
  CheckCircle2,
  Cloud,
  Database,
  Globe,
  HardDrive,
  Layers,
  MessageSquare,
  Plus,
  Save,
  Server,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  SYSTEM_DESIGN_CHALLENGES,
  SYSTEM_DESIGN_COMPONENTS,
  type SystemDesignChallenge,
} from '../data/arenasData';
import { authFetch } from '../lib/firebase';
import { Button, ProgressBar, Surface } from './ui/primitives';
import { SystemFlowVisualizer } from './InteractiveVisuals';
import type { DashboardPayload, RewardOutcome } from '../types/app';

interface SystemDesignStudioProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  initialChallengeId?: string;
  onRequireAuth: () => void;
  onReward: (reward: RewardOutcome | null) => void;
  onRefreshDashboard: () => Promise<void>;
}

interface ArchNodeData extends Record<string, unknown> {
  label: string;
  kind: string;
}

function getKindIcon(kind: string) {
  switch (kind) {
    case 'client':
      return Globe;
    case 'cdn':
      return Cloud;
    case 'gateway':
      return Shield;
    case 'loadbalancer':
      return Layers;
    case 'appserver':
      return Server;
    case 'cache':
      return Sparkles;
    case 'database':
      return Database;
    case 'queue':
      return MessageSquare;
    default:
      return HardDrive;
  }
}

function ArchitectureNode({ data, selected }: NodeProps<Node<ArchNodeData>>) {
  const Icon = getKindIcon(data.kind);
  return (
    <div
      className={`px-3.5 py-2.5 rounded-xl bg-white border text-left min-w-[168px] transition-colors ${
        selected ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20' : 'border-slate-300'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!w-2.5 !h-2.5 !bg-[#2563EB]" />
      <div className="flex items-center gap-2.5">
        <div className="h-7 w-7 rounded-lg bg-slate-100 text-[#0F172A] flex items-center justify-center shrink-0">
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-mono text-slate-400 uppercase">{data.kind}</div>
          <div className="text-xs font-semibold text-[#0F172A] truncate">{data.label}</div>
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="!w-2.5 !h-2.5 !bg-[#6D28D9]" />
    </div>
  );
}

const nodeTypes = { archNode: ArchitectureNode };

interface ArchEval {
  overallScore: number;
  scalabilityScore: number;
  reliabilityScore: number;
  securityScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  tradeoffFeedback: string;
}

export function SystemDesignStudioView({
  dashboard,
  isAuthenticated,
  initialChallengeId,
  onRequireAuth,
  onReward,
  onRefreshDashboard,
}: SystemDesignStudioProps) {
  const [selected, setSelected] = useState<SystemDesignChallenge>(
    () => SYSTEM_DESIGN_CHALLENGES.find((c) => c.id === initialChallengeId) ?? SYSTEM_DESIGN_CHALLENGES[0],
  );
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<ArchNodeData>>(
    selected.starterNodes as Node<ArchNodeData>[],
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(selected.starterEdges);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<ArchEval | null>(null);
  const [showTrafficVisual, setShowTrafficVisual] = useState(false);

  const completedSet = useMemo(() => new Set(dashboard?.completedIds.system_design ?? []), [dashboard]);

  // Restore saved diagram from PostgreSQL whenever challenge changes
  useEffect(() => {
    const saved = dashboard?.savedDiagrams.find((d) => d.challengeId === selected.id);
    if (saved && Array.isArray(saved.nodes) && saved.nodes.length > 0) {
      setNodes(saved.nodes as Node<ArchNodeData>[]);
      setEdges((saved.edges as Edge[]) || []);
      setNotes(saved.notes || '');
      setEvaluation((saved.evaluation as unknown as ArchEval) || null);
    } else {
      setNodes(selected.starterNodes as Node<ArchNodeData>[]);
      setEdges(selected.starterEdges);
      setNotes('');
      setEvaluation(null);
    }
  }, [selected, dashboard, setNodes, setEdges]);

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((eds) => addEdge({ ...connection, animated: true }, eds)),
    [setEdges],
  );

  const handleAddComponent = (kind: string, label: string) => {
    const id = `node_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const col = nodes.length % 3;
    const row = Math.floor(nodes.length / 3);
    const newNode: Node<ArchNodeData> = {
      id,
      type: 'archNode',
      position: { x: 80 + col * 230, y: 70 + row * 120 },
      data: { label, kind },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleClearCanvas = () => {
    setNodes(selected.starterNodes as Node<ArchNodeData>[]);
    setEdges(selected.starterEdges);
  };

  const handleSaveDiagram = async () => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    setSaving(true);
    try {
      const res = await authFetch('/api/system-design/save', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: selected.id,
          title: selected.title,
          nodes,
          edges,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save diagram');
      toast.success('Architecture diagram saved to PostgreSQL.');
      await onRefreshDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleEvaluate = async () => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (nodes.length < 2) {
      toast.error('Add and connect at least 2 architecture components before evaluating.');
      return;
    }
    setEvaluating(true);
    try {
      const res = await authFetch('/api/system-design/evaluate', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: selected.id,
          nodes,
          edges,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed');
      setEvaluation(data.evaluation);
      if (data.passed) {
        onReward(data.reward);
      } else {
        toast.info('Architecture review ready. Address the scalability gaps and re-evaluate.');
      }
      await onRefreshDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Architecture evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">System Design Studio</h1>
          <p className="text-sm text-slate-600 mt-1">
            Compose real distributed architectures on an interactive React Flow canvas, document
            trade-offs, save versions, and receive Principal-level reviews.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selected.id}
            onChange={(e) => {
              const found = SYSTEM_DESIGN_CHALLENGES.find((c) => c.id === e.target.value);
              if (found) setSelected(found);
            }}
            className="h-9 px-3 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
          >
            {SYSTEM_DESIGN_CHALLENGES.map((c) => (
              <option key={c.id} value={c.id}>
                {completedSet.has(c.id) ? '✓ ' : ''}
                {c.title} ({c.difficulty})
              </option>
            ))}
          </select>
          <Button
            variant={showTrafficVisual ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setShowTrafficVisual((v) => !v)}
          >
            <Activity className="w-3.5 h-3.5" />
            {showTrafficVisual ? 'Hide Traffic Visual' : 'Traffic Flow Visual'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleSaveDiagram} disabled={saving}>
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Diagram'}
          </Button>
          <Button variant="accent" size="sm" onClick={handleEvaluate} disabled={evaluating}>
            {evaluating ? 'Evaluating...' : 'Evaluate Architecture'}
          </Button>
        </div>
      </div>

      {showTrafficVisual && (
        <Surface className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Interactive Distributed Request Flow
              </h2>
              <p className="text-xs text-slate-500">
                Observe how Load Balancers, Redis Cache Hits/Misses, and Kafka Queues absorb production traffic.
              </p>
            </div>
          </div>
          <SystemFlowVisualizer />
        </Surface>
      )}

      {/* Challenge Brief */}
      <Surface className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span>{selected.category}</span>
              <span>·</span>
              <span>{selected.difficulty}</span>
              <span>·</span>
              <span className="font-mono text-[#2563EB] font-semibold">+{selected.xpReward} XP</span>
              {completedSet.has(selected.id) && (
                <>
                  <span>·</span>
                  <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                </>
              )}
            </div>
            <h2 className="text-lg font-bold text-[#0F172A] mt-1">{selected.title}</h2>
          </div>
          <div className="text-xs font-mono text-slate-600 flex flex-wrap gap-3">
            {selected.scaleTargets.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
          <div>
            <div className="font-semibold text-[#0F172A] mb-1.5">Functional & Scale Requirements</div>
            <ul className="space-y-1">
              {selected.requirements.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-semibold text-[#0F172A] mb-1.5">Key Trade-Offs to Address in Notes</div>
            <ul className="space-y-1">
              {selected.tradeoffsToConsider.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
        </div>
      </Surface>

      {/* Main Canvas + Component Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Component Palette */}
        <Surface className="lg:col-span-3 p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-xs font-semibold text-[#0F172A]">Component Palette</h3>
            <button
              type="button"
              onClick={handleClearCanvas}
              className="text-[11px] text-slate-500 hover:text-red-600 inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Reset
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Click any building block to drop it onto the canvas, then drag handles between nodes to wire data flow.
          </p>
          <div className="space-y-1.5">
            {SYSTEM_DESIGN_COMPONENTS.map((comp) => {
              const Icon = getKindIcon(comp.kind);
              return (
                <button
                  key={comp.kind}
                  type="button"
                  onClick={() => handleAddComponent(comp.kind, comp.label)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200/80 bg-[#F8FAFC] hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    <span className="text-xs font-medium text-[#0F172A] truncate">{comp.label}</span>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </Surface>

        {/* Interactive React Flow Workspace */}
        <div className="lg:col-span-9 space-y-5">
          <Surface className="overflow-hidden">
            <div className="h-[440px] w-full bg-[#F8FAFC]">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
              >
                <Background gap={18} size={1} color="#CBD5E1" />
                <Controls />
                <MiniMap
                  nodeStrokeWidth={2}
                  pannable
                  zoomable
                  className="!bg-white !border !border-slate-200 !rounded-lg"
                />
              </ReactFlow>
            </div>
          </Surface>

          {/* Architecture Notes */}
          <Surface className="p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#0F172A]">
                Architecture Design Notes, Data Model & Trade-Offs
              </label>
              <span className="text-[11px] font-mono text-slate-500">
                {nodes.length} components · {edges.length} connections
              </span>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Explain caching strategy (TTL, eviction), DB sharding/replication, async queue buffering, API security, and failover trade-offs..."
              className="w-full p-3.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </Surface>

          {/* Evaluation Scorecard */}
          {evaluation && (
            <Surface className="p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-semibold text-[#0F172A]">Architecture Review</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Evaluated across scalability, reliability, security, and documented trade-offs
                  </p>
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#2563EB]">
                  {evaluation.overallScore}/100
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Scalability', score: evaluation.scalabilityScore },
                  { label: 'Reliability & Fault Tolerance', score: evaluation.reliabilityScore },
                  { label: 'Security & Isolation', score: evaluation.securityScore },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-600">{m.label}</span>
                      <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                        {m.score}%
                      </span>
                    </div>
                    <ProgressBar value={m.score} />
                  </div>
                ))}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{evaluation.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-200/80">
                  <div className="font-semibold text-emerald-800 mb-1.5">Architectural Strengths</div>
                  <ul className="space-y-1 text-emerald-900">
                    {evaluation.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-lg bg-amber-50/60 border border-amber-200/80">
                  <div className="font-semibold text-amber-900 mb-1.5">Gaps & Bottlenecks</div>
                  <ul className="space-y-1 text-amber-950">
                    {evaluation.gaps.map((g, i) => (
                      <li key={i}>• {g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">
                <strong className="text-[#0F172A]">Trade-Off Analysis: </strong>
                {evaluation.tradeoffFeedback}
              </div>
            </Surface>
          )}
        </div>
      </div>
    </div>
  );
}
