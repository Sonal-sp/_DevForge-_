import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Brain,
  Bug,
  CheckCircle2,
  Code2,
  Cpu,
  GitBranch,
  Layers,
  Lock,
  MessageSquare,
  Shield,
  Trophy,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Button, ProgressBar, UserAvatar } from './ui/primitives';
import { ConceptExplainerShowcase } from './InteractiveVisuals';
import type { AppRoute, LeaderboardEntry } from '../types/app';
import { SKILL_TREE_NODES } from '../data/gamification';

interface LandingPageProps {
  isAuthenticated: boolean;
  onStartJourney: () => void;
  onExploreChallenges: (route?: AppRoute) => void;
}

const SIX_MODULES = [
  {
    index: '01',
    title: 'Data Structures & Algorithms',
    route: 'dsa' as AppRoute,
    summary:
      'Solve curated array, tree, graph, and dynamic programming problems in an isolated test runner with runtime verification and complexity breakdowns.',
    meta: '12+ executable problems · Verified test suites',
    icon: Code2,
  },
  {
    index: '02',
    title: 'System Design Studio',
    route: 'system-design' as AppRoute,
    summary:
      'Drag, connect, and annotate real distributed architecture components—Load Balancers, Caches, Queues, CDNs, and Databases—then evaluate scalability and trade-offs.',
    meta: '7 real-world architectures · Interactive React Flow canvas',
    icon: Layers,
  },
  {
    index: '03',
    title: 'Cybersecurity & Secure Coding',
    route: 'security' as AppRoute,
    summary:
      'Inspect vulnerable production handlers for SQL injection, XSS, JWT forgery, IDOR, CSRF, and SSRF. Document blast radius and compare secure remediations.',
    meta: '7 OWASP vulnerability labs · Side-by-side diffs',
    icon: Shield,
  },
  {
    index: '04',
    title: 'Logical Problem Solving',
    route: 'problem-solving' as AppRoute,
    summary:
      'Articulate your constraint analysis and system trade-offs before unlocking the reference strategy. Evaluated on decomposition, edge cases, and efficiency.',
    meta: 'Write-before-reveal rubric · Engineering scenarios',
    icon: Brain,
  },
  {
    index: '05',
    title: 'CS Fundamentals',
    route: 'cs-fundamentals' as AppRoute,
    summary:
      'Apply Operating Systems, DBMS transactions, B-Tree indexing, TCP/HTTP3 networking, and concurrency locking to realistic production incidents.',
    meta: 'OS, DBMS, Networks, Concurrency & Architecture',
    icon: Cpu,
  },
  {
    index: '06',
    title: 'Debugging & Code Review',
    route: 'debugging' as AppRoute,
    summary:
      'Pinpoint infinite loops, N+1 SQL storms, and double-spend race conditions under timed diagnosis with root-cause accuracy tracking.',
    meta: 'Timed root-cause audits · Patch verification',
    icon: Bug,
  },
];

export function LandingPage({
  isAuthenticated,
  onStartJourney,
  onExploreChallenges,
}: LandingPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    fetch('/api/public/leaderboard?scope=weekly')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.rankings)) {
          setLeaderboard(data.rankings.slice(0, 5));
        }
      })
      .catch(() => {});
  }, []);

  const dsaPreviewNodes = SKILL_TREE_NODES.filter((n) => n.tree === 'dsa');

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            DevForge
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#visuals" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Visual Lab
            </a>
            <a href="#modules" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Modules
            </a>
            <a href="#progression" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Skill Tree
            </a>
            <a href="#interviewer" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              AI Interviewer
            </a>
            <a href="#rankings" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
              Leaderboard
            </a>
          </nav>

          <Button
            variant="accent"
            size="sm"
            onClick={onStartJourney}
          >
            {isAuthenticated ? 'Open Dashboard' : 'Start Your Journey'}
          </Button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="max-w-[1200px] mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-sm font-medium text-[#2563EB] mb-4">
                Don’t just solve problems. Think, build, secure and engineer.
              </p>
              <h1 className="text-[clamp(2.5rem,4.3vw,3.75rem)] font-extrabold tracking-tight leading-[1.08] text-[#0F172A] max-w-xl">
                Think Like an Engineer. Build Like One.
              </h1>
              <p className="mt-6 text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
                Master DSA, System Design, Cybersecurity and real-world engineering through
                challenges, missions and AI-powered interviews.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Button variant="accent" size="lg" onClick={onStartJourney}>
                  {isAuthenticated ? 'Continue to Dashboard' : 'Start Your Journey'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="lg" onClick={() => onExploreChallenges('dsa')}>
                  Explore Challenges
                </Button>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200/90 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span>6 Core Engineering Disciplines</span>
                <span aria-hidden="true">·</span>
                <span>Sandboxed Code Execution</span>
                <span aria-hidden="true">·</span>
                <span>Prerequisite-Gated Skill Trees</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.06 }}
              className="lg:col-span-6 flex"
            >
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200/90 bg-white flex flex-col">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_devforge_workspace_1797229510105.jpg"
                    alt="DevForge engineering desk with system architecture schematics and code editor"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-72 lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-72 lg:h-full bg-gradient-to-br from-slate-100 to-blue-50 flex flex-col items-center justify-center p-8 text-center">
                    <Layers className="w-10 h-10 text-[#2563EB] mb-3" />
                    <p className="font-semibold text-[#0F172A]">DevForge Engineering Studio</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Algorithms · Distributed Systems · Security · AI Mock Interviews
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Grounded Platform Metric Strip (Full-Width Row Below Split) */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200/90 border border-slate-200/90 rounded-xl overflow-hidden">
            <div className="bg-white p-6">
              <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">10 Levels</div>
              <div className="text-xs text-slate-500 mt-1">Code Rookie to Engineering Master</div>
            </div>
            <div className="bg-white p-6">
              <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">6 Domains</div>
              <div className="text-xs text-slate-500 mt-1">DSA, Systems, Security, CS, Logic & Debug</div>
            </div>
            <div className="bg-white p-6">
              <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">5 Boss Battles</div>
              <div className="text-xs text-slate-500 mt-1">Multi-stage production architecture trials</div>
            </div>
            <div className="bg-white p-6">
              <div className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">Separate Scores</div>
              <div className="text-xs text-slate-500 mt-1">XP tracks habit · Readiness tracks mastery</div>
            </div>
          </div>
        </section>

        {/* Interactive Visual Learning Showcase */}
        <section id="visuals" className="border-t border-slate-200/80 bg-[#F8FAFC] py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <ConceptExplainerShowcase />
          </div>
        </section>

        {/* Six Learning Modules */}
        <section id="modules" className="border-t border-slate-200/80 bg-white py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#2563EB]">Core Curriculum</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A]">
                Six integrated arenas built for industry readiness
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Conventional coding drills stop at syntax. DevForge trains every discipline required
                to pass senior-bar interviews and ship secure distributed systems.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SIX_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.index}
                    className="group bg-[#F8FAFC] border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                        <span className="font-mono font-semibold text-[#0F172A]">{mod.index}.</span>
                        <Icon className="w-4 h-4 text-slate-500 group-hover:text-[#2563EB] transition-colors" />
                      </div>
                      <h3 className="text-lg font-semibold text-[#0F172A]">{mod.title}</h3>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{mod.summary}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                      <span className="text-xs text-slate-500 truncate">{mod.meta}</span>
                      <button
                        type="button"
                        onClick={() => onExploreChallenges(mod.route)}
                        className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Open
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Gamification & Prerequisite Skill Tree Preview */}
        <section id="progression" className="border-t border-slate-200/80 bg-[#F8FAFC] py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#6D28D9]">Sophisticated Progression</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A]">
                  Skill trees unlocked by verified mastery, never XP farming
                </h2>
                <p className="mt-4 text-slate-600 leading-relaxed">
                  Daily quests, weekly missions, streaks, and developer ranks keep your momentum
                  high—while prerequisite-gated skill trees and anti-duplication XP checks guarantee
                  every badge represents genuine technical depth.
                </p>

                <div className="mt-8 space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#0F172A]">
                        Verified XP Ledger & Daily Quests
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Earn 10–50 XP on DSA, 100 XP on System Design and Mock Interviews, and 200 XP
                        on Boss Battles with server-enforced deduplication.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <GitBranch className="w-5 h-5 text-[#6D28D9] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#0F172A]">
                        Three Branching Skill Trees
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Advance cleanly across DSA, Distributed Architecture, and Application Security
                        by passing prerequisite topic challenges.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 lg:p-8">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">DSA Mastery Skill Path</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Each stage requires passing the preceding topic’s verified challenge
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onExploreChallenges('skill-tree')}
                    className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Inspect full tree
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dsaPreviewNodes.map((node, idx) => {
                    const state = idx < 2 ? 'Completed' : idx === 2 ? 'In Progress' : 'Prerequisite Locked';
                    return (
                      <div
                        key={node.id}
                        className="p-4 rounded-lg border border-slate-200/80 bg-[#F8FAFC] flex items-start justify-between gap-3"
                      >
                        <div>
                          <div className="text-xs font-mono text-slate-500">
                            Stage 0{idx + 1} · {state}
                          </div>
                          <div className="text-sm font-semibold text-[#0F172A] mt-1">
                            {node.title}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">{node.subtitle}</div>
                        </div>
                        {idx < 2 ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        ) : idx === 2 ? (
                          <ArrowRight className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                        ) : (
                          <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Interviewer + Engineering Readiness Score Preview */}
        <section id="interviewer" className="border-t border-slate-200/80 bg-white py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* AI Interviewer Preview */}
              <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200/90 rounded-xl p-6 lg:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium text-[#2563EB]">AI Technical Interviewer</span>
                    <span className="text-xs text-slate-500">5 Interview Categories</span>
                  </div>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
                    Adaptive follow-ups that challenge weak assumptions
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Practice one question at a time across DSA, System Design, Cybersecurity, CS
                    Fundamentals, and Mixed rounds—followed by a structured committee scorecard.
                  </p>

                  <div className="mt-6 space-y-3 border-t border-slate-200/80 pt-5">
                    <div className="bg-white border border-slate-200/80 rounded-lg p-4">
                      <div className="text-xs font-medium text-slate-500 mb-1">
                        Principal Interviewer · System Design
                      </div>
                      <p className="text-sm text-[#0F172A]">
                        “You placed a single PostgreSQL primary behind your URL shortener. What
                        happens when traffic spikes 100× on a viral link, and why choose Redis
                        cache-aside over write-through here?”
                      </p>
                    </div>
                    <div className="bg-[#0F172A] text-white rounded-lg p-4 ml-6">
                      <div className="text-xs text-slate-300 mb-1">Candidate Response</div>
                      <p className="text-sm text-slate-100">
                        “Since redirects are 100:1 read-heavy, cache-aside with single-flight
                        coalescing prevents thundering herds while keeping write latency low on
                        infrequent creations.”
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Server-side Gemini evaluation
                  </span>
                  <Button variant="primary" size="sm" onClick={() => onExploreChallenges('interviewer')}>
                    Launch Mock Interview
                  </Button>
                </div>
              </div>

              {/* Engineering Readiness Score Preview */}
              <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 lg:p-8 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-medium text-[#6D28D9]">Competency Engine</span>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
                    Engineering Readiness Score
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    XP rewards daily consistency. Readiness measures verified engineering competency
                    across six domains—so you always know your true interview signal.
                  </p>

                  <div className="mt-6 space-y-4">
                    {[
                      { label: 'Data Structures & Algorithms', score: 84 },
                      { label: 'System Design Architecture', score: 78 },
                      { label: 'Cybersecurity & OWASP', score: 72 },
                      { label: 'Debugging & Root Cause', score: 81 },
                      { label: 'CS Fundamentals', score: 76 },
                    ].map((row) => (
                      <div key={row.label}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-[#0F172A]">{row.label}</span>
                          <span className="font-mono tabular-nums text-slate-600">{row.score}%</span>
                        </div>
                        <ProgressBar value={row.score} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
                  <span>Sample benchmark profile</span>
                  <button
                    type="button"
                    onClick={() => onExploreChallenges('readiness')}
                    className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                  >
                    View readiness model
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Leaderboard Preview */}
        <section id="rankings" className="border-t border-slate-200/80 bg-[#F8FAFC] py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-medium text-[#2563EB]">Weekly Standings</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A]">
                  Compete on verified engineering progress
                </h2>
              </div>
              <Button variant="outline" size="sm" onClick={() => onExploreChallenges('leaderboard')}>
                <Trophy className="w-4 h-4" />
                View Full Leaderboard
              </Button>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 text-xs text-slate-500">
                      <th className="py-3.5 px-5 font-medium">Rank</th>
                      <th className="py-3.5 px-5 font-medium">Engineer</th>
                      <th className="py-3.5 px-5 font-medium">Developer Title</th>
                      <th className="py-3.5 px-5 font-medium text-right">Level</th>
                      <th className="py-3.5 px-5 font-medium text-right">Weekly XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {leaderboard.map((row) => (
                      <tr key={row.username} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-5 font-mono tabular-nums font-semibold text-[#0F172A]">
                          #{row.rank}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <UserAvatar src={row.avatarUrl} name={row.displayName} size="sm" />
                            <div>
                              <div className="font-medium text-[#0F172A]">
                                {row.displayName}{' '}
                                {row.isSeededDemo && (
                                  <span className="text-xs font-normal text-slate-400">(Demo)</span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 font-mono">@{row.username}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-slate-600">{row.rankTitle}</td>
                        <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-700">
                          Lv. {row.level}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono tabular-nums font-semibold text-[#2563EB]">
                          {row.xp.toLocaleString()} XP
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-slate-200/80 bg-[#0F172A] text-white py-20">
          <div className="max-w-[1200px] mx-auto px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl lg:text-4xl font-bold tracking-tight">
                Ready to build real engineering intuition?
              </h2>
              <p className="mt-3 text-slate-300 text-base leading-relaxed">
                Sign in with Google to generate your personalized roadmap, persist code submissions
                and architecture diagrams in PostgreSQL, and benchmark yourself with AI interviews.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button variant="accent" size="lg" onClick={onStartJourney}>
                {isAuthenticated ? 'Enter Workspace' : 'Start Your Journey'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200/80 py-8">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="font-semibold text-[#0F172A]">DevForge</div>
          <div>Think, build, secure and engineer.</div>
        </div>
      </footer>
    </div>
  );
}
