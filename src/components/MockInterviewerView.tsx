import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Flag,
  Lightbulb,
  MessageSquare,
  Play,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '../lib/firebase';
import { Button, ProgressBar, SegmentedTabs, Surface } from './ui/primitives';
import type { AppRoute, DashboardPayload, RewardOutcome } from '../types/app';

interface MockInterviewerViewProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onNavigate?: (route: AppRoute) => void;
  onReward: (reward: RewardOutcome | null) => void;
  onRefreshDashboard: () => Promise<void>;
}

const INTERVIEW_CATEGORIES = [
  {
    id: 'DSA',
    title: 'Data Structures & Algorithms',
    focus: 'Complexity trade-offs, edge cases, space optimization, and clean reasoning.',
  },
  {
    id: 'System Design',
    title: 'System Design',
    focus: '100x traffic scaling, caching strategies, sharding, queues, and fault tolerance.',
  },
  {
    id: 'Cybersecurity',
    title: 'Cybersecurity',
    focus: 'API hardening, auth flows, OWASP threat modeling, and zero-trust boundaries.',
  },
  {
    id: 'CS Fundamentals',
    title: 'CS Fundamentals',
    focus: 'OS scheduling, DBMS locking/MVCC, TCP/QUIC transport, and concurrency.',
  },
  {
    id: 'Mixed Technical Interview',
    title: 'Mixed Technical Interview',
    focus: 'Full-loop simulation combining algorithms, architecture, security, and debugging.',
  },
];

interface InterviewSession {
  id: number;
  category: string;
  difficulty?: string;
  status: string;
  isPracticeGuest?: boolean;
  messages: Array<{ role: 'interviewer' | 'candidate'; content: string; timestamp: string }>;
  evaluation?: {
    overallScore: number;
    technicalAccuracy: number;
    systemReasoning: number;
    edgeCaseHandling: number;
    communicationClarity: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    recommendedModules: string[];
  } | null;
  overallScore?: number | null;
}

export function MockInterviewerView({
  dashboard,
  isAuthenticated,
  onRequireAuth,
  onNavigate,
  onReward,
  onRefreshDashboard,
}: MockInterviewerViewProps) {
  const [selectedCategory, setSelectedCategory] = useState(INTERVIEW_CATEGORIES[0].id);
  const [difficulty, setDifficulty] = useState<'Junior / New Grad' | 'Mid-Level' | 'Senior / Staff'>('Mid-Level');
  const [activeSession, setActiveSession] = useState<InterviewSession | null>(null);
  const [replyInput, setReplyInput] = useState('');
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [scratchpad, setScratchpad] = useState('');
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);
  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [shouldConclude, setShouldConclude] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const pastSessions = (dashboard?.interviewSessions ?? []) as InterviewSession[];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages.length, sending]);

  useEffect(() => {
    if (!activeSession || activeSession.status !== 'active') return;
    const id = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [activeSession?.id, activeSession?.status]);

  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const candidateTurns = activeSession
    ? activeSession.messages.filter((m) => m.role === 'candidate').length
    : 0;

  const handleStart = async () => {
    setStarting(true);
    setShouldConclude(false);
    setActiveHint(null);
    setElapsedSeconds(0);
    setScratchpad('');
    try {
      if (isAuthenticated) {
        const res = await authFetch('/api/interview/start', {
          method: 'POST',
          body: JSON.stringify({ category: selectedCategory, difficulty }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not start interview');
        setActiveSession({ ...data.session, difficulty });
      } else {
        const res = await fetch('/api/interview/practice/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: selectedCategory, difficulty }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not start practice interview');
        setActiveSession(data.session);
      }
      setReplyInput('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to start interview.');
    } finally {
      setStarting(false);
    }
  };

  const handleSendAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !replyInput.trim()) return;
    setSending(true);
    setActiveHint(null);
    try {
      if (isAuthenticated && !activeSession.isPracticeGuest) {
        const res = await authFetch(`/api/interview/${activeSession.id}/message`, {
          method: 'POST',
          body: JSON.stringify({
            message: replyInput.trim(),
            scratchpad: showScratchpad ? scratchpad : '',
            difficulty: activeSession.difficulty || difficulty,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to send response');
        setActiveSession({ ...data.session, difficulty: activeSession.difficulty || difficulty });
        setShouldConclude(Boolean(data.shouldConclude));
      } else {
        const res = await fetch('/api/interview/practice/message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: activeSession.category,
            difficulty: activeSession.difficulty || difficulty,
            history: activeSession.messages,
            message: replyInput.trim(),
            scratchpad: showScratchpad ? scratchpad : '',
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to process response');
        setActiveSession((prev) =>
          prev
            ? {
                ...prev,
                messages: [
                  ...prev.messages,
                  {
                    role: 'candidate',
                    content: data.recordedAnswer || replyInput.trim(),
                    timestamp: new Date().toISOString(),
                  },
                  {
                    role: 'interviewer',
                    content: data.reply,
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : null,
        );
        setShouldConclude(Boolean(data.shouldConclude));
      }
      setReplyInput('');
      setScratchpad('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not process answer.');
    } finally {
      setSending(false);
    }
  };

  const handleRequestHint = async () => {
    if (!activeSession || activeSession.status !== 'active') return;
    setLoadingHint(true);
    try {
      const res =
        isAuthenticated && !activeSession.isPracticeGuest
          ? await authFetch(`/api/interview/${activeSession.id}/hint`, { method: 'POST' })
          : await fetch('/api/interview/practice/hint', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                category: activeSession.category,
                history: activeSession.messages,
              }),
            });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not get hint');
      setActiveHint(data.hint);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Hint unavailable.');
    } finally {
      setLoadingHint(false);
    }
  };

  const handleFinish = async () => {
    if (!activeSession) return;
    setFinishing(true);
    try {
      if (isAuthenticated && !activeSession.isPracticeGuest) {
        const res = await authFetch(`/api/interview/${activeSession.id}/finish`, {
          method: 'POST',
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Evaluation failed');
        setActiveSession(data.session);
        onReward(data.reward);
        await onRefreshDashboard();
      } else {
        const res = await fetch('/api/interview/practice/finish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: activeSession.category,
            history: activeSession.messages,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Evaluation failed');
        setActiveSession((prev) =>
          prev
            ? {
                ...prev,
                status: 'completed',
                evaluation: data.evaluation,
                overallScore: data.overallScore,
              }
            : null,
        );
        toast.success('Practice interview evaluated! Sign in with Google to save scorecards and earn +100 XP.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to finish interview.');
    } finally {
      setFinishing(false);
    }
  };

  const routeForRecommendation = (label: string): AppRoute => {
    const l = label.toLowerCase();
    if (l.includes('system') || l.includes('design') || l.includes('arch')) return 'system-design';
    if (l.includes('sec') || l.includes('owasp') || l.includes('auth')) return 'security';
    if (l.includes('debug')) return 'debugging';
    if (l.includes('cs') || l.includes('dbms') || l.includes('os') || l.includes('net')) return 'cs-fundamentals';
    if (l.includes('reason') || l.includes('problem')) return 'problem-solving';
    return 'dsa';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">AI Technical Interviewer</h1>
          <p className="text-sm text-slate-600 mt-1">
            Live one-question-at-a-time technical loops with adaptive probing, optional code
            scratchpad critique, Socratic nudges, and a Hiring Committee scorecard.
          </p>
        </div>

        <SegmentedTabs
          value={difficulty}
          onChange={setDifficulty}
          options={[
            { value: 'Junior / New Grad', label: 'Junior' },
            { value: 'Mid-Level', label: 'Mid-Level' },
            { value: 'Senior / Staff', label: 'Senior' },
          ]}
        />
      </div>

      {!isAuthenticated && (
        <Surface className="p-4 bg-blue-50/50 border-blue-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-700">
            <strong className="text-[#0F172A]">Instant Practice Mode active:</strong> You can run a
            full AI technical interview right now. Sign in with Google to persist scorecards in
            PostgreSQL and claim <strong>+100 XP</strong>.
          </span>
          <Button variant="outline" size="sm" onClick={onRequireAuth}>
            Sign In to Save XP
          </Button>
        </Surface>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Category Selection & Past Interviews */}
        <div className="lg:col-span-4 space-y-5">
          <Surface className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#0F172A]">Select Interview Track</h2>
            <div className="space-y-2">
              {INTERVIEW_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#0F172A]">{cat.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{cat.focus}</div>
                  </button>
                );
              })}
            </div>
            <Button variant="accent" className="w-full" onClick={handleStart} disabled={starting}>
              <Play className="w-4 h-4" />
              {starting
                ? 'Connecting Interviewer...'
                : isAuthenticated
                  ? 'Start Mock Interview (+100 XP)'
                  : 'Start Practice Interview'}
            </Button>
          </Surface>

          <Surface className="p-5 space-y-3">
            <h3 className="text-xs font-semibold text-[#0F172A]">Saved Interview History</h3>
            {pastSessions.length === 0 ? (
              <p className="text-xs text-slate-500">
                {isAuthenticated
                  ? 'Completed interview scorecards will appear here.'
                  : 'Sign in to archive past interview transcripts and track score growth.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pastSessions.slice(0, 6).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSession(s)}
                    className="w-full py-2.5 flex items-center justify-between text-left hover:bg-slate-50 px-2 -mx-2 rounded-lg cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0F172A] truncate">{s.category}</div>
                      <div className="text-[11px] text-slate-500">
                        {s.status === 'completed' ? 'Evaluated' : 'In Progress'}
                      </div>
                    </div>
                    {s.overallScore != null ? (
                      <span className="font-mono tabular-nums text-xs font-bold text-[#2563EB]">
                        {s.overallScore}/100
                      </span>
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </Surface>
        </div>

        {/* Right: Active Interview Room & Scorecard */}
        <div className="lg:col-span-8 space-y-5">
          {!activeSession ? (
            <Surface className="p-10 text-center space-y-4">
              <MessageSquare className="w-9 h-9 text-[#2563EB] mx-auto" />
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Ready for Your Technical Loop</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto mt-1.5">
                  Pick a track and difficulty level on the left, then launch the interview room.
                  Expect four structured turns with live follow-ups on bottlenecks, complexity, and
                  trade-offs.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto pt-2 text-left text-xs">
                <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200/80">
                  <div className="font-semibold text-[#0F172A]">1. Focused Prompts</div>
                  <div className="text-slate-500 mt-0.5">One concrete question at a time.</div>
                </div>
                <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200/80">
                  <div className="font-semibold text-[#0F172A]">2. Live Scratchpad</div>
                  <div className="text-slate-500 mt-0.5">Attach code or architecture notes.</div>
                </div>
                <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200/80">
                  <div className="font-semibold text-[#0F172A]">3. Committee Rubric</div>
                  <div className="text-slate-500 mt-0.5">4-axis scored engineering feedback.</div>
                </div>
              </div>
            </Surface>
          ) : (
            <>
              <Surface className="overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200/80 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>{activeSession.category}</span>
                      <span>·</span>
                      <span>{activeSession.difficulty || difficulty}</span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">Turn {Math.min(candidateTurns + 1, 4)} / 4</span>
                    </div>
                    <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                      Principal Engineering Interviewer
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {activeSession.status === 'active' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-600 bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg">
                        <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                        {formatTimer(elapsedSeconds)}
                      </span>
                    )}
                    {activeSession.status === 'active' ? (
                      <Button
                        variant={shouldConclude ? 'violet' : 'outline'}
                        size="sm"
                        onClick={handleFinish}
                        disabled={finishing || candidateTurns === 0}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {finishing ? 'Evaluating...' : 'Finish & Evaluate'}
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Completed · Score {activeSession.overallScore}/100
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Strip */}
                {activeSession.status === 'active' && (
                  <div className="px-5 py-2 border-b border-slate-100 bg-white">
                    <ProgressBar value={Math.min(candidateTurns, 4)} max={4} className="h-1.5" />
                  </div>
                )}

                <div className="p-5 space-y-4 max-h-[440px] overflow-y-auto">
                  {activeSession.messages.map((msg, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18 }}
                      className={`flex ${msg.role === 'candidate' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                          msg.role === 'candidate'
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-[#F8FAFC] border border-slate-200/90 text-[#0F172A]'
                        }`}
                      >
                        <div
                          className={`text-[11px] font-medium mb-1 ${
                            msg.role === 'candidate' ? 'text-slate-300' : 'text-[#2563EB]'
                          }`}
                        >
                          {msg.role === 'candidate' ? 'You (Candidate)' : 'DevForge Interviewer'}
                        </div>
                        {msg.content}
                      </div>
                    </motion.div>
                  ))}

                  {sending && (
                    <div className="flex justify-start">
                      <div className="rounded-xl px-4 py-3 bg-[#F8FAFC] border border-slate-200/90 text-xs text-slate-500">
                        Interviewer is reviewing your reasoning and preparing a follow-up...
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {activeHint && (
                  <div className="mx-5 mb-3 p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold">Interviewer Nudge: </strong>
                      {activeHint}
                    </div>
                  </div>
                )}

                {activeSession.status === 'active' && (
                  <form
                    onSubmit={handleSendAnswer}
                    className="p-4 border-t border-slate-200/80 bg-white space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant={showScratchpad ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => setShowScratchpad((s) => !s)}
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          {showScratchpad ? 'Hide Code Scratchpad' : 'Attach Code / Design Scratchpad'}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleRequestHint}
                          disabled={loadingHint}
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          {loadingHint ? 'Thinking...' : 'Ask for Nudge'}
                        </Button>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        Explain trade-offs, complexity & edge cases
                      </span>
                    </div>

                    {showScratchpad && (
                      <textarea
                        value={scratchpad}
                        onChange={(e) => setScratchpad(e.target.value)}
                        rows={4}
                        spellCheck={false}
                        placeholder="// Optional: paste code, SQL schema, or component flow for the interviewer to critique..."
                        className="w-full p-3 font-mono text-xs bg-[#0F172A] text-slate-100 rounded-lg focus:outline-none"
                      />
                    )}

                    <div className="flex flex-col sm:flex-row gap-3">
                      <textarea
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        rows={2}
                        placeholder="State your approach clearly—mention data structures, scaling bottlenecks, and failure modes..."
                        className="flex-1 p-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white resize-none"
                      />
                      <Button
                        type="submit"
                        variant="accent"
                        disabled={sending || !replyInput.trim()}
                        className="sm:self-end"
                      >
                        <Send className="w-4 h-4" />
                        {sending ? 'Sending...' : 'Respond'}
                      </Button>
                    </div>
                  </form>
                )}
              </Surface>

              {activeSession.evaluation && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <Surface className="p-6 space-y-5">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      <div>
                        <h3 className="text-base font-bold text-[#0F172A]">Hiring Committee Scorecard</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {activeSession.isPracticeGuest
                            ? 'Practice Scorecard · Sign in to save and count toward Readiness'
                            : 'Saved to PostgreSQL and factored into your Engineering Readiness Score'}
                        </p>
                      </div>
                      <div className="text-2xl font-bold font-mono tabular-nums text-[#2563EB]">
                        {activeSession.evaluation.overallScore}/100
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: 'Technical Accuracy', v: activeSession.evaluation.technicalAccuracy },
                        { label: 'System Reasoning', v: activeSession.evaluation.systemReasoning },
                        { label: 'Edge Cases', v: activeSession.evaluation.edgeCaseHandling },
                        { label: 'Communication', v: activeSession.evaluation.communicationClarity },
                      ].map((m) => (
                        <div key={m.label}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-slate-600">{m.label}</span>
                            <span className="font-mono tabular-nums font-semibold text-[#0F172A]">{m.v}</span>
                          </div>
                          <ProgressBar value={m.v} />
                        </div>
                      ))}
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed">
                      {activeSession.evaluation.summary}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-200/80">
                        <div className="font-semibold text-emerald-800 mb-1.5">Strengths</div>
                        <ul className="space-y-1 text-emerald-950">
                          {activeSession.evaluation.strengths.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-4 rounded-lg bg-amber-50/60 border border-amber-200/80">
                        <div className="font-semibold text-amber-900 mb-1.5">Areas to Sharpen</div>
                        <ul className="space-y-1 text-amber-950">
                          {activeSession.evaluation.weaknesses.map((w, i) => (
                            <li key={i}>• {w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {onNavigate && activeSession.evaluation.recommendedModules?.length > 0 && (
                      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#0F172A] mr-1">
                          Recommended Follow-Up Practice:
                        </span>
                        {activeSession.evaluation.recommendedModules.slice(0, 3).map((rec) => (
                          <Button
                            key={rec}
                            variant="outline"
                            size="sm"
                            onClick={() => onNavigate(routeForRecommendation(rec))}
                          >
                            {rec}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        ))}
                      </div>
                    )}
                  </Surface>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
