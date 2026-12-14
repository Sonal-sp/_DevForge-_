import React, { useState } from 'react';
import { Award, CheckCircle2, Send, Swords } from 'lucide-react';
import { toast } from 'sonner';
import { BOSS_BATTLES, type BossBattle } from '../data/arenasData';
import { authFetch } from '../lib/firebase';
import { Button, ProgressBar, Surface } from './ui/primitives';
import type { DashboardPayload, RewardOutcome } from '../types/app';

interface BossBattlesViewProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onReward: (reward: RewardOutcome | null) => void;
  onRefreshDashboard: () => Promise<void>;
}

export function BossBattlesView({
  dashboard,
  isAuthenticated,
  onRequireAuth,
  onReward,
  onRefreshDashboard,
}: BossBattlesViewProps) {
  const [selected, setSelected] = useState<BossBattle>(BOSS_BATTLES[0]);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [evaluating, setEvaluating] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const [result, setResult] = useState<{
    passed: boolean;
    badgeName: string | null;
    evaluation: {
      score: number;
      correctness: number;
      decomposition: number;
      efficiency: number;
      edgeCases: number;
      feedback: string;
      missingPoints: string[];
    };
  } | null>(null);

  const completedSet = new Set(dashboard?.completedIds.boss_battle ?? []);

  const handleSelectBoss = (boss: BossBattle) => {
    setSelected(boss);
    setResponses({});
    setResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    setEvaluating(true);
    try {
      const res = await authFetch('/api/boss-battles/evaluate', {
        method: 'POST',
        body: JSON.stringify({ bossId: selected.id, responses }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Boss evaluation failed');
      setResult(data);
      if (data.passed) {
        onReward(data.reward);
        await onRefreshDashboard();
      } else {
        toast.info('Boss trial survived with gaps. Strengthen the missing checkpoints and retry.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to evaluate Boss Battle.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Hero Banner */}
      <Surface className="overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-center">
            <div className="text-xs font-semibold text-[#6D28D9]">Multi-Stage Production Trials</div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#0F172A] mt-1">
              Engineering Boss Battles
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-xl">
              Confront high-stakes architecture, security, and outage scenarios across three
              sequential engineering checkpoints. Pass the final evaluation to earn{' '}
              <strong className="font-mono text-[#6D28D9]">+200 XP</strong> and a Boss completion title.
            </p>
            <div className="mt-4 text-xs font-mono tabular-nums text-slate-500">
              {completedSet.size} / {BOSS_BATTLES.length} Boss Battles Defeated
            </div>
          </div>
          <div className="lg:col-span-5 relative min-h-[180px] bg-slate-100">
            {!bannerImgFailed ? (
              <img
                src="/src/assets/images/boss_architecture_datacenter_1797229509229.jpg"
                alt="Cloud infrastructure server hall for DevForge Boss Battles"
                referrerPolicy="no-referrer"
                onError={() => setBannerImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#0F172A] text-white">
                <Swords className="w-8 h-8 text-violet-300" />
              </div>
            )}
          </div>
        </div>
      </Surface>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Boss Roster */}
        <Surface className="lg:col-span-4 divide-y divide-slate-100 overflow-hidden">
          {BOSS_BATTLES.map((boss, idx) => {
            const active = boss.id === selected.id;
            const cleared = completedSet.has(boss.id);
            return (
              <button
                key={boss.id}
                type="button"
                onClick={() => handleSelectBoss(boss)}
                className={`w-full p-4 text-left transition-colors cursor-pointer ${
                  active ? 'bg-violet-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono">Boss 0{idx + 1} · {boss.domain}</span>
                  {cleared && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div className="text-sm font-semibold text-[#0F172A] mt-1">{boss.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Badge: {boss.badgeName} · <span className="font-mono text-[#6D28D9]">+{boss.xpReward} XP</span>
                </div>
              </button>
            );
          })}
        </Surface>

        {/* Active Boss Arena */}
        <div className="lg:col-span-8 space-y-5">
          <Surface className="p-6 space-y-5">
            <div>
              <div className="text-xs text-slate-500">
                {selected.domain} · Completion Title: <strong className="text-[#6D28D9]">{selected.badgeName}</strong> ·{' '}
                <span className="font-mono text-[#6D28D9] font-semibold">+{selected.xpReward} XP</span>
              </div>
              <h2 className="text-xl font-bold text-[#0F172A] mt-1">{selected.title}</h2>
              <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">{selected.story}</p>
            </div>

            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200/80">
              <div className="text-xs font-semibold text-[#0F172A] mb-1.5">Mission Requirements</div>
              <ul className="space-y-1 text-xs text-slate-600">
                {selected.requirements.map((r) => (
                  <li key={r}>• {r}</li>
                ))}
              </ul>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {selected.checkpoints.map((cp) => (
                <div key={cp.id} className="space-y-2 pt-4 border-t border-slate-100">
                  <div className="text-sm font-semibold text-[#0F172A]">{cp.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{cp.prompt}</p>
                  <p className="text-[11px] text-slate-400">Guidance: {cp.taskHint}</p>
                  <textarea
                    value={responses[cp.id] ?? ''}
                    onChange={(e) =>
                      setResponses((prev) => ({ ...prev, [cp.id]: e.target.value }))
                    }
                    rows={3}
                    placeholder="Write your concrete architecture, protocol, or code-level design decision..."
                    className="w-full p-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#6D28D9] focus:bg-white"
                  />
                </div>
              ))}

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="violet" disabled={evaluating}>
                  <Send className="w-4 h-4" />
                  {evaluating ? 'Evaluating All Checkpoints...' : 'Submit Boss Battle Blueprint'}
                </Button>
              </div>
            </form>
          </Surface>

          {result && (
            <Surface className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <Award className={`w-5 h-5 ${result.passed ? 'text-[#6D28D9]' : 'text-amber-600'}`} />
                  <div>
                    <div className="text-sm font-bold text-[#0F172A]">
                      {result.passed
                        ? `Boss Defeated — Earned "${result.badgeName}"`
                        : 'Boss Encounter Incomplete'}
                    </div>
                    <div className="text-xs text-slate-500">Multi-checkpoint architecture evaluation</div>
                  </div>
                </div>
                <span className="text-2xl font-bold font-mono tabular-nums text-[#6D28D9]">
                  {result.evaluation.score}/100
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Correctness', v: result.evaluation.correctness },
                  { label: 'Decomposition', v: result.evaluation.decomposition },
                  { label: 'Efficiency', v: result.evaluation.efficiency },
                  { label: 'Edge Cases', v: result.evaluation.edgeCases },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">{m.label}</span>
                      <span className="font-mono tabular-nums font-semibold">{m.v}</span>
                    </div>
                    <ProgressBar value={m.v} barClassName="bg-[#6D28D9]" />
                  </div>
                ))}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{result.evaluation.feedback}</p>
            </Surface>
          )}
        </div>
      </div>
    </div>
  );
}
