import { GoogleGenAI, Type } from '@google/genai';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const MODEL_NAME = 'gemini-4-hydrogen';

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }
    }
  }
  throw lastError;
}

export async function generateInterviewOpening(
  category: string,
  userLevel: string,
  difficulty = 'Mid-Level',
): Promise<string> {
  const ai = getGeminiClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Start a realistic technical interview in the category "${category}" calibrated for "${difficulty}" difficulty (candidate background: "${userLevel}").
Ask ONE concrete, high-signal opening engineering question with clear constraints. Do not ask multiple questions at once. Keep it direct, structured, and under 100 words.`,
      config: {
        systemInstruction:
          'You are a Principal Software Engineer conducting a realistic, supportive yet rigorous technical interview on DevForge. Ask one focused question at a time, challenge weak assumptions constructively, and test real engineering judgment.',
      },
    }),
  );
  return (response.text ?? '').trim();
}

export async function generateInterviewFollowUp(params: {
  category: string;
  difficulty?: string;
  history: Array<{ role: 'interviewer' | 'candidate'; content: string }>;
  candidateAnswer: string;
  scratchpad?: string;
}): Promise<{ reply: string; shouldConclude: boolean; turnNumber: number }> {
  const ai = getGeminiClient();
  const turnNumber = params.history.filter((m) => m.role === 'candidate').length + 1;

  const transcript = params.history
    .map((m) => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
    .join('\n\n');

  const scratchpadBlock = params.scratchpad?.trim()
    ? `\n\nCandidate's Code / Architecture Scratchpad:\n\`\`\`\n${params.scratchpad.trim().slice(0, 4000)}\n\`\`\``
    : '';

  const prompt = `Category: ${params.category}
Difficulty: ${params.difficulty || 'Mid-Level'}
Candidate turn: ${turnNumber} of 4.

Transcript so far:
${transcript}

Candidate's latest answer:
${params.candidateAnswer}${scratchpadBlock}

Respond as the technical interviewer:
1. Give 1-2 crisp sentences of real-time technical reaction—validate concrete insights or politely probe a weak/missing assumption (e.g. complexity, concurrency, bottleneck, security gap).
2. ${
    turnNumber >= 4
      ? 'Conclude the interview cleanly in 1 sentence and instruct the candidate to click "Finish & Evaluate" to receive their complete Hiring Committee Scorecard.'
      : 'Ask ONE sharp follow-up question digging deeper (for example: "What happens when traffic increases 100x?", "How would you secure that endpoint?", "Can you reduce the space complexity?", or "What trade-offs does that database introduce?").'
  }
Keep your response concise and natural (under 125 words).`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a Principal Software Engineer conducting a live technical interview on DevForge. Ask only ONE follow-up question per turn. Never give away the full solution during the interview.',
      },
    }),
  );

  return {
    reply: (response.text ?? '').trim(),
    shouldConclude: turnNumber >= 4,
    turnNumber,
  };
}

export async function generateInterviewHint(params: {
  category: string;
  history: Array<{ role: 'interviewer' | 'candidate'; content: string }>;
}): Promise<string> {
  const ai = getGeminiClient();
  const lastInterviewerMsg =
    [...params.history].reverse().find((m) => m.role === 'interviewer')?.content ?? '';

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `The candidate is in a "${params.category}" mock interview and asked for a gentle nudge on this question:
"${lastInterviewerMsg}"

Provide ONE short, Socratic hint (2 sentences max) that points them toward the right engineering dimension (e.g., data structure invariant, bottleneck, or failure mode) without giving away the answer.`,
      config: {
        systemInstruction:
          'You are a supportive technical interview coach. Give a subtle nudge only—never spoil the full solution.',
      },
    }),
  );
  return (response.text ?? '').trim();
}

export interface InterviewEvaluation {
  overallScore: number;
  technicalAccuracy: number;
  systemReasoning: number;
  edgeCaseHandling: number;
  communicationClarity: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendedModules: string[];
}

export async function evaluateInterviewTranscript(
  category: string,
  history: Array<{ role: 'interviewer' | 'candidate'; content: string }>,
): Promise<InterviewEvaluation> {
  const ai = getGeminiClient();
  const transcript = history
    .map((m) => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
    .join('\n\n');

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Evaluate this ${category} technical interview transcript rigorously. Do not inflate scores for short, generic, or vague answers.

Transcript:
${transcript}`,
      config: {
        systemInstruction:
          'You are a Principal Engineering Hiring Committee evaluator. Score strictly from 0 to 100 based on concrete technical depth, trade-off analysis, edge-case coverage, and clarity.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            technicalAccuracy: { type: Type.INTEGER },
            systemReasoning: { type: Type.INTEGER },
            edgeCaseHandling: { type: Type.INTEGER },
            communicationClarity: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedModules: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'overallScore',
            'technicalAccuracy',
            'systemReasoning',
            'edgeCaseHandling',
            'communicationClarity',
            'summary',
            'strengths',
            'weaknesses',
            'recommendedModules',
          ],
        },
      },
    }),
  );

  return JSON.parse((response.text ?? '{}').trim()) as InterviewEvaluation;
}

export interface TutorChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function generateProblemSolvingTutorReply(params: {
  messages: TutorChatMessage[];
  mode: 'socratic' | 'walkthrough' | 'complexity';
  context?: {
    arena?: string;
    problemTitle?: string;
    problemStatement?: string;
    userCodeOrNotes?: string;
  };
}): Promise<string> {
  const ai = getGeminiClient();

  const contextLines: string[] = [];
  if (params.context?.arena) contextLines.push(`Active Arena: ${params.context.arena}`);
  if (params.context?.problemTitle) contextLines.push(`Current Problem: ${params.context.problemTitle}`);
  if (params.context?.problemStatement) {
    contextLines.push(`Problem Summary: ${params.context.problemStatement.slice(0, 1000)}`);
  }
  if (params.context?.userCodeOrNotes) {
    contextLines.push(`Student's Current Work:\n${params.context.userCodeOrNotes.slice(0, 2000)}`);
  }

  const modeGuidance =
    params.mode === 'socratic'
      ? 'Use Socratic coaching: break the problem into smaller intuitive steps, give a tiny concrete example dry-run if helpful, and end with one guiding question so the student discovers the insight themselves.'
      : params.mode === 'complexity'
        ? 'Focus sharply on Big-O time & space complexity, bottlenecks, data structure trade-offs, and hidden edge cases.'
        : 'Give a crystal-clear step-by-step visual/intuition walkthrough with a small worked example so the student fully understands WHY the approach works.';

  const conversation = params.messages
    .slice(-10)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`)
    .join('\n\n');

  const prompt = `${contextLines.length ? `Context:\n${contextLines.join('\n')}\n\n` : ''}Conversation:\n${conversation}\n\nRespond to the student's latest message clearly and concisely (under 220 words unless a short trace table helps). Use clean plain text with short bullet points or tiny inline code examples where helpful.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: `You are the DevForge Problem-Solving AI Tutor—a calm, crystal-clear senior software engineer mentoring computer science students in DSA, System Design, Cybersecurity, Debugging, and CS Fundamentals. ${modeGuidance}`,
      },
    }),
  );

  return (response.text ?? '').trim();
}

export interface ArchitectureEvaluation {
  overallScore: number;
  scalabilityScore: number;
  reliabilityScore: number;
  securityScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  tradeoffFeedback: string;
}

export async function evaluateSystemArchitecture(params: {
  challengeTitle: string;
  requirements: string[];
  nodes: Array<{ label: string; kind: string }>;
  edges: Array<{ from: string; to: string }>;
  notes: string;
}): Promise<ArchitectureEvaluation> {
  const ai = getGeminiClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Evaluate this System Design architecture diagram for "${params.challengeTitle}".

Requirements:
${params.requirements.map((r) => `- ${r}`).join('\n')}

Placed Components (${params.nodes.length}):
${params.nodes.map((n) => `- ${n.label} (${n.kind})`).join('\n')}

Connections (${params.edges.length}):
${params.edges.map((e) => `- ${e.from} -> ${e.to}`).join('\n')}

Engineer's Architecture Notes:
${params.notes || '(No written notes provided)'}

Score rigorously from 0 to 100. Penalize missing critical tiers (e.g., no database, no cache, no load balancing/gateway, disconnected components, or missing notes explaining trade-offs).`,
      config: {
        systemInstruction:
          'You are a Principal Distributed Systems Architect reviewing a candidate architecture diagram. Be concrete, constructive, and technically accurate.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            scalabilityScore: { type: Type.INTEGER },
            reliabilityScore: { type: Type.INTEGER },
            securityScore: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            tradeoffFeedback: { type: Type.STRING },
          },
          required: [
            'overallScore',
            'scalabilityScore',
            'reliabilityScore',
            'securityScore',
            'summary',
            'strengths',
            'gaps',
            'tradeoffFeedback',
          ],
        },
      },
    }),
  );

  return JSON.parse((response.text ?? '{}').trim()) as ArchitectureEvaluation;
}

export interface ReasoningEvaluation {
  score: number;
  passed: boolean;
  correctness: number;
  decomposition: number;
  efficiency: number;
  edgeCases: number;
  feedback: string;
  missingPoints: string[];
}

export async function evaluateEngineeringReasoning(params: {
  title: string;
  prompt: string;
  rubricPoints: string[];
  studentResponse: string;
}): Promise<ReasoningEvaluation> {
  const ai = getGeminiClient();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Evaluate this engineering solution for "${params.title}".

Problem Prompt:
${params.prompt}

Expected Technical Rubric Points:
${params.rubricPoints.map((r) => `- ${r}`).join('\n')}

Candidate's Explanation:
${params.studentResponse}

Set passed = true only if score >= 65 and the candidate demonstrates genuine technical understanding.`,
      config: {
        systemInstruction:
          'You are a Staff Software Engineer evaluating an engineering reasoning response. Be fair, concise, and technically precise.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            passed: { type: Type.BOOLEAN },
            correctness: { type: Type.INTEGER },
            decomposition: { type: Type.INTEGER },
            efficiency: { type: Type.INTEGER },
            edgeCases: { type: Type.INTEGER },
            feedback: { type: Type.STRING },
            missingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'score',
            'passed',
            'correctness',
            'decomposition',
            'efficiency',
            'edgeCases',
            'feedback',
            'missingPoints',
          ],
        },
      },
    }),
  );

  return JSON.parse((response.text ?? '{}').trim()) as ReasoningEvaluation;
}
