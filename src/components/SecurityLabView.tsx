import React, { useState } from 'react';
import { CheckCircle2, Eye, ShieldAlert, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { SECURITY_CHALLENGES, type SecurityChallenge } from '../data/arenasData';
import { authFetch } from '../lib/firebase';
import { Button, Surface } from './ui/primitives';
import { SecurityFlowVisualizer } from './InteractiveVisuals';
import type { DashboardPayload, RewardOutcome } from '../types/app';

interface SecurityLabViewProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  initialChallengeId?: string;
  onRequireAuth: () => void;
  onReward: (reward: RewardOutcome | null) => void;
  onRefreshDashboard: () => Promise<void>;
}

export function SecurityLabView({
  dashboard,
  isAuthenticated,
  initialChallengeId,
  onRequireAuth,
  onReward,
  onRefreshDashboard,
}: SecurityLabViewProps) {
  const [selected, setSelected] = useState<SecurityChallenge>(
    () => SECURITY_CHALLENGES.find((c) => c.id === initialChallengeId) ?? SECURITY_CHALLENGES[0],
  );
  const [selectedVuln, setSelectedVuln] = useState('');
  const [impactAnalysis, setImpactAnalysis] = useState('');
  const [secureFix, setSecureFix] = useState('');
  const [preventiveMeasures, setPreventiveMeasures] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    passed: boolean;
    score: number;
    vulnCorrect: boolean;
    correctVulnerability: string;
    preventionSummary: string;
    guidance: string;
  } | null>(null);
  const [showVisual, setShowVisual] = useState(true);

  const completedSet = new Set(dashboard?.completedIds.security ?? []);

  const handleSelectChallenge = (c: SecurityChallenge) => {
    setSelected(c);
    setSelectedVuln('');
    setImpactAnalysis('');
    setSecureFix('');
    setPreventiveMeasures('');
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (!selectedVuln) {
      toast.error('Step 1: Select the vulnerability present in the code.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authFetch('/api/security/submit', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: selected.id,
          selectedVulnerability: selectedVuln,
          impactAnalysis,
          secureFix,
          preventiveMeasures,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Audit failed');
      setFeedback(data.feedback);
      if (data.feedback.passed) {
        onReward(data.reward);
        await onRefreshDashboard();
      } else {
        toast.error('Audit needs stronger vulnerability or remediation detail.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit security audit.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Security Lab</h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect isolated vulnerable code snippets, classify OWASP flaws, assess blast radius,
            propose secure remediations, and compare hardened patterns.
          </p>
        </div>
        <Button
          variant={showVisual ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setShowVisual((v) => !v)}
        >
          <Eye className="w-3.5 h-3.5" />
          {showVisual ? 'Hide Execution Visual' : 'Show Execution Visual'}
        </Button>
      </div>

      {showVisual && (
        <Surface className="p-5 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Interactive Attack vs. Defense Execution Trace
            </h2>
            <p className="text-xs text-slate-500">
              Toggle between insecure string concatenation and parameterized queries to see how injection breaks query parsing.
            </p>
          </div>
          <SecurityFlowVisualizer />
        </Surface>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Surface className="lg:col-span-4 divide-y divide-slate-100 overflow-hidden">
          {SECURITY_CHALLENGES.map((item) => {
            const active = item.id === selected.id;
            const done = completedSet.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectChallenge(item)}
                className={`w-full p-4 text-left transition-colors cursor-pointer ${
                  active ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{item.topic} · {item.difficulty}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div className="text-sm font-semibold text-[#0F172A] mt-1">{item.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{item.owaspRef}</div>
              </button>
            );
          })}
        </Surface>

        <div className="lg:col-span-8 space-y-5">
          <Surface className="p-6 space-y-5">
            <div>
              <div className="text-xs text-slate-500">
                {selected.owaspRef} · {selected.difficulty} ·{' '}
                <span className="font-mono text-[#2563EB] font-medium">+{selected.xpReward} XP</span>
              </div>
              <h2 className="text-xl font-bold text-[#0F172A] mt-1">{selected.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{selected.scenario}</p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-red-700 mb-2">
                <ShieldAlert className="w-4 h-4" />
                Vulnerable Code Snippet (Isolated Educational Example)
              </div>
              <pre className="p-4 rounded-xl bg-[#0F172A] text-slate-100 text-xs overflow-x-auto leading-relaxed">
                <code>{selected.vulnerableCode}</code>
              </pre>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                  1. Identify the Vulnerability
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selected.vulnerabilityOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedVuln(opt)}
                      className={`p-3 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                        selectedVuln === opt
                          ? 'border-[#2563EB] bg-blue-50/70 text-[#2563EB]'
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
                  2. Explain Its Security Impact
                </label>
                <textarea
                  value={impactAnalysis}
                  onChange={(e) => setImpactAnalysis(e.target.value)}
                  rows={2}
                  placeholder="What can an attacker achieve if this reaches production?"
                  className="w-full p-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  3. Propose a Secure Code Solution
                </label>
                <textarea
                  value={secureFix}
                  onChange={(e) => setSecureFix(e.target.value)}
                  rows={2}
                  placeholder="How should this code be rewritten safely?"
                  className="w-full p-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  4. Preventive Guardrails (CI / Architecture / Headers)
                </label>
                <input
                  type="text"
                  value={preventiveMeasures}
                  onChange={(e) => setPreventiveMeasures(e.target.value)}
                  placeholder="e.g., parameterized ORM queries, static linting, CSP, rate limiting..."
                  className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
                />
              </div>

              <div className="flex justify-end pt-1">
                <Button type="submit" variant="accent" disabled={submitting}>
                  {submitting ? 'Auditing Submission...' : 'Submit Security Audit'}
                </Button>
              </div>
            </form>
          </Surface>

          {/* Secure vs Insecure Comparison Unlocked After Submission */}
          {feedback && (
            <Surface className="p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className={`w-5 h-5 ${feedback.passed ? 'text-emerald-600' : 'text-amber-600'}`}
                  />
                  <span className="text-sm font-semibold text-[#0F172A]">{feedback.guidance}</span>
                </div>
                <span className="font-mono tabular-nums text-sm font-bold text-[#2563EB]">
                  {feedback.score}/100
                </span>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{feedback.preventionSummary}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-red-700 mb-1.5">Insecure Pattern</div>
                  <pre className="p-3.5 rounded-lg bg-[#0F172A] text-red-200 text-[11px] overflow-x-auto leading-relaxed">
                    <code>{selected.vulnerableCode}</code>
                  </pre>
                </div>
                <div>
                  <div className="text-xs font-semibold text-emerald-700 mb-1.5">Hardened Pattern</div>
                  <pre className="p-3.5 rounded-lg bg-[#0F172A] text-emerald-200 text-[11px] overflow-x-auto leading-relaxed">
                    <code>{selected.secureCode}</code>
                  </pre>
                </div>
              </div>
            </Surface>
          )}
        </div>
      </div>
    </div>
  );
}
