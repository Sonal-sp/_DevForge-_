import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Send } from 'lucide-react';
import { toast } from 'sonner';
import { DEBUGGING_CHALLENGES, type DebuggingChallenge } from '../data/arenasData';
import { authFetch } from '../lib/firebase';
import { Button, Surface } from './ui/primitives';
import type { DashboardPayload, RewardOutcome } from '../types/app';

interface DebuggingArenaViewProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  initialChallengeId?: string;
  onRequireAuth: () => void;
  onReward: (reward: RewardOutcome | null) => void;
  onRefreshDashboard: () => Promise<void>;
}

export function DebuggingArenaView({
  dashboard,
  isAuthenticated,
  initialChallengeId,
  onRequireAuth,
  onReward,
  onRefreshDashboard,
}: DebuggingArenaViewProps) {
  const [selected, setSelected] = useState<DebuggingChallenge>(
    () => DEBUGGING_CHALLENGES.find((d) => d.id === initialChallengeId) ?? DEBUGGING_CHALLENGES[0],
  );
  const [rootCause, setRootCause] = useState('');
  const [proposedFix, setProposedFix] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    passed: boolean;
    rootCauseCorrect: boolean;
    score: number;
    fixedCode: string;
    explanation: string;
  } | null>(null);

  const completedSet = new Set(dashboard?.completedIds.debugging ?? []);

  useEffect(() => {
    setRootCause('');
    setProposedFix('');
    setResult(null);
    setElapsedSeconds(0);
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [selected.id]);

  const formatTime = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (!rootCause) {
      toast.error('Select the root cause before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authFetch('/api/debugging/submit', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: selected.id,
          selectedRootCause: rootCause,
          proposedFix,
          timeTakenSeconds: elapsedSeconds,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setResult(data);
      if (data.passed) {
        onReward(data.reward);
        await onRefreshDashboard();
      } else {
        toast.error('Diagnosis or patch incomplete. Inspect the verified fix below.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not verify debugging fix.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Debugging Arena</h1>
          <p className="text-sm text-slate-600 mt-1">
            Diagnose broken algorithms, N+1 SQL bottlenecks, and API race conditions with timed accuracy tracking.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
          <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
          Diagnosis Timer: {formatTime(elapsedSeconds)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Surface className="lg:col-span-4 divide-y divide-slate-100 overflow-hidden">
          {DEBUGGING_CHALLENGES.map((item) => {
            const active = item.id === selected.id;
            const done = completedSet.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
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

        <div className="lg:col-span-8 space-y-5">
          <Surface className="p-6 space-y-5">
            <div>
              <div className="text-xs text-slate-500">
                {selected.category} · {selected.language} · +{selected.xpReward} XP
              </div>
              <h2 className="text-xl font-bold text-[#0F172A] mt-1">{selected.title}</h2>
              <p className="mt-2 text-sm text-red-800 bg-red-50/70 border border-red-200/80 rounded-lg p-3">
                <strong>Observed Symptom:</strong> {selected.symptom}
              </p>
            </div>

            <pre className="p-4 rounded-xl bg-[#0F172A] text-slate-100 text-xs overflow-x-auto leading-relaxed">
              <code>{selected.buggyCode}</code>
            </pre>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                  1. Identify the Exact Root Cause
                </label>
                <div className="space-y-2">
                  {selected.rootCauseOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setRootCause(opt)}
                      className={`w-full p-3.5 rounded-lg border text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                        rootCause === opt
                          ? 'border-[#2563EB] bg-blue-50/70 text-[#0F172A] font-medium'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  2. Write the Patched Code / Key Line Fix
                </label>
                <textarea
                  value={proposedFix}
                  onChange={(e) => setProposedFix(e.target.value)}
                  rows={5}
                  placeholder="Write the corrected statement or patched function..."
                  className="w-full p-3.5 font-mono text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="accent" disabled={submitting}>
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Verifying Patch...' : 'Submit Diagnosis & Patch'}
                </Button>
              </div>
            </form>
          </Surface>

          {result && (
            <Surface className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className={`text-sm font-semibold ${result.passed ? 'text-emerald-700' : 'text-red-700'}`}>
                  {result.passed ? 'Bug Patched & Verified' : 'Patch Needs Refinement'}
                </span>
                <span className="text-sm font-mono tabular-nums font-semibold text-[#0F172A]">
                  Accuracy {result.score}%
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{result.explanation}</p>
              <div>
                <div className="text-xs font-semibold text-emerald-700 mb-1.5">Verified Fixed Implementation</div>
                <pre className="p-4 rounded-xl bg-[#0F172A] text-emerald-200 text-xs overflow-x-auto leading-relaxed">
                  <code>{result.fixedCode}</code>
                </pre>
              </div>
            </Surface>
          )}
        </div>
      </div>
    </div>
  );
}
