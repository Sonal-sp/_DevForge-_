import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button, SegmentedTabs, Surface } from './ui/primitives';

export interface TutorContext {
  arena?: string;
  problemTitle?: string;
  problemStatement?: string;
  userCodeOrNotes?: string;
}

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

const STARTER_PROMPTS = [
  'Explain the intuition behind solving this step by step',
  'Walk me through a small dry-run example',
  'What edge cases and Big-O bottlenecks should I watch for?',
];

function TutorChatBody({
  context,
  compact = false,
}: {
  context?: TutorContext;
  compact?: boolean;
}) {
  const [mode, setMode] = useState<'socratic' | 'walkthrough' | 'complexity'>('socratic');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content:
        context?.problemTitle
          ? `I'm your DevForge Problem-Solving Tutor for "${context.problemTitle}". Ask me for intuition, a dry run, complexity analysis, or edge cases—I'll guide you step by step.`
          : "I'm your DevForge Problem-Solving Tutor. Ask me about any algorithm, system design trade-off, debugging issue, or CS concept and I'll walk through it clearly.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMsg[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat/problem-solving', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          mode,
          context,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Tutor unavailable');
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to reach AI Tutor.';
      toast.error(errMsg);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `I hit a connection error (${errMsg}). Please retry in a moment.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        role: 'assistant',
        content: context?.problemTitle
          ? `Fresh session started for "${context.problemTitle}". What part would you like to unpack first?`
          : 'Fresh tutoring session started. What engineering problem are we dissecting today?',
      },
    ]);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC]">
        <SegmentedTabs
          value={mode}
          onChange={setMode}
          options={[
            { value: 'socratic', label: 'Socratic' },
            { value: 'walkthrough', label: 'Walkthrough' },
            { value: 'complexity', label: 'Big-O' },
          ]}
        />
        <button
          type="button"
          onClick={handleReset}
          title="Reset conversation"
          className="text-xs text-slate-500 hover:text-[#0F172A] inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div
        className={`flex-1 overflow-y-auto p-4 space-y-3 ${
          compact ? 'max-h-[360px]' : 'max-h-[440px]'
        }`}
      >
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#F8FAFC] border border-slate-200/90 text-[#0F172A]'
              }`}
            >
              {msg.content}
            </div>
          </motion.div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#F8FAFC] border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-xs text-slate-500">
              Analyzing your question...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Starter Prompts */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#2563EB] hover:text-[#2563EB] text-slate-600 text-left transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 border-t border-slate-200/80 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for a hint, dry run, or complexity check..."
          className="flex-1 h-9 px-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
        />
        <Button type="submit" variant="accent" size="sm" disabled={loading || !input.trim()}>
          <Send className="w-3.5 h-3.5" />
          Ask
        </Button>
      </form>
    </div>
  );
}

export function InlineProblemSolvingTutor({ context }: { context?: TutorContext }) {
  return (
    <Surface className="overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-200/80 text-[#2563EB] flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">Problem-Solving AI Tutor</h3>
            <p className="text-[11px] text-slate-500">
              Context-aware Socratic guidance, dry-run tracing, and complexity checks
            </p>
          </div>
        </div>
      </div>
      <TutorChatBody context={context} compact />
    </Surface>
  );
}

export function FloatingProblemSolvingTutor({ context }: { context?: TutorContext }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="mb-3 w-[360px] max-w-[calc(100vw-2.5rem)] bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden"
          >
            <div className="px-4 py-3 bg-[#0F172A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <Bot className="w-4 h-4 text-blue-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">Problem-Solving AI Tutor</div>
                  <div className="text-[10px] text-slate-300 truncate">
                    {context?.arena ? `Context: ${context.arena}` : 'Algorithms · Systems · Debugging'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close tutor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <TutorChatBody context={context} compact />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end">
        <Button
          variant={open ? 'primary' : 'accent'}
          size="md"
          onClick={() => setOpen((o) => !o)}
          className="shadow-md"
        >
          <MessageCircle className="w-4 h-4" />
          {open ? 'Hide Tutor' : 'Problem-Solving Tutor'}
        </Button>
      </div>
    </div>
  );
}
