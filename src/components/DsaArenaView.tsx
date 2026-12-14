import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { DSA_PROBLEMS, DSA_TOPICS, type DsaProblem } from '../data/dsaProblems';
import { authFetch } from '../lib/firebase';
import { Button, SegmentedTabs, Surface } from './ui/primitives';
import { AlgorithmStepVisualizer } from './InteractiveVisuals';
import type { DashboardPayload, RewardOutcome } from '../types/app';

interface DsaArenaViewProps {
  dashboard: DashboardPayload | null;
  isAuthenticated: boolean;
  initialChallengeId?: string;
  onRequireAuth: () => void;
  onReward: (reward: RewardOutcome | null) => void;
  onRefreshDashboard: () => Promise<void>;
}

interface TestResult {
  index: number;
  passed: boolean;
  displayInput: string;
  displayExpected: string;
  actual: string;
  runtimeMs: number;
  error?: string;
}

interface ExecutionState {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  totalRuntimeMs: number;
  results: TestResult[];
  compileError?: string;
}

export function DsaArenaView({
  dashboard,
  isAuthenticated,
  initialChallengeId,
  onRequireAuth,
  onReward,
  onRefreshDashboard,
}: DsaArenaViewProps) {
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const [selectedProblem, setSelectedProblem] = useState<DsaProblem | null>(() => {
    if (initialChallengeId) {
      return DSA_PROBLEMS.find((p) => p.id === initialChallengeId) ?? null;
    }
    return null;
  });

  const [codeByProblem, setCodeByProblem] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'description' | 'visual' | 'hints' | 'solution' | 'history'>('description');
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [execution, setExecution] = useState<ExecutionState | null>(null);
  const [history, setHistory] = useState<
    Array<{ id: number; status: string; score: number; createdAt: string; feedback?: Record<string, unknown> }>
  >([]);
  const [startTimestamp, setStartTimestamp] = useState<number>(Date.now());

  useEffect(() => {
    if (initialChallengeId) {
      const found = DSA_PROBLEMS.find((p) => p.id === initialChallengeId);
      if (found) setSelectedProblem(found);
    }
  }, [initialChallengeId]);

  useEffect(() => {
    if (!selectedProblem) return;
    setExecution(null);
    setRevealedHints(0);
    setActiveTab('description');
    setStartTimestamp(Date.now());

    if (isAuthenticated) {
      authFetch(`/api/dsa/${selectedProblem.id}/submissions`)
        .then((r) => r.json())
        .then((d) => setHistory(Array.isArray(d.submissions) ? d.submissions : []))
        .catch(() => setHistory([]));
    }
  }, [selectedProblem, isAuthenticated]);

  const solvedSet = useMemo(() => new Set(dashboard?.completedIds.dsa ?? []), [dashboard]);
  const bookmarkSet = useMemo(() => new Set(dashboard?.bookmarks ?? []), [dashboard]);

  const filteredProblems = useMemo(() => {
    return DSA_PROBLEMS.filter((p) => {
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
      if (onlyBookmarked && !bookmarkSet.has(p.id)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return p.title.toLowerCase().includes(q) || p.topic.toLowerCase().includes(q);
      }
      return true;
    });
  }, [difficultyFilter, topicFilter, onlyBookmarked, search, bookmarkSet]);

  const currentCode = selectedProblem
    ? (codeByProblem[selectedProblem.id] ?? selectedProblem.starterCode)
    : '';

  const handleToggleBookmark = async (problemId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    try {
      const res = await authFetch('/api/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({ challengeId: problemId, module: 'dsa' }),
      });
      if (!res.ok) throw new Error();
      await onRefreshDashboard();
    } catch {
      toast.error('Unable to update bookmark.');
    }
  };

  const handleRunCode = async () => {
    if (!selectedProblem) return;
    setRunning(true);
    try {
      const res = await fetch('/api/dsa/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: selectedProblem.id, code: currentCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Execution failed');
      setExecution(data.execution);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to execute tests.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!selectedProblem) return;
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    setSubmitting(true);
    try {
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTimestamp) / 1000));
      const res = await authFetch('/api/dsa/submit', {
        method: 'POST',
        body: JSON.stringify({
          problemId: selectedProblem.id,
          code: currentCode,
          timeTakenSeconds: elapsedSec,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setExecution(data.execution);
      if (data.execution.allPassed) {
        onReward(data.reward);
        await onRefreshDashboard();
      } else {
        toast.error(
          `${data.execution.passedCount}/${data.execution.totalCount} test cases passed. Refine edge cases and submit again.`,
        );
      }
      const histRes = await authFetch(`/api/dsa/${selectedProblem.id}/submissions`);
      const histData = await histRes.json();
      setHistory(Array.isArray(histData.submissions) ? histData.submissions : []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (selectedProblem) {
    const isSolved = solvedSet.has(selectedProblem.id);
    const isBookmarked = bookmarkSet.has(selectedProblem.id);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setSelectedProblem(null)}>
              <ChevronLeft className="w-4 h-4" />
              All Problems
            </Button>
            <div>
              <h1 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                {selectedProblem.title}
                {isSolved && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              </h1>
              <div className="text-xs text-slate-500">
                {selectedProblem.topic} · {selectedProblem.difficulty} ·{' '}
                <span className="font-mono tabular-nums text-[#2563EB] font-medium">
                  +{selectedProblem.xpReward} XP
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleToggleBookmark(selectedProblem.id)}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#2563EB] text-[#2563EB]' : ''}`} />
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCodeByProblem((prev) => ({
                  ...prev,
                  [selectedProblem.id]: selectedProblem.starterCode,
                }))
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Panel: Problem Statement, Hints, Solution, History */}
          <Surface className="lg:col-span-5 p-5 space-y-4">
            <SegmentedTabs
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { value: 'description', label: 'Problem' },
                { value: 'visual', label: 'Visual Guide' },
                { value: 'hints', label: `Hints (${selectedProblem.hints.length})` },
                { value: 'solution', label: 'Solution' },
                { value: 'history', label: 'History' },
              ]}
            />

            {activeTab === 'description' && (
              <div className="space-y-5 text-sm">
                <p className="text-slate-700 leading-relaxed">{selectedProblem.statement}</p>

                <div>
                  <h3 className="text-xs font-semibold text-[#0F172A] mb-2">Examples</h3>
                  <div className="space-y-3">
                    {selectedProblem.examples.map((ex, i) => (
                      <div key={i} className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200/80 font-mono text-xs space-y-1">
                        <div>
                          <span className="text-slate-500">Input: </span>
                          <span className="text-[#0F172A]">{ex.input}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Output: </span>
                          <span className="text-[#2563EB] font-semibold">{ex.output}</span>
                        </div>
                        {ex.explanation && (
                          <div className="font-sans text-slate-600 pt-1">{ex.explanation}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#0F172A] mb-2">Constraints</h3>
                  <ul className="space-y-1 text-xs text-slate-600 font-mono">
                    {selectedProblem.constraints.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'visual' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Step through how O(n) hash maps and sliding windows update pointers and memory in real time.
                </p>
                <AlgorithmStepVisualizer compact />
              </div>
            )}

            {activeTab === 'hints' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Reveal one hint at a time when stuck instead of jumping straight to the solution.
                </p>
                {selectedProblem.hints.slice(0, revealedHints).map((hint, idx) => (
                  <div key={idx} className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200/80 text-sm text-slate-700">
                    <div className="text-xs font-semibold text-[#2563EB] mb-1">Hint {idx + 1}</div>
                    {hint}
                  </div>
                ))}
                {revealedHints < selectedProblem.hints.length ? (
                  <Button variant="outline" size="sm" onClick={() => setRevealedHints((h) => h + 1)}>
                    <Lightbulb className="w-4 h-4" />
                    Reveal Hint {revealedHints + 1}
                  </Button>
                ) : (
                  <p className="text-xs text-slate-500">All hints revealed for this problem.</p>
                )}
              </div>
            )}

            {activeTab === 'solution' && (
              <div className="space-y-4">
                <div className="text-xs text-slate-600 flex items-center gap-4">
                  <span>
                    Time: <strong className="font-mono text-[#0F172A]">{selectedProblem.timeComplexity}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    Space: <strong className="font-mono text-[#0F172A]">{selectedProblem.spaceComplexity}</strong>
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedProblem.solutionExplanation}
                </p>
                <pre className="p-4 rounded-lg bg-[#0F172A] text-slate-100 text-xs overflow-x-auto leading-relaxed">
                  <code>{selectedProblem.solutionCode}</code>
                </pre>
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() =>
                    setCodeByProblem((prev) => ({
                      ...prev,
                      [selectedProblem.id]: selectedProblem.solutionCode,
                    }))
                  }
                >
                  Load Reference Solution into Editor
                </Button>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-2">
                {!isAuthenticated ? (
                  <div className="py-6 text-center space-y-3">
                    <p className="text-sm text-slate-600">Sign in to persist submission history and earn XP.</p>
                    <Button variant="accent" size="sm" onClick={onRequireAuth}>
                      Sign In with Google
                    </Button>
                  </div>
                ) : history.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">No submissions recorded for this problem yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {history.map((sub) => (
                      <div key={sub.id} className="py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <span
                            className={`font-semibold ${
                              sub.status === 'passed' ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {sub.status === 'passed' ? 'Accepted' : 'Failed'}
                          </span>
                          <span className="text-slate-400 mx-2">·</span>
                          <span className="font-mono tabular-nums text-slate-700">Score {sub.score}%</span>
                        </div>
                        <span className="text-slate-500 font-mono">
                          {new Date(sub.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Surface>

          {/* Right Panel: Code Editor & Sandboxed Test Output */}
          <div className="lg:col-span-7 space-y-4">
            <Surface className="overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200/80 flex items-center justify-between bg-[#F8FAFC]">
                <div className="text-xs font-mono text-slate-600">
                  JavaScript (Node Sandboxed Runner) · <span className="text-[#0F172A] font-medium">{selectedProblem.functionName}()</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleRunCode} disabled={running || submitting}>
                    <Play className="w-3.5 h-3.5" />
                    {running ? 'Running...' : 'Run Tests'}
                  </Button>
                  <Button variant="accent" size="sm" onClick={handleSubmitCode} disabled={running || submitting}>
                    <Send className="w-3.5 h-3.5" />
                    {submitting ? 'Submitting...' : 'Submit'}
                  </Button>
                </div>
              </div>

              <textarea
                value={currentCode}
                onChange={(e) =>
                  setCodeByProblem((prev) => ({
                    ...prev,
                    [selectedProblem.id]: e.target.value,
                  }))
                }
                spellCheck={false}
                rows={15}
                className="w-full p-4 font-mono text-sm leading-relaxed text-[#0F172A] bg-white focus:outline-none resize-y"
              />
            </Surface>

            {/* Test Execution Results */}
            <Surface className="p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-[#0F172A]">Test Case Verification</h3>
                {execution && (
                  <div className="text-xs font-mono tabular-nums flex items-center gap-3">
                    <span className={execution.allPassed ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                      {execution.passedCount} / {execution.totalCount} Passed
                    </span>
                    <span className="text-slate-500">{execution.totalRuntimeMs} ms</span>
                  </div>
                )}
              </div>

              {!execution ? (
                <p className="text-xs text-slate-500 mt-3">
                  Click <strong>Run Tests</strong> to execute against {selectedProblem.testCases.length} isolated test cases, or <strong>Submit</strong> to verify and claim XP.
                </p>
              ) : execution.compileError ? (
                <div className="mt-3 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-mono">
                  {execution.compileError}
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {execution.results.map((r) => (
                    <div
                      key={r.index}
                      className={`p-3 rounded-lg border text-xs font-mono ${
                        r.passed
                          ? 'bg-emerald-50/50 border-emerald-200/80'
                          : 'bg-red-50/50 border-red-200/80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                          {r.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-red-700" />
                          )}
                          Case {r.index} · {r.passed ? 'Passed' : 'Failed'}
                        </span>
                        <span className="text-slate-500 tabular-nums">{r.runtimeMs} ms</span>
                      </div>
                      <div className="mt-1.5 text-slate-600 break-all">Input: {r.displayInput}</div>
                      <div className="text-slate-600 break-all">Expected: {r.displayExpected}</div>
                      <div className="text-[#0F172A] break-all">
                        Actual: {r.error ? `Error: ${r.error}` : r.actual}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Surface>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">DSA Arena</h1>
          <p className="text-sm text-slate-600 mt-1">
            Practice core data structures and algorithms with isolated test execution and verified XP awards.
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600">
          Solved {solvedSet.size} / {DSA_PROBLEMS.length} challenges
        </div>
      </div>

      {/* Filters & Search */}
      <Surface className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by problem or topic..."
            className="w-full h-9 pl-9 pr-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedTabs
            value={difficultyFilter}
            onChange={setDifficultyFilter}
            options={[
              { value: 'All', label: 'All' },
              { value: 'Easy', label: 'Easy' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Hard', label: 'Hard' },
            ]}
          />

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="h-9 px-3 text-xs font-medium bg-white border border-slate-200 rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="All">All Topics</option>
            {DSA_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <Button
            variant={onlyBookmarked ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setOnlyBookmarked((b) => !b)}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Bookmarks
          </Button>
        </div>
      </Surface>

      {/* Problem Table */}
      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs text-slate-500">
                <th className="py-3 px-5 font-medium w-12">Status</th>
                <th className="py-3 px-5 font-medium">Problem</th>
                <th className="py-3 px-5 font-medium">Topic</th>
                <th className="py-3 px-5 font-medium">Difficulty</th>
                <th className="py-3 px-5 font-medium text-right">Reward</th>
                <th className="py-3 px-5 font-medium text-right w-28">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredProblems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    No DSA challenges match the current filters.
                  </td>
                </tr>
              ) : (
                filteredProblems.map((prob) => {
                  const isSolved = solvedSet.has(prob.id);
                  const isBookmarked = bookmarkSet.has(prob.id);
                  const diffClass =
                    prob.difficulty === 'Easy'
                      ? 'text-emerald-700'
                      : prob.difficulty === 'Medium'
                        ? 'text-amber-700'
                        : 'text-red-700';

                  return (
                    <tr
                      key={prob.id}
                      onClick={() => setSelectedProblem(prob)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        {isSolved ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <span className="block w-4 h-4 rounded-full border border-slate-300" />
                        )}
                      </td>
                      <td className="py-3.5 px-5 font-medium text-[#0F172A]">{prob.title}</td>
                      <td className="py-3.5 px-5 text-slate-600 text-xs">{prob.topic}</td>
                      <td className={`py-3.5 px-5 text-xs font-semibold ${diffClass}`}>
                        {prob.difficulty}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums text-xs text-[#2563EB] font-medium">
                        +{prob.xpReward} XP
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => handleToggleBookmark(prob.id, e)}
                            aria-label="Toggle bookmark"
                            className="p-1.5 text-slate-400 hover:text-[#2563EB] cursor-pointer"
                          >
                            <Bookmark
                              className={`w-4 h-4 ${isBookmarked ? 'fill-[#2563EB] text-[#2563EB]' : ''}`}
                            />
                          </button>
                          <Button variant="outline" size="sm" onClick={() => setSelectedProblem(prob)}>
                            Solve
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
}
