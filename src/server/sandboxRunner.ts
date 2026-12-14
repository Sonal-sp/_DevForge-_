import vm from 'node:vm';
import type { DsaProblem } from '../data/dsaProblems.ts';

export interface TestCaseResult {
  index: number;
  passed: boolean;
  displayInput: string;
  displayExpected: string;
  actual: string;
  runtimeMs: number;
  error?: string;
}

export interface SandboxExecutionResult {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  totalRuntimeMs: number;
  results: TestCaseResult[];
  compileError?: string;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a as Record<string, unknown>);
    const kb = Object.keys(b as Record<string, unknown>);
    if (ka.length !== kb.length) return false;
    for (const k of ka) {
      if (!deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])) {
        return false;
      }
    }
    return true;
  }
  return false;
}

function cloneSafe<T>(val: T): T {
  return JSON.parse(JSON.stringify(val));
}

export function runDsaCodeInSandbox(code: string, problem: DsaProblem): SandboxExecutionResult {
  if (!code || code.trim().length < 8) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: problem.testCases.length,
      totalRuntimeMs: 0,
      results: [],
      compileError: 'Please write an implementation before running tests.',
    };
  }

  if (code.length > 20000) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: problem.testCases.length,
      totalRuntimeMs: 0,
      results: [],
      compileError: 'Submission exceeds maximum size limit (20 KB).',
    };
  }

  // Block dangerous escape patterns before entering VM context
  const forbiddenPatterns = [
    /\bprocess\b/,
    /\brequire\b/,
    /\bimport\b/,
    /\bglobalThis\b/,
    /\bglobal\b/,
    /\bFunction\b/,
    /\beval\b/,
    /\bchild_process\b/,
    /\bfs\b/,
  ];
  for (const pat of forbiddenPatterns) {
    if (pat.test(code)) {
      return {
        allPassed: false,
        passedCount: 0,
        totalCount: problem.testCases.length,
        totalRuntimeMs: 0,
        results: [],
        compileError: 'Restricted runtime keyword detected. Write pure algorithmic JavaScript.',
      };
    }
  }

  const results: TestCaseResult[] = [];
  let totalRuntimeMs = 0;

  for (let i = 0; i < problem.testCases.length; i++) {
    const tc = problem.testCases[i];
    const start = performance.now();
    try {
      const sandbox = Object.create(null) as Record<string, unknown>;
      sandbox.__args = cloneSafe(tc.input);
      sandbox.__result = undefined;

      const context = vm.createContext(sandbox, {
        codeGeneration: { strings: false, wasm: false },
      });

      const wrappedSource = `
        "use strict";
        ${code}
        if (typeof ${problem.functionName} !== 'function') {
          throw new Error('Expected function "${problem.functionName}" to be defined.');
        }
        __result = ${problem.functionName}(...__args);
      `;

      const script = new vm.Script(wrappedSource, { filename: 'submission.js' });
      script.runInContext(context, { timeout: 900 });

      const runtimeMs = Math.max(0.1, Number((performance.now() - start).toFixed(2)));
      totalRuntimeMs += runtimeMs;

      const actualVal = sandbox.__result;
      const passed = deepEqual(actualVal, tc.expected);

      results.push({
        index: i + 1,
        passed,
        displayInput: tc.displayInput,
        displayExpected: tc.displayExpected,
        actual: actualVal === undefined ? 'undefined' : JSON.stringify(actualVal),
        runtimeMs,
      });
    } catch (err: unknown) {
      const runtimeMs = Math.max(0.1, Number((performance.now() - start).toFixed(2)));
      totalRuntimeMs += runtimeMs;
      const msg = err instanceof Error ? err.message : 'Execution error';
      results.push({
        index: i + 1,
        passed: false,
        displayInput: tc.displayInput,
        displayExpected: tc.displayExpected,
        actual: 'Runtime Error',
        runtimeMs,
        error: msg.includes('Script execution timed out')
          ? 'Time Limit Exceeded (900ms limit)'
          : msg,
      });
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    allPassed: passedCount === problem.testCases.length && problem.testCases.length > 0,
    passedCount,
    totalCount: problem.testCases.length,
    totalRuntimeMs: Number(totalRuntimeMs.toFixed(2)),
    results,
  };
}
