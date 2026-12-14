import React from 'react';
import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import { Button, ProgressBar, Surface } from './ui/primitives';
import type { AppRoute, DashboardPayload } from '../types/app';

interface RoadmapViewProps {
  dashboard: DashboardPayload | null;
  onNavigate: (route: AppRoute, targetChallengeId?: string) => void;
  onOpenOnboarding: () => void;
}

export function RoadmapView({ dashboard, onNavigate, onOpenOnboarding }: RoadmapViewProps) {
  const completedDsa = new Set(dashboard?.completedIds.dsa ?? []);
  const completedSd = new Set(dashboard?.completedIds.system_design ?? []);
  const completedSec = new Set(dashboard?.completedIds.security ?? []);
  const completedCs = new Set(dashboard?.completedIds.cs_fundamentals ?? []);
  const completedDbg = new Set(dashboard?.completedIds.debugging ?? []);
  const completedPs = new Set(dashboard?.completedIds.problem_solving ?? []);
  const completedBoss = new Set(dashboard?.completedIds.boss_battle ?? []);
  const interviewsDone = dashboard?.stats.interviewsCompleted ?? 0;

  const focusAreas = dashboard?.user.focusAreas ?? ['DSA', 'System Design', 'Cybersecurity'];

  const stages = [
    {
      id: 'beginner',
      stageLabel: '01. Beginner Foundation',
      title: 'Core Algorithmic & Security Hygiene',
      description: 'Establish linear-time array/stack patterns, parameterized SQL safety, and basic debugging reflexes.',
      milestones: [
        { label: 'Solve Two Sum in O(n)', done: completedDsa.has('two-sum'), route: 'dsa' as AppRoute, target: 'two-sum' },
        { label: 'Solve Valid Parentheses', done: completedDsa.has('valid-parentheses'), route: 'dsa' as AppRoute, target: 'valid-parentheses' },
        { label: 'Audit SQL Injection Endpoint', done: completedSec.has('sec-sqli-login'), route: 'security' as AppRoute, target: 'sec-sqli-login' },
        { label: 'Patch Binary Search Infinite Loop', done: completedDbg.has('dbg-binary-search-loop'), route: 'debugging' as AppRoute, target: 'dbg-binary-search-loop' },
      ],
    },
    {
      id: 'intermediate',
      stageLabel: '02. Intermediate Engineering',
      title: 'Graphs, Transactions & Caching Architecture',
      description: 'Transition from single-function drills to trees, sliding windows, DBMS isolation, and read-heavy architectures.',
      milestones: [
        { label: 'Longest Substring Without Repeats', done: completedDsa.has('longest-substring-no-repeat'), route: 'dsa' as AppRoute, target: 'longest-substring-no-repeat' },
        { label: 'Number of Islands (Graph Flood Fill)', done: completedDsa.has('number-of-islands'), route: 'dsa' as AppRoute, target: 'number-of-islands' },
        { label: 'Design a Global URL Shortener', done: completedSd.has('sd-url-shortener'), route: 'system-design' as AppRoute, target: 'sd-url-shortener' },
        { label: 'DBMS Isolation & Locking Scenario', done: completedCs.has('cs-dbms-isolation'), route: 'cs-fundamentals' as AppRoute, target: 'cs-dbms-isolation' },
      ],
    },
    {
      id: 'advanced',
      stageLabel: '03. Advanced Systems & Security',
      title: 'Distributed Scale, Dynamic Programming & Threat Hardening',
      description: 'Handle celebrity fan-out, O(1) LRU eviction, BOLA/SSRF defense, and multi-stage trade-off analysis.',
      milestones: [
        { label: 'Implement LRU Cache & Coin Change DP', done: completedDsa.has('lru-cache') || completedDsa.has('coin-change'), route: 'dsa' as AppRoute, target: 'coin-change' },
        { label: 'Design Instagram or WhatsApp', done: completedSd.has('sd-instagram') || completedSd.has('sd-whatsapp'), route: 'system-design' as AppRoute, target: 'sd-instagram' },
        { label: 'Audit BOLA / IDOR or SSRF Webhook', done: completedSec.has('sec-idor-invoice') || completedSec.has('sec-ssrf-webhook'), route: 'security' as AppRoute, target: 'sec-idor-invoice' },
        { label: 'Submit a Problem Solving Trade-Off Analysis', done: completedPs.size >= 1, route: 'problem-solving' as AppRoute },
      ],
    },
    {
      id: 'interview-ready',
      stageLabel: '04. Interview Ready',
      title: 'Boss Battles & Adaptive AI Mock Interviews',
      description: 'Stress-test your end-to-end engineering judgment under real interview probing and Boss architecture checkpoints.',
      milestones: [
        { label: 'Defeat 1 Multi-Stage Boss Battle', done: completedBoss.size >= 1, route: 'boss-battles' as AppRoute },
        { label: 'Complete an AI Mock Interview', done: interviewsDone >= 1, route: 'interviewer' as AppRoute },
        { label: 'Reach 70%+ Engineering Readiness', done: (dashboard?.readiness.overall ?? 0) >= 70, route: 'readiness' as AppRoute },
      ],
    },
  ];

  // Find next recommended activity across stages
  const nextMilestone = stages
    .flatMap((s) => s.milestones.map((m) => ({ ...m, stage: s.stageLabel })))
    .find((m) => !m.done);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Personalized Learning Roadmap</h1>
          <p className="text-sm text-slate-600 mt-1">
            Structured progression from Beginner to Interview Ready · Priority focus:{' '}
            <strong className="text-[#0F172A]">{focusAreas.join(', ')}</strong>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onOpenOnboarding}>
          <Compass className="w-4 h-4" />
          Recalibrate Goals
        </Button>
      </div>

      {nextMilestone && (
        <Surface className="p-5 bg-[#0F172A] text-white border-[#0F172A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-blue-300 font-medium">Recommended Next Step · {nextMilestone.stage}</div>
            <div className="text-lg font-bold mt-1">{nextMilestone.label}</div>
          </div>
          <Button
            variant="accent"
            size="sm"
            onClick={() => onNavigate(nextMilestone.route, nextMilestone.target)}
          >
            Start Now
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Surface>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stages.map((stage) => {
          const doneCount = stage.milestones.filter((m) => m.done).length;
          const pct = Math.round((doneCount / stage.milestones.length) * 100);
          return (
            <Surface key={stage.id} className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#2563EB]">{stage.stageLabel}</span>
                  <span className="font-mono tabular-nums">
                    {doneCount}/{stage.milestones.length} ({pct}%)
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#0F172A] mt-1">{stage.title}</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{stage.description}</p>
                <ProgressBar value={pct} className="mt-4" />

                <div className="mt-5 divide-y divide-slate-100">
                  {stage.milestones.map((m) => (
                    <div key={m.label} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {m.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                        )}
                        <span
                          className={`text-sm truncate ${
                            m.done ? 'text-slate-500 line-through' : 'text-[#0F172A] font-medium'
                          }`}
                        >
                          {m.label}
                        </span>
                      </div>
                      {!m.done && (
                        <button
                          type="button"
                          onClick={() => onNavigate(m.route, m.target)}
                          className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Go →
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Surface>
          );
        })}
      </div>
    </div>
  );
}
