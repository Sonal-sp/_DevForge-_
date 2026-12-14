import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { toast } from 'sonner';
import { SKILL_TREE_NODES } from '../data/gamification';
import { authFetch } from '../lib/firebase';
import { Button, SegmentedTabs, Surface } from './ui/primitives';
import type { AppRoute, DashboardPayload } from '../types/app';

interface SkillTreeViewProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onNavigate: (route: AppRoute, targetChallengeId?: string) => void;
  onRefreshDashboard: () => Promise<void>;
}

export function SkillTreeView({
  dashboard,
  isAuthenticated,
  onRequireAuth,
  onNavigate,
  onRefreshDashboard,
}: SkillTreeViewProps) {
  const [activeTree, setActiveTree] = useState<'dsa' | 'system_design' | 'security'>('dsa');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('dsa-arrays');
  const [completing, setCompleting] = useState(false);

  const nodesWithStatus = useMemo(() => {
    if (dashboard?.skillTree) return dashboard.skillTree;
    return SKILL_TREE_NODES.map((n) => ({
      ...n,
      status: n.prerequisites.length === 0 ? ('unlocked' as const) : ('locked' as const),
    }));
  }, [dashboard]);

  const treeNodes = useMemo(
    () => nodesWithStatus.filter((n) => n.tree === activeTree).sort((a, b) => a.col - b.col),
    [nodesWithStatus, activeTree],
  );

  const activeNode =
    treeNodes.find((n) => n.id === selectedNodeId) ?? treeNodes[0];

  const handleTreeChange = (next: 'dsa' | 'system_design' | 'security') => {
    setActiveTree(next);
    const first = nodesWithStatus.find((n) => n.tree === next);
    if (first) setSelectedNodeId(first.id);
  };

  const handleMarkMastered = async (nodeId: string) => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    setCompleting(true);
    try {
      const res = await authFetch('/api/skill-tree/complete', {
        method: 'POST',
        body: JSON.stringify({ nodeId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Complete the prerequisite challenge first.');
        return;
      }
      toast.success('Skill node verified and next topic unlocked.');
      await onRefreshDashboard();
    } catch {
      toast.error('Could not verify skill node.');
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Interactive Skill Tree</h1>
          <p className="text-sm text-slate-600 mt-1">
            Advanced engineering topics unlock strictly through verified prerequisite mastery—never
            by XP totals alone.
          </p>
        </div>

        <SegmentedTabs
          value={activeTree}
          onChange={handleTreeChange}
          options={[
            { value: 'dsa', label: 'DSA Tree' },
            { value: 'system_design', label: 'System Design Tree' },
            { value: 'security', label: 'Security Tree' },
          ]}
        />
      </div>

      {/* Interactive Connected Node Graph */}
      <Surface className="p-6 overflow-x-auto">
        <div className="min-w-[880px]">
          <div className="relative flex items-center justify-between gap-4 py-6">
            {/* Connector Line SVG Behind Nodes */}
            <svg
              className="absolute inset-x-10 top-1/2 -translate-y-1/2 w-[calc(100%-5rem)] h-6 pointer-events-none"
              preserveAspectRatio="none"
            >
              <line
                x1="0%"
                y1="50%"
                x2="100%"
                y2="50%"
                stroke="#CBD5E1"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            </svg>

            {treeNodes.map((node, idx) => {
              const isSelected = activeNode?.id === node.id;
              const isCompleted = node.status === 'completed';
              const isUnlocked = node.status === 'unlocked';

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`relative z-10 w-40 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#2563EB] bg-white ring-2 ring-[#2563EB]/20'
                      : isCompleted
                        ? 'border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50'
                        : isUnlocked
                          ? 'border-slate-300 bg-white hover:border-[#2563EB]'
                          : 'border-slate-200 bg-slate-50/90 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>0{idx + 1}</span>
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : isUnlocked ? (
                      <Unlock className="w-3.5 h-3.5 text-[#2563EB]" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                  <div className="text-xs font-bold text-[#0F172A] mt-2 leading-snug">
                    {node.title}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {isCompleted ? 'Mastered' : isUnlocked ? 'Unlocked' : 'Locked'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Surface>

      {/* Selected Node Learning Material & Prerequisite Verification */}
      {activeNode && (
        <Surface className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-4">
              <div className="text-xs text-slate-500">
                {activeTree === 'dsa'
                  ? 'DSA Skill Path'
                  : activeTree === 'system_design'
                    ? 'System Design Skill Path'
                    : 'Security Skill Path'}{' '}
                ·{' '}
                <strong
                  className={
                    activeNode.status === 'completed'
                      ? 'text-emerald-700'
                      : activeNode.status === 'unlocked'
                        ? 'text-[#2563EB]'
                        : 'text-slate-500'
                  }
                >
                  {activeNode.status === 'completed'
                    ? 'Completed'
                    : activeNode.status === 'unlocked'
                      ? 'Ready to Master'
                      : 'Prerequisite Required'}
                </strong>
              </div>
              <h2 className="text-xl font-bold text-[#0F172A]">{activeNode.title}</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{activeNode.lessonSummary}</p>

              <div className="pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] mb-2">
                  <BookOpen className="w-4 h-4 text-[#2563EB]" />
                  Engineering Key Takeaways
                </div>
                <ul className="space-y-1.5 text-sm text-slate-600">
                  {activeNode.keyTakeaways.map((k, i) => (
                    <li key={i}>• {k}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-4 lg:border-l border-slate-100 lg:pl-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3 text-xs">
                <div>
                  <div className="font-semibold text-[#0F172A]">Prerequisites</div>
                  <div className="text-slate-600 mt-1">
                    {activeNode.prerequisites.length === 0
                      ? 'None — entry foundation node.'
                      : activeNode.prerequisites
                          .map((pid) => SKILL_TREE_NODES.find((n) => n.id === pid)?.title ?? pid)
                          .join(', ')}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-[#0F172A]">Required Verified Challenge</div>
                  <div className="font-mono text-slate-600 mt-1">
                    {activeNode.requiredChallengeIds.join(', ')}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Button
                  variant="accent"
                  className="w-full"
                  disabled={activeNode.status === 'locked'}
                  onClick={() =>
                    onNavigate(
                      activeNode.recommendedRoute as AppRoute,
                      activeNode.requiredChallengeIds[0],
                    )
                  }
                >
                  Open Required Challenge
                  <ArrowRight className="w-4 h-4" />
                </Button>

                {activeNode.status === 'unlocked' && (
                  <Button
                    variant="outline"
                    className="w-full"
                    disabled={completing}
                    onClick={() => handleMarkMastered(activeNode.id)}
                  >
                    {completing ? 'Verifying...' : 'Verify Completion & Unlock Next'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Surface>
      )}
    </div>
  );
}
