import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { CS_FUNDAMENTALS_CHALLENGES } from '../data/arenasData';
import { authFetch } from '../lib/firebase';
import { Button, SegmentedTabs, Surface } from './ui/primitives';
import type { DashboardPayload, RewardOutcome } from '../types/app';

interface CsFundamentalsViewProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  initialChallengeId?: string;
  onRequireAuth: () => void;
  onReward: (reward: RewardOutcome | null) => void;
  onRefreshDashboard: () => Promise<void>;
}

export function CsFundamentalsView({
  dashboard,
  isAuthenticated,
  initialChallengeId,
  onRequireAuth,
  onReward,
  onRefreshDashboard,
}: CsFundamentalsViewProps) {
  const [moduleFilter, setModuleFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(
    initialChallengeId || CS_FUNDAMENTALS_CHALLENGES[0].id,
  );
  const [pickedOption, setPickedOption] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    passed: boolean;
    correctOptionId: string;
    deepExplanation: string;
  } | null>(null);

  const completedSet = useMemo(
    () => new Set(dashboard?.completedIds.cs_fundamentals ?? []),
    [dashboard],
  );

  const filtered = useMemo(
    () =>
      moduleFilter === 'All'
        ? CS_FUNDAMENTALS_CHALLENGES
        : CS_FUNDAMENTALS_CHALLENGES.filter((c) => c.module === moduleFilter),
    [moduleFilter],
  );

  const active =
    CS_FUNDAMENTALS_CHALLENGES.find((c) => c.id === selectedId) ?? filtered[0] ?? CS_FUNDAMENTALS_CHALLENGES[0];

  const handleVerify = async () => {
    if (!pickedOption) {
      toast.error('Select an engineering answer first.');
      return;
    }
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    setSubmitting(true);
    try {
      const res = await authFetch('/api/cs-fundamentals/submit', {
        method: 'POST',
        body: JSON.stringify({ challengeId: active.id, selectedOptionId: pickedOption }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');
      setResult(data);
      if (data.passed) {
        onReward(data.reward);
        await onRefreshDashboard();
      } else {
        toast.error('Not quite. Study the deep explanation below and try the next scenario.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to submit answer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">CS Fundamentals</h1>
          <p className="text-sm text-slate-600 mt-1">
            Practical production scenarios covering Operating Systems, DBMS, Networks, OOP,
            Architecture, and Concurrency.
          </p>
        </div>
        <div className="overflow-x-auto">
          <SegmentedTabs
            value={moduleFilter}
            onChange={(val) => {
              setModuleFilter(val);
              const first =
                val === 'All'
                  ? CS_FUNDAMENTALS_CHALLENGES[0]
                  : CS_FUNDAMENTALS_CHALLENGES.find((c) => c.module === val);
              if (first) {
                setSelectedId(first.id);
                setPickedOption('');
                setResult(null);
              }
            }}
            options={[
              { value: 'All', label: 'All' },
              { value: 'DBMS', label: 'DBMS' },
              { value: 'Operating Systems', label: 'OS' },
              { value: 'Concurrency', label: 'Concurrency' },
              { value: 'Computer Networks', label: 'Networks' },
              { value: 'Computer Architecture', label: 'Arch' },
              { value: 'OOP', label: 'OOP' },
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Surface className="lg:col-span-4 divide-y divide-slate-100 overflow-hidden">
          {filtered.map((item) => {
            const isSelected = item.id === active.id;
            const done = completedSet.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setPickedOption('');
                  setResult(null);
                }}
                className={`w-full p-4 text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{item.module} · {item.difficulty}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div className="text-sm font-semibold text-[#0F172A] mt-1">{item.title}</div>
                <div className="text-xs font-mono text-[#2563EB] mt-1">+{item.xpReward} XP</div>
              </button>
            );
          })}
        </Surface>

        <Surface className="lg:col-span-8 p-6 space-y-5">
          <div>
            <div className="text-xs text-slate-500">
              {active.module} · {active.difficulty} · +{active.xpReward} XP
            </div>
            <h2 className="text-xl font-bold text-[#0F172A] mt-1">{active.title}</h2>
            <p className="mt-3 text-sm text-slate-700 leading-relaxed">{active.scenario}</p>
          </div>

          <div className="space-y-2.5 pt-2">
            {active.options.map((opt) => {
              const selected = pickedOption === opt.id;
              const isCorrect = result && opt.id === result.correctOptionId;
              const isWrongSelection = result && selected && !result.passed;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPickedOption(opt.id)}
                  className={`w-full p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    isCorrect
                      ? 'border-emerald-500 bg-emerald-50/60'
                      : isWrongSelection
                        ? 'border-red-400 bg-red-50/60'
                        : selected
                          ? 'border-[#2563EB] bg-blue-50/60'
                          : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm text-[#0F172A] leading-relaxed">{opt.label}</span>
                    {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />}
                    {isWrongSelection && <XCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-end pt-2">
            <Button variant="accent" onClick={handleVerify} disabled={submitting || !pickedOption}>
              {submitting ? 'Verifying...' : 'Verify Engineering Decision'}
            </Button>
          </div>

          {result && (
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/90 space-y-1.5">
              <div
                className={`text-xs font-semibold ${
                  result.passed ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {result.passed ? 'Correct Engineering Diagnosis' : 'Review Root Principle'}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{result.deepExplanation}</p>
            </div>
          )}
        </Surface>
      </div>
    </div>
  );
}
