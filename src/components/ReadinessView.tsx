import React from 'react';
import { ArrowRight, Info, Target } from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Button, ProgressBar, Surface } from './ui/primitives';
import type { AppRoute, DashboardPayload } from '../types/app';

interface ReadinessViewProps {
  dashboard: DashboardPayload | null;
  onNavigate: (route: AppRoute) => void;
}

export function ReadinessView({ dashboard, onNavigate }: ReadinessViewProps) {
  const readiness = dashboard?.readiness ?? {
    overall: 0,
    interviewAvg: 0,
    interviewsCompleted: 0,
    skills: [
      { key: 'dsa', label: 'DSA', score: 0 },
      { key: 'system_design', label: 'System Design', score: 0 },
      { key: 'security', label: 'Cybersecurity', score: 0 },
      { key: 'problem_solving', label: 'Problem Solving', score: 0 },
      { key: 'cs_fundamentals', label: 'CS Fundamentals', score: 0 },
      { key: 'debugging', label: 'Debugging', score: 0 },
    ],
    strengths: [],
    weaknesses: [],
    recommendations: [
      { area: 'DSA', action: 'Solve your first algorithmic challenge in the sandbox.', route: 'dsa' },
      { area: 'System Design', action: 'Build and evaluate a scalable architecture diagram.', route: 'system-design' },
    ],
  };

  const readinessTier =
    readiness.overall >= 80
      ? 'Interview Ready'
      : readiness.overall >= 55
        ? 'Advancing Engineer'
        : readiness.overall >= 25
          ? 'Building Foundations'
          : 'Uncalibrated — Complete Verified Challenges';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Engineering Readiness Score
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Objective competency measurement calculated strictly from validated test pass rates,
          architecture evaluations, security audits, and mock interview scorecards.
        </p>
      </div>

      {/* Explicit XP vs Competency Distinction Callout */}
      <Surface className="p-5 flex items-start gap-3.5 bg-blue-50/40 border-blue-200/70">
        <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <strong className="text-[#0F172A]">Why Readiness is Separate from XP:</strong> Earning
          XP and maintaining streaks rewards daily consistency, while your Engineering Readiness
          Score measures verified technical mastery and breadth across all six disciplines. Grinding
          easy drills cannot artificially inflate your readiness signal.
        </div>
      </Surface>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Surface className="lg:col-span-5 p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs text-slate-500">Overall Competency Index</div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-5xl font-extrabold font-mono tabular-nums text-[#0F172A]">
                {readiness.overall}%
              </span>
              <span className="text-sm font-semibold text-[#2563EB]">{readinessTier}</span>
            </div>
            <ProgressBar value={readiness.overall} className="mt-4 h-2.5" />

            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-slate-500">Mock Interview Avg</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A] mt-0.5">
                  {readiness.interviewsCompleted > 0 ? `${readiness.interviewAvg}%` : '—'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Interviews Evaluated</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A] mt-0.5">
                  {readiness.interviewsCompleted}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
            <div className="text-xs font-semibold text-[#0F172A]">Recommended Next Actions</div>
            {readiness.recommendations.map((rec) => (
              <div key={rec.area} className="flex items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  <strong className="text-[#0F172A]">{rec.area}:</strong> {rec.action}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate(rec.route as AppRoute)}
                >
                  Train
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </Surface>

        <Surface className="lg:col-span-7 p-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-[#0F172A]">Six-Pillar Radar Profile</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Balanced competency across algorithms, architecture, security, logic, CS, and debugging
            </p>
          </div>
          <div className="h-72 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={readiness.skills} cx="50%" cy="50%" outerRadius="72%">
                <PolarGrid stroke="#CBD5E1" />
                <PolarAngleAxis dataKey="label" tick={{ fill: '#0F172A', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 10 }} />
                <Tooltip
                  formatter={(v: unknown) => [`${v}%`, 'Competency']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Radar
                  name="Readiness"
                  dataKey="score"
                  stroke="#2563EB"
                  fill="#2563EB"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Surface>
      </div>

      {/* Detailed Skill Breakdown */}
      <Surface className="p-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
          <Target className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-base font-semibold text-[#0F172A]">Skill-Wise Performance</h2>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {readiness.skills.map((s) => (
            <div key={s.key} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-[#0F172A]">{s.label}</span>
                <span className="font-mono tabular-nums font-bold text-[#2563EB]">{s.score}%</span>
              </div>
              <ProgressBar value={s.score} />
              <div className="mt-2 text-[11px] text-slate-500">
                {s.score >= 70
                  ? 'Strong interview signal'
                  : s.score >= 35
                    ? 'Developing — expand challenge breadth'
                    : 'Priority growth area'}
              </div>
            </div>
          ))}
        </div>
      </Surface>
    </div>
  );
}
