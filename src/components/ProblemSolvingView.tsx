import React, { useState } from 'react';
import { CheckCircle2, Lock, Send } from 'lucide-react';
import { toast } from 'sonner';
import { PROBLEM_SOLVING_CHALLENGES, type ProblemSolvingChallenge } from '../data/arenasData';
import { authFetch } from '../lib/firebase';
import { Button, ProgressBar, Surface } from './ui/primitives';
import { InlineProblemSolvingTutor } from './ProblemSolvingTutorChat';
import type { DashboardPayload, RewardOutcome } from '../types/app';

interface ProblemSolvingViewProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onReward: (reward: RewardOutcome | null) => void;
  onRefreshDashboard: () => Promise<void>;
}

interface EvalResult {
  score: number;
  passed: boolean;
  correctness: number;
  decomposition: number;
  efficiency: number;
  edgeCases: number;
  feedback: string;
  missingPoints: string[];
  referenceApproach: string;
}

export function ProblemSolvingView({
  dashboard,
  isAuthenticated,
  onRequireAuth,
  onReward,
  onRefreshDashboard,
}: ProblemSolvingViewProps) {
  const [selected, setSelected] = useState<ProblemSolvingChallenge>(PROBLEM_SOLVING_CHALLENGES[0]);
  const [explanation, setExplanation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resultById, setResultById] = useState<Record<string, EvalResult>>({});

  const completedSet = new Set(dashboard?.completedIds.problem_solving ?? []);
  const currentResult = resultById[selected.id];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (explanation.trim().length < 40) {
      toast.error('Explain your decomposition, trade-offs, and edge cases in at least 40 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authFetch('/api/problem-solving/submit', {
        method: 'POST',
        body: JSON.stringify({ challengeId: selected.id, explanation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed');

      setResultById((prev) => ({
        ...prev,
        [selected.id]: {
          ...data.evaluation,
          passed: data.passed,
          referenceApproach: data.referenceApproach,
        },
      }));
      if (data.passed) {
        onReward(data.reward);
        await onRefreshDashboard();
      } else {
        toast.info('Evaluation complete. Review missing technical points to improve your score.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to evaluate approach.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Problem Solving Arena</h1>
        <p className="text-sm text-slate-600 mt-1">
          Reason through constraints, mathematical bounds, and system trade-offs. You must submit
          your structured approach before unlocking the reference engineering solution.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Selector List */}
        <Surface className="lg:col-span-4 divide-y divide-slate-100 overflow-hidden">
          {PROBLEM_SOLVING_CHALLENGES.map((item) => {
            const active = item.id === selected.id;
            const done = completedSet.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelected(item);
                  setExplanation('');
                }}
                className={`w-full p-4 text-left transition-colors cursor-pointer ${
                  active ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{item.category} · {item.difficulty}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div className="text-sm font-semibold text-[#0F172A] mt-1">{item.title}</div>
                <div className="text-xs font-mono text-[#2563EB] mt-1">+{item.xpReward} XP</div>
              </button>
            );
          })}
        </Surface>

        {/* Active Reasoning Workbench */}
        <div className="lg:col-span-8 space-y-5">
          <Surface className="p-6 space-y-5">
            <div>
              <div className="text-xs text-slate-500">
                {selected.category} · {selected.difficulty} · +{selected.xpReward} XP
              </div>
              <h2 className="text-xl font-bold text-[#0F172A] mt-1">{selected.title}</h2>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed">{selected.prompt}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div>
                <h3 className="text-xs font-semibold text-[#0F172A] mb-2">Hard Constraints</h3>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {selected.constraints.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#0F172A] mb-2">Questions to Address</h3>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {selected.questionsToAddress.map((q, i) => (
                    <li key={i}>• {q}</li>
                  ))}
                </ul>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 pt-4 border-t border-slate-100">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Your Engineering Approach & Trade-Off Analysis
              </label>
              <textarea
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                rows={6}
                placeholder="Decompose the bottleneck, state your chosen algorithm/data structure, analyze memory/time bounds, and list failure edge cases..."
                className="w-full p-3.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  Reference solution unlocks after submission
                </span>
                <Button type="submit" variant="accent" disabled={submitting}>
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Evaluating Reasoning...' : 'Submit for Evaluation'}
                </Button>
              </div>
            </form>
          </Surface>

          {currentResult && (
            <Surface className="p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-semibold text-[#0F172A]">Rubric Evaluation</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {currentResult.passed
                      ? 'Verified reasoning mastery'
                      : 'Keep sharpening your edge-case and efficiency coverage'}
                  </p>
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#2563EB]">
                  {currentResult.score}/100
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Correctness', val: currentResult.correctness },
                  { label: 'Decomposition', val: currentResult.decomposition },
                  { label: 'Efficiency', val: currentResult.efficiency },
                  { label: 'Edge Cases', val: currentResult.edgeCases },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-600">{m.label}</span>
                      <span className="font-mono tabular-nums font-semibold text-[#0F172A]">{m.val}</span>
                    </div>
                    <ProgressBar value={m.val} />
                  </div>
                ))}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{currentResult.feedback}</p>

              {currentResult.missingPoints.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-[#0F172A] mb-1.5">Points to Strengthen</h4>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {currentResult.missingPoints.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-[#6D28D9] mb-2">
                  Unlocked Reference Engineering Approach
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed bg-[#F8FAFC] p-4 rounded-lg border border-slate-200/80">
                  {currentResult.referenceApproach}
                </p>
              </div>
            </Surface>
          )}

          {/* Embedded Problem-Solving AI Tutor */}
          <InlineProblemSolvingTutor
            key={selected.id}
            context={{
              arena: 'Problem Solving Arena',
              problemTitle: selected.title,
              problemStatement: selected.prompt,
              userCodeOrNotes: explanation,
            }}
          />
        </div>
      </div>
    </div>
  );
}
