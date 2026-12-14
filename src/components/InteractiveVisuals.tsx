import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Database,
  Globe,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Zap,
} from 'lucide-react';
import { Button, SegmentedTabs, Surface } from './ui/primitives';

/* ==================== 1. ALGORITHM STEP-BY-STEP VISUALIZER ==================== */

interface TwoSumStep {
  index: number;
  value: number;
  complement: number;
  mapSnapshot: Array<{ key: number; idx: number }>;
  foundPair: [number, number] | null;
  caption: string;
}

const TWO_SUM_ARRAY = [2, 11, 7, 15];
const TWO_SUM_TARGET = 9;
const TWO_SUM_STEPS: TwoSumStep[] = [
  {
    index: -1,
    value: 0,
    complement: 0,
    mapSnapshot: [],
    foundPair: null,
    caption: 'Goal: Find two indices adding up to 9 in O(n) single pass using a Hash Map.',
  },
  {
    index: 0,
    value: 2,
    complement: 7,
    mapSnapshot: [{ key: 2, idx: 0 }],
    foundPair: null,
    caption: 'i = 0 (value 2): Need complement 9 - 2 = 7. Not in map yet → store { 2 → index 0 }.',
  },
  {
    index: 1,
    value: 11,
    complement: -2,
    mapSnapshot: [
      { key: 2, idx: 0 },
      { key: 11, idx: 1 },
    ],
    foundPair: null,
    caption: 'i = 1 (value 11): Need complement 9 - 11 = -2. Not in map → store { 11 → index 1 }.',
  },
  {
    index: 2,
    value: 7,
    complement: 2,
    mapSnapshot: [
      { key: 2, idx: 0 },
      { key: 11, idx: 1 },
    ],
    foundPair: [0, 2],
    caption: 'i = 2 (value 7): Need complement 9 - 7 = 2. Found 2 in O(1) at index 0! Return [0, 2].',
  },
];

interface WindowStep {
  left: number;
  right: number;
  best: number;
  duplicateAt: number | null;
  caption: string;
}

const WINDOW_STR = ['a', 'b', 'c', 'a', 'b', 'd'];
const WINDOW_STEPS: WindowStep[] = [
  {
    left: 0,
    right: 0,
    best: 1,
    duplicateAt: null,
    caption: 'Start window [0..0] = "a". All characters unique → best length = 1.',
  },
  {
    left: 0,
    right: 1,
    best: 2,
    duplicateAt: null,
    caption: 'Expand right to 1: window [0..1] = "ab". Unique → best length = 2.',
  },
  {
    left: 0,
    right: 2,
    best: 3,
    duplicateAt: null,
    caption: 'Expand right to 2: window [0..2] = "abc". Unique → best length = 3.',
  },
  {
    left: 1,
    right: 3,
    best: 3,
    duplicateAt: 3,
    caption: 'Duplicate "a" seen at index 3! Jump left pointer to lastSeen("a") + 1 = 1 → window "bca".',
  },
  {
    left: 2,
    right: 4,
    best: 3,
    duplicateAt: 4,
    caption: 'Duplicate "b" at index 4 → jump left to 2 → window [2..4] = "cab" (length 3).',
  },
  {
    left: 2,
    right: 5,
    best: 4,
    duplicateAt: null,
    caption: 'Expand right to 5 ("d"): window [2..5] = "cabd". All unique → new best length = 4!',
  },
];

export function AlgorithmStepVisualizer({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<'twosum' | 'window'>('twosum');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const maxStep = mode === 'twosum' ? TWO_SUM_STEPS.length - 1 : WINDOW_STEPS.length - 1;

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [mode]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= maxStep) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(id);
  }, [playing, maxStep]);

  const tsStep = TWO_SUM_STEPS[Math.min(stepIdx, TWO_SUM_STEPS.length - 1)];
  const winStep = WINDOW_STEPS[Math.min(stepIdx, WINDOW_STEPS.length - 1)];

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          value={mode}
          onChange={setMode}
          options={[
            { value: 'twosum', label: 'Hash Map Lookup · O(n)' },
            { value: 'window', label: 'Sliding Window · O(n)' },
          ]}
        />
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (stepIdx >= maxStep) setStepIdx(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Pause' : 'Animate'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => (s >= maxStep ? 0 : s + 1));
            }}
          >
            <SkipForward className="w-3.5 h-3.5" />
            Step
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {mode === 'twosum' ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-7 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-4 font-mono">
              <span>nums = [2, 11, 7, 15]</span>
              <span className="text-[#2563EB] font-semibold">target = {TWO_SUM_TARGET}</span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {TWO_SUM_ARRAY.map((val, idx) => {
                const isActive = tsStep.index === idx;
                const isFound = tsStep.foundPair?.includes(idx);
                return (
                  <motion.div
                    key={idx}
                    layout
                    animate={{
                      y: isActive || isFound ? -4 : 0,
                      scale: isFound ? 1.04 : 1,
                    }}
                    transition={{ duration: 0.2 }}
                    className={`p-3 rounded-lg border text-center font-mono ${
                      isFound
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : isActive
                          ? 'bg-blue-50 border-[#2563EB] text-[#0F172A]'
                          : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400">idx {idx}</div>
                    <div className="text-lg font-bold mt-0.5 tabular-nums">{val}</div>
                    <div className="h-4 mt-1 text-[10px] font-semibold">
                      {isFound ? (
                        <span className="text-emerald-700">MATCH</span>
                      ) : isActive ? (
                        <span className="text-[#2563EB]">i ↑</span>
                      ) : null}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-5 p-4 rounded-xl bg-white border border-slate-200/80 min-h-[148px]">
            <div className="text-xs font-semibold text-[#0F172A] mb-2">
              Hash Map State (`value → index`)
            </div>
            {tsStep.mapSnapshot.length === 0 ? (
              <div className="text-xs font-mono text-slate-400 py-5 text-center">{'{ empty }'}</div>
            ) : (
              <div className="space-y-1.5 font-mono text-xs">
                <AnimatePresence>
                  {tsStep.mapSnapshot.map((entry) => {
                    const hit = tsStep.foundPair && entry.idx === tsStep.foundPair[0];
                    return (
                      <motion.div
                        key={entry.key}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`px-3 py-1.5 rounded-md border flex items-center justify-between ${
                          hit
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold'
                            : 'bg-[#F8FAFC] border-slate-200 text-slate-700'
                        }`}
                      >
                        <span>key: {entry.key}</span>
                        <span>index: {entry.idx}</span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500">
            <span>s = &quot;abcabd&quot;</span>
            <span className="text-[#6D28D9] font-semibold tabular-nums">
              Best Window Length = {winStep.best}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-2.5">
            {WINDOW_STR.map((ch, idx) => {
              const inWindow = idx >= winStep.left && idx <= winStep.right;
              const isDup = winStep.duplicateAt === idx;
              return (
                <motion.div
                  key={idx}
                  animate={{ y: inWindow ? -3 : 0 }}
                  transition={{ duration: 0.2 }}
                  className={`p-3 rounded-lg border text-center font-mono ${
                    isDup
                      ? 'bg-amber-50 border-amber-500 text-amber-950'
                      : inWindow
                        ? 'bg-blue-50 border-[#2563EB] text-[#0F172A]'
                        : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] text-slate-400">{idx}</div>
                  <div className="text-base font-bold mt-0.5">{ch}</div>
                  <div className="h-4 mt-1 text-[10px] font-semibold">
                    {idx === winStep.left && idx === winStep.right ? (
                      <span className="text-[#2563EB]">L,R</span>
                    ) : idx === winStep.left ? (
                      <span className="text-[#6D28D9]">L ↑</span>
                    ) : idx === winStep.right ? (
                      <span className="text-[#2563EB]">R ↑</span>
                    ) : null}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <motion.div
        key={`${mode}-${stepIdx}`}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="p-3.5 rounded-lg bg-[#0F172A] text-slate-100 text-xs flex items-center justify-between gap-4"
      >
        <span className="leading-relaxed">
          {mode === 'twosum' ? tsStep.caption : winStep.caption}
        </span>
        <span className="font-mono text-slate-400 shrink-0 tabular-nums">
          Step {stepIdx + 1}/{maxStep + 1}
        </span>
      </motion.div>
    </div>
  );
}

/* ==================== 2. SYSTEM DESIGN TRAFFIC FLOW VISUALIZER ==================== */

export function SystemFlowVisualizer() {
  const [scenario, setScenario] = useState<'cache_hit' | 'cache_miss' | 'surge_queue'>('cache_hit');

  const meta = {
    cache_hit: {
      latency: '14 ms p99',
      dbLoad: '2% DB CPU',
      explanation:
        'Cache-Aside Hit: Load Balancer routes to stateless App Servers, which return hot data directly from Redis without hitting PostgreSQL.',
      activeNodes: ['client', 'lb', 'app', 'cache'],
      packetPaths: [
        { x1: 90, y1: 75, x2: 235, y2: 75, color: '#2563EB' },
        { x1: 315, y1: 75, x2: 455, y2: 75, color: '#2563EB' },
        { x1: 535, y1: 65, x2: 675, y2: 36, color: '#16A34A' },
      ],
    },
    cache_miss: {
      latency: '68 ms p99',
      dbLoad: '34% DB CPU',
      explanation:
        'Cache Miss: Redis returns null, App Server queries Primary DB, then populates Redis with a TTL so the next 10,000 reads stay fast.',
      activeNodes: ['client', 'lb', 'app', 'cache', 'db'],
      packetPaths: [
        { x1: 90, y1: 75, x2: 235, y2: 75, color: '#2563EB' },
        { x1: 315, y1: 75, x2: 455, y2: 75, color: '#2563EB' },
        { x1: 535, y1: 65, x2: 675, y2: 36, color: '#D97706' },
        { x1: 535, y1: 85, x2: 675, y2: 112, color: '#2563EB' },
      ],
    },
    surge_queue: {
      latency: '22 ms ack',
      dbLoad: 'Protected via Queue',
      explanation:
        '100× Write Surge: Instead of overwhelming the database, App Servers enqueue write events into Kafka/SQS so workers drain at steady throughput.',
      activeNodes: ['client', 'lb', 'app', 'queue', 'db'],
      packetPaths: [
        { x1: 90, y1: 75, x2: 235, y2: 75, color: '#6D28D9' },
        { x1: 315, y1: 75, x2: 455, y2: 75, color: '#6D28D9' },
        { x1: 535, y1: 90, x2: 675, y2: 174, color: '#6D28D9' },
        { x1: 725, y1: 152, x2: 725, y2: 132, color: '#16A34A' },
      ],
    },
  }[scenario];

  const isActive = (id: string) => meta.activeNodes.includes(id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          value={scenario}
          onChange={setScenario}
          options={[
            { value: 'cache_hit', label: 'Redis Cache Hit (1×)' },
            { value: 'cache_miss', label: 'Cache Miss + Backfill' },
            { value: 'surge_queue', label: '100× Write Surge + Queue' },
          ]}
        />
        <div className="text-xs font-mono tabular-nums text-slate-600 flex items-center gap-3">
          <span>{meta.latency}</span>
          <span>·</span>
          <span className="text-[#2563EB] font-semibold">{meta.dbLoad}</span>
        </div>
      </div>

      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 overflow-x-auto">
        <svg viewBox="0 0 820 210" className="w-full min-w-[640px] h-52">
          {/* Static edges */}
          <line x1="90" y1="75" x2="235" y2="75" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="315" y1="75" x2="455" y2="75" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="535" y1="65" x2="675" y2="36" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="535" y1="80" x2="675" y2="112" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="535" y1="90" x2="675" y2="174" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="725" y1="152" x2="725" y2="132" stroke="#CBD5E1" strokeWidth="2" />

          {/* Animated request pulses */}
          {meta.packetPaths.map((p, idx) => (
            <React.Fragment key={`${scenario}-${idx}`}>
              <line x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={p.color} strokeWidth="2.5" strokeOpacity="0.4" />
              <motion.circle
                r="5"
                fill={p.color}
                initial={{ cx: p.x1, cy: p.y1, opacity: 0.95 }}
                animate={{ cx: [p.x1, p.x2], cy: [p.y1, p.y2] }}
                transition={{
                  duration: scenario === 'surge_queue' ? 0.9 : 1.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: idx * 0.25,
                }}
              />
            </React.Fragment>
          ))}

          {/* Nodes */}
          {[
            { id: 'client', x: 14, y: 50, w: 92, h: 50, title: 'Client', sub: 'Browser / App' },
            { id: 'lb', x: 225, y: 50, w: 106, h: 50, title: 'Load Balancer', sub: 'L7 Routing' },
            { id: 'app', x: 445, y: 50, w: 106, h: 50, title: 'App Cluster', sub: 'Stateless API' },
            { id: 'cache', x: 672, y: 12, w: 130, h: 48, title: 'Redis Cache', sub: 'Sub-ms Read' },
            { id: 'db', x: 672, y: 84, w: 130, h: 48, title: 'PostgreSQL', sub: 'Primary Store' },
            { id: 'queue', x: 672, y: 152, w: 130, h: 48, title: 'Kafka Queue', sub: 'Async Buffer' },
          ].map((n) => {
            const active = isActive(n.id);
            return (
              <g key={n.id}>
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx="10"
                  fill={active ? '#FFFFFF' : '#F1F5F9'}
                  stroke={active ? '#2563EB' : '#CBD5E1'}
                  strokeWidth={active ? '1.8' : '1.2'}
                />
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 22}
                  textAnchor="middle"
                  className="fill-[#0F172A] text-[11px] font-semibold"
                >
                  {n.title}
                </text>
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 37}
                  textAnchor="middle"
                  className="fill-slate-500 text-[9.5px] font-mono"
                >
                  {n.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <motion.div
        key={scenario}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="p-3.5 rounded-lg bg-[#0F172A] text-slate-100 text-xs leading-relaxed"
      >
        {meta.explanation}
      </motion.div>
    </div>
  );
}

/* ==================== 3. SECURITY ATTACK VS DEFENSE VISUALIZER ==================== */

export function SecurityFlowVisualizer() {
  const [mode, setMode] = useState<'vulnerable' | 'parameterized'>('vulnerable');
  const payload = `admin' OR '1'='1`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          value={mode}
          onChange={setMode}
          options={[
            { value: 'vulnerable', label: 'Vulnerable Concatenation' },
            { value: 'parameterized', label: 'Parameterized Binding ($1)' },
          ]}
        />
        <span className="text-xs font-mono text-slate-500">
          Attacker Input: <strong className="text-red-700">{payload}</strong>
        </span>
      </div>

      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={`p-5 rounded-xl border space-y-4 ${
          mode === 'vulnerable'
            ? 'bg-red-50/50 border-red-200'
            : 'bg-emerald-50/50 border-emerald-200'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold">
          {mode === 'vulnerable' ? (
            <>
              <ShieldAlert className="w-4 h-4 text-red-700" />
              <span className="text-red-800">SQL Engine Parses Attacker Input as Executable Logic</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span className="text-emerald-800">SQL Structure Compiled First · Input Strictly Bound as Literal Data</span>
            </>
          )}
        </div>

        {mode === 'vulnerable' ? (
          <div className="p-3.5 rounded-lg bg-[#0F172A] text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
            <span>SELECT id, role FROM users WHERE email = &apos;</span>
            <span className="bg-red-500/30 text-red-200 px-1 rounded">admin&apos; OR &apos;1&apos;=&apos;1</span>
            <span>&apos;</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 font-mono text-xs">
            <div className="md:col-span-8 p-3.5 rounded-lg bg-[#0F172A] text-emerald-200">
              SELECT id, role FROM users WHERE email = <span className="text-blue-300 font-bold">$1</span>
            </div>
            <div className="md:col-span-4 p-3.5 rounded-lg bg-white border border-emerald-300 text-slate-700">
              <div className="text-[10px] text-slate-400">Bound Value $1 (String Only)</div>
              <div className="font-semibold text-[#0F172A] mt-0.5 truncate">&quot;{payload}&quot;</div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/70">
          {mode === 'vulnerable' ? (
            <span className="text-red-800">
              Outcome: <strong>Authentication Bypassed</strong> — condition <code>&apos;1&apos;=&apos;1&apos;</code> evaluates TRUE for every row.
            </span>
          ) : (
            <span className="text-emerald-800 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Outcome: <strong>Attack Neutralized</strong> — DB searches for a literal email containing quotes (0 rows returned).
              </span>
            </span>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* ==================== 4. LANDING PAGE CONCEPT EXPLAINER SHOWCASE ==================== */

export function ConceptExplainerShowcase() {
  const [tab, setTab] = useState<'dsa' | 'systems' | 'security'>('dsa');

  return (
    <Surface className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <p className="text-xs font-medium text-[#2563EB]">Interactive Visual Learning</p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
            See how core engineering concepts actually execute
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Step through algorithms, trace live distributed request packets, and compare vulnerable
            vs hardened SQL execution right inside the browser.
          </p>
        </div>

        <SegmentedTabs
          value={tab}
          onChange={setTab}
          options={[
            { value: 'dsa', label: 'Algorithm Trace' },
            { value: 'systems', label: 'Traffic Architecture' },
            { value: 'security', label: 'Security Defense' },
          ]}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {tab === 'dsa' && <AlgorithmStepVisualizer />}
          {tab === 'systems' && <SystemFlowVisualizer />}
          {tab === 'security' && <SecurityFlowVisualizer />}
        </motion.div>
      </AnimatePresence>

      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#2563EB]" />
            Interactive step controls
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#6D28D9]" />
            Built directly into each arena
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <Globe className="w-3.5 h-3.5" />
          <Server className="w-3.5 h-3.5" />
          <Database className="w-3.5 h-3.5" />
        </div>
      </div>
    </Surface>
  );
}
