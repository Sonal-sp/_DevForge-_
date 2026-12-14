import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Shield,
  Swords,
  Target,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button, ProgressBar, Surface, UserAvatar } from './ui/primitives';
import type { AppRoute, DashboardPayload, LeaderboardEntry } from '../types/app';
import { XP_REWARDS } from '../data/gamification';

interface DashboardViewProps {
  dashboard: DashboardPayload;
  leaderboard: LeaderboardEntry[];
  onNavigate: (route: AppRoute, targetChallengeId?: string) => void;
}

function useMidnightUtcCountdown() {
  const [remaining, setRemaining] = useState('');
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const nextMidnight = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0),
      );
      const diff = Math.max(0, nextMidnight.getTime() - now.getTime());
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setRemaining(
        `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`,
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  return remaining;
}

export function DashboardView({ dashboard, leaderboard, onNavigate }: DashboardViewProps) {
  const countdown = useMidnightUtcCountdown();
  const { user, levelInfo, stats, readiness, dailyQuests, weeklyMissions, achievements, activityLogs } =
    dashboard;

  // Build 112-day (16-week) GitHub-style activity heatmap
  const heatmapDays = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of activityLogs) {
      map.set(log.activityDate, log.count);
    }
    const days: Array<{ date: string; count: number }> = [];
    const today = new Date();
    for (let i = 111; i >= 0; i--) {
      const d = new Date(today);
      d.setUTCDate(today.getUTCDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({ date: iso, count: map.get(iso) ?? 0 });
    }
    return days;
  }, [activityLogs]);

  const unlockedBadges = achievements.filter((a) => a.unlocked);
  const completedQuestsCount = dailyQuests.filter((q) => q.completed).length;

  const continueModules = [
    {
      title: 'DSA Arena',
      subtitle: `${dashboard.completedIds.dsa.length} solved · Sandboxed JS execution`,
      route: 'dsa' as AppRoute,
      icon: Target,
    },
    {
      title: 'System Design Studio',
      subtitle: `${dashboard.savedDiagrams.length} saved architectures · React Flow`,
      route: 'system-design' as AppRoute,
      icon: Layers,
    },
    {
      title: 'Security Lab',
      subtitle: `${dashboard.completedIds.security.length} vulnerabilities audited`,
      route: 'security' as AppRoute,
      icon: Shield,
    },
    {
      title: 'Boss Battles',
      subtitle: `${dashboard.completedIds.boss_battle.length} of 5 multi-stage trials cleared`,
      route: 'boss-battles' as AppRoute,
      icon: Swords,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Personalized Engineer Banner */}
      <Surface className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <UserAvatar src={user.avatarUrl} name={user.displayName} size="lg" />
            <div>
              <div className="text-xs text-slate-500">
                Level {levelInfo.current.level} · {levelInfo.current.title} · {user.preferredLanguage || 'TypeScript'}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] mt-0.5">
                Welcome back, {user.displayName}
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">{levelInfo.current.summary}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-6 lg:min-w-[380px]">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[#0F172A]">
                  {levelInfo.next
                    ? `Progress to Lv. ${levelInfo.next.level} (${levelInfo.next.title})`
                    : 'Maximum Developer Rank Achieved'}
                </span>
                <span className="font-mono tabular-nums text-slate-600">
                  {user.totalXp.toLocaleString()} XP
                </span>
              </div>
              <ProgressBar
                value={levelInfo.progressPercent}
                barClassName="bg-gradient-to-r from-[#2563EB] to-[#6D28D9]"
              />
              <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                {levelInfo.next
                  ? `${levelInfo.xpNeededForNext.toLocaleString()} XP until next level`
                  : 'Level 10 Engineering Master'}
              </div>
            </div>

            <div className="pl-0 sm:pl-5 sm:border-l border-slate-200 flex items-center gap-3 shrink-0">
              <div className="h-10 w-10 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-700">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A] leading-none">
                  {user.currentStreak} {user.currentStreak === 1 ? 'day' : 'days'}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Best: <span className="font-mono tabular-nums">{user.longestStreak}d</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Surface>

      {/* Engineering Overview KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Surface className="p-5">
          <div className="text-xs text-slate-500">Engineering Readiness</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-[#2563EB]">
              {readiness.overall}%
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('readiness')}
            className="mt-2 text-xs font-medium text-slate-600 hover:text-[#2563EB] cursor-pointer"
          >
            Competency breakdown →
          </button>
        </Surface>

        <Surface className="p-5">
          <div className="text-xs text-slate-500">Total XP Earned</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
            {stats.totalXp.toLocaleString()}
          </div>
          <div className="mt-2 text-xs text-slate-500">Habit & progression ledger</div>
        </Surface>

        <Surface className="p-5">
          <div className="text-xs text-slate-500">DSA Problems Solved</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
            {stats.problemsSolved}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dsa')}
            className="mt-2 text-xs font-medium text-slate-600 hover:text-[#2563EB] cursor-pointer"
          >
            Open DSA Arena →
          </button>
        </Surface>

        <Surface className="p-5">
          <div className="text-xs text-slate-500">Challenges Completed</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
            {stats.challengesCompleted}
          </div>
          <div className="mt-2 text-xs text-slate-500">Across all 6 modules</div>
        </Surface>

        <Surface className="p-5 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-500">Badges Collected</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#6D28D9]">
            {stats.badgesCollected} / {achievements.length}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="mt-2 text-xs font-medium text-slate-600 hover:text-[#6D28D9] cursor-pointer"
          >
            View achievements →
          </button>
        </Surface>
      </div>

      {/* Main Two-Column Grid: Daily Quests + Weekly Missions | Skill Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Quests */}
        <Surface className="lg:col-span-7 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">Daily Quests</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Complete all 3 cross-module quests for +{XP_REWARDS.daily_quest_all_bonus} bonus XP
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-600">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Resets in {countdown}
              </div>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {dailyQuests.map((quest) => {
                const routeMap: Record<string, AppRoute> = {
                  dsa: 'dsa',
                  security: 'security',
                  cs_fundamentals: 'cs-fundamentals',
                  system_design: 'system-design',
                  debugging: 'debugging',
                  problem_solving: 'problem-solving',
                };
                return (
                  <div key={quest.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{quest.moduleLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{quest.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#2563EB] font-medium">
                          +{quest.xpReward} XP
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-[#0F172A] mt-0.5 truncate">
                        {quest.title}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{quest.description}</p>
                    </div>
                    {quest.completed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Completed
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onNavigate(routeMap[quest.module] || 'dsa', quest.targetChallengeId)}
                      >
                        Start
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-600">
              Daily Quest Bonus ({completedQuestsCount}/3 completed)
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#6D28D9]">
              +{XP_REWARDS.daily_quest_all_bonus} XP
            </span>
          </div>
        </Surface>

        {/* Skill Distribution Chart */}
        <Surface className="lg:col-span-5 p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Skill Distribution</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Validated competency across 6 engineering pillars
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('readiness')}
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
            >
              Details
            </button>
          </div>

          <div className="h-60 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={readiness.skills}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={104}
                  tick={{ fontSize: 11, fill: '#0F172A' }}
                />
                <Tooltip
                  formatter={(v: unknown) => [`${v}%`, 'Readiness']}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="score" fill="#2563EB" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>
      </div>

      {/* Weekly Missions + Continue Learning */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Surface className="lg:col-span-7 p-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-[#0F172A]">Weekly Missions</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sustained multi-session engineering targets updated in real time
            </p>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {weeklyMissions.map((m) => (
              <div key={m.id} className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200/80">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono tabular-nums font-medium text-[#6D28D9]">
                    +{m.xpReward} XP
                  </span>
                  <span className="font-mono tabular-nums text-[#0F172A] font-semibold">
                    {m.current} / {m.target}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#0F172A] mt-1.5">{m.title}</div>
                <p className="text-xs text-slate-500 mt-1">{m.description}</p>
                <ProgressBar
                  value={m.current}
                  max={m.target}
                  className="mt-3"
                  barClassName={m.completed ? 'bg-emerald-600' : 'bg-[#6D28D9]'}
                />
              </div>
            ))}
          </div>
        </Surface>

        <Surface className="lg:col-span-5 p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Continue Learning</h2>
              <p className="text-xs text-slate-500 mt-0.5">Jump directly into active arenas</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
            >
              View Roadmap
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {continueModules.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-[#0F172A] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0F172A]">{item.title}</div>
                      <div className="text-xs text-slate-500 truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </Surface>
      </div>

      {/* Activity Heatmap + Leaderboard + Recent Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Surface className="lg:col-span-7 p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Learning Activity</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Last 16 weeks of verified submissions and engineering sessions
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span>Less</span>
              <span className="w-3 h-3 rounded-[3px] bg-slate-100 border border-slate-200/80" />
              <span className="w-3 h-3 rounded-[3px] bg-blue-200" />
              <span className="w-3 h-3 rounded-[3px] bg-blue-400" />
              <span className="w-3 h-3 rounded-[3px] bg-[#2563EB]" />
              <span>More</span>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto pb-1">
            <div className="grid grid-flow-col grid-rows-7 gap-1.5 w-max">
              {heatmapDays.map((day) => {
                const bg =
                  day.count === 0
                    ? 'bg-slate-100 border border-slate-200/60'
                    : day.count === 1
                      ? 'bg-blue-200'
                      : day.count <= 3
                        ? 'bg-blue-400'
                        : 'bg-[#2563EB]';
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} engineering ${day.count === 1 ? 'activity' : 'activities'}`}
                    className={`w-3.5 h-3.5 rounded-[3px] ${bg}`}
                  />
                );
              })}
            </div>
          </div>

          {/* Recent Achievements Inline Strip */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#0F172A]">Recent Achievements</h3>
              <button
                type="button"
                onClick={() => onNavigate('achievements')}
                className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
              >
                All {achievements.length} badges
              </button>
            </div>
            {unlockedBadges.length === 0 ? (
              <p className="text-xs text-slate-500">
                Solve your first DSA problem in the Arena to unlock <strong className="text-[#0F172A]">First Commit</strong>.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {unlockedBadges.slice(0, 4).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-[#F8FAFC] border border-slate-200/80"
                  >
                    <Award className="w-5 h-5 text-[#6D28D9] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0F172A] truncate">{b.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{b.requirementText}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Surface>

        {/* Weekly Leaderboard Snapshot */}
        <Surface className="lg:col-span-5 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">Weekly Leaderboard</h2>
                <p className="text-xs text-slate-500 mt-0.5">Top engineers this week</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leaderboard')}
                className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
              >
                Full table
              </button>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {leaderboard.slice(0, 6).map((row) => (
                <div
                  key={row.username}
                  className={`py-2.5 flex items-center justify-between gap-3 px-2 -mx-2 rounded-lg ${
                    row.isCurrentUser ? 'bg-blue-50/70' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 text-xs font-mono tabular-nums font-semibold text-slate-500">
                      #{row.rank}
                    </span>
                    <UserAvatar src={row.avatarUrl} name={row.displayName} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#0F172A] truncate">
                        {row.displayName}
                        {row.isCurrentUser && (
                          <span className="ml-1.5 text-xs font-semibold text-[#2563EB]">(You)</span>
                        )}
                        {row.isSeededDemo && (
                          <span className="ml-1 text-[11px] text-slate-400">(Demo)</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">Lv. {row.level} · {row.rankTitle}</div>
                    </div>
                  </div>
                  <div className="text-xs font-mono tabular-nums font-semibold text-[#0F172A] shrink-0">
                    {row.xp.toLocaleString()} XP
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              Real users + labeled demo peers
            </span>
          </div>
        </Surface>
      </div>
    </div>
  );
}
