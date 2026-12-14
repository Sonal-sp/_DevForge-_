import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { and, desc, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  architectureDiagrams,
  bookmarks,
  interviewSessions,
  skillProgress,
  submissions,
  users,
} from './src/db/schema.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  getLeaderboardPayload,
  getOrCreateUser,
  getPublicProfileByUsername,
  getUserDashboardPayload,
  recordActivityAndAwardXp,
} from './src/server/gamificationService.ts';
import { runDsaCodeInSandbox } from './src/server/sandboxRunner.ts';
import {
  evaluateEngineeringReasoning,
  evaluateInterviewTranscript,
  evaluateSystemArchitecture,
  generateInterviewFollowUp,
  generateInterviewHint,
  generateInterviewOpening,
  generateProblemSolvingTutorReply,
} from './src/server/geminiService.ts';
import { DSA_PROBLEMS } from './src/data/dsaProblems.ts';
import {
  BOSS_BATTLES,
  CS_FUNDAMENTALS_CHALLENGES,
  DEBUGGING_CHALLENGES,
  PROBLEM_SOLVING_CHALLENGES,
  SECURITY_CHALLENGES,
  SYSTEM_DESIGN_CHALLENGES,
} from './src/data/arenasData.ts';
import { SKILL_TREE_NODES, XP_REWARDS } from './src/data/gamification.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Public health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'DevForge API' });
  });

  // Public leaderboard (no private email/uid leaked)
  app.get('/api/public/leaderboard', async (req, res) => {
    try {
      const rawScope = String(req.query.scope || 'weekly');
      const scope =
        rawScope === 'monthly' || rawScope === 'global' || rawScope === 'friends'
          ? rawScope
          : 'weekly';
      const rankings = await getLeaderboardPayload(scope);
      res.json({ scope, rankings });
    } catch (error) {
      console.error('Public leaderboard error:', error);
      res.status(500).json({ error: 'Unable to load leaderboard.' });
    }
  });

  // Public shareable developer profile (no PII)
  app.get('/api/public/profile/:username', async (req, res) => {
    try {
      const profile = await getPublicProfileByUsername(req.params.username);
      if (!profile) {
        res.status(404).json({ error: 'Developer profile not found or set to private.' });
        return;
      }
      res.json({ profile });
    } catch (error) {
      console.error('Public profile error:', error);
      res.status(500).json({ error: 'Unable to load profile.' });
    }
  });

  // --- AUTHENTICATED ROUTES ---

  // Full dashboard + profile sync
  app.get('/api/me/dashboard', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
        req.user!.picture,
      );
      const payload = await getUserDashboardPayload(user.id);
      res.json(payload);
    } catch (error) {
      console.error('Dashboard error:', error);
      res.status(500).json({ error: 'Failed to load dashboard.' });
    }
  });

  // Authenticated leaderboard with current user highlighted
  app.get('/api/leaderboard', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const rawScope = String(req.query.scope || 'weekly');
      const scope =
        rawScope === 'monthly' || rawScope === 'global' || rawScope === 'friends'
          ? rawScope
          : 'weekly';
      const rankings = await getLeaderboardPayload(scope, user.id);
      res.json({ scope, rankings });
    } catch (error) {
      console.error('Leaderboard error:', error);
      res.status(500).json({ error: 'Unable to load leaderboard.' });
    }
  });

  // Update profile & onboarding answers
  app.patch('/api/me/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const {
        displayName,
        username,
        bio,
        codingExperience,
        preferredLanguage,
        engineeringLevel,
        learningGoals,
        focusAreas,
        onboardingCompleted,
        isPublicProfile,
      } = req.body ?? {};

      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof displayName === 'string' && displayName.trim().length >= 2) {
        updates.displayName = displayName.trim().slice(0, 60);
      }
      if (typeof username === 'string' && /^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
        updates.username = username.trim().toLowerCase();
      }
      if (typeof bio === 'string') updates.bio = bio.trim().slice(0, 300);
      if (typeof codingExperience === 'string') updates.codingExperience = codingExperience.slice(0, 40);
      if (typeof preferredLanguage === 'string') updates.preferredLanguage = preferredLanguage.slice(0, 30);
      if (typeof engineeringLevel === 'string') updates.engineeringLevel = engineeringLevel.slice(0, 40);
      if (Array.isArray(learningGoals)) {
        updates.learningGoals = learningGoals.filter((g): g is string => typeof g === 'string').slice(0, 6);
      }
      if (Array.isArray(focusAreas)) {
        updates.focusAreas = focusAreas.filter((a): a is string => typeof a === 'string').slice(0, 6);
      }
      if (typeof onboardingCompleted === 'boolean') updates.onboardingCompleted = onboardingCompleted;
      if (typeof isPublicProfile === 'boolean') updates.isPublicProfile = isPublicProfile;

      await db.update(users).set(updates).where(eq(users.id, user.id));
      const payload = await getUserDashboardPayload(user.id);
      res.json(payload);
    } catch (error) {
      console.error('Profile update error:', error);
      res.status(400).json({ error: 'Could not update profile. Ensure username is unique and valid.' });
    }
  });

  // Toggle bookmark
  app.post('/api/bookmarks/toggle', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { challengeId, module } = req.body ?? {};
      if (typeof challengeId !== 'string' || typeof module !== 'string') {
        res.status(400).json({ error: 'challengeId and module are required.' });
        return;
      }

      const existing = await db
        .select()
        .from(bookmarks)
        .where(and(eq(bookmarks.userId, user.id), eq(bookmarks.challengeId, challengeId)))
        .limit(1);

      if (existing.length > 0) {
        await db.delete(bookmarks).where(eq(bookmarks.id, existing[0].id));
        res.json({ bookmarked: false });
      } else {
        await db.insert(bookmarks).values({ userId: user.id, challengeId, module });
        res.json({ bookmarked: true });
      }
    } catch (error) {
      console.error('Bookmark error:', error);
      res.status(500).json({ error: 'Failed to update bookmark.' });
    }
  });

  // --- DSA ARENA: SANDBOXED RUN & VERIFIED SUBMIT ---

  app.post('/api/dsa/run', async (req, res) => {
    try {
      const { problemId, code } = req.body ?? {};
      const problem = DSA_PROBLEMS.find((p) => p.id === problemId);
      if (!problem) {
        res.status(404).json({ error: 'Problem not found.' });
        return;
      }
      const execution = runDsaCodeInSandbox(String(code ?? ''), problem);
      res.json({ execution });
    } catch (error) {
      console.error('DSA run error:', error);
      res.status(500).json({ error: 'Sandbox execution failed.' });
    }
  });

  app.post('/api/dsa/submit', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { problemId, code, timeTakenSeconds } = req.body ?? {};
      const problem = DSA_PROBLEMS.find((p) => p.id === problemId);
      if (!problem) {
        res.status(404).json({ error: 'Problem not found.' });
        return;
      }

      const execution = runDsaCodeInSandbox(String(code ?? ''), problem);
      const score = execution.totalCount > 0 ? Math.round((execution.passedCount / execution.totalCount) * 100) : 0;

      await db.insert(submissions).values({
        userId: user.id,
        module: 'dsa',
        challengeId: problem.id,
        status: execution.allPassed ? 'passed' : 'failed',
        score,
        codeOrAnswer: String(code ?? ''),
        language: 'JavaScript',
        feedback: {
          passedCount: execution.passedCount,
          totalCount: execution.totalCount,
          totalRuntimeMs: execution.totalRuntimeMs,
        },
        timeTakenSeconds: Number(timeTakenSeconds) || 0,
      });

      let reward = null;
      if (execution.allPassed) {
        const xpAmount =
          problem.difficulty === 'Easy'
            ? XP_REWARDS.dsa_easy
            : problem.difficulty === 'Medium'
              ? XP_REWARDS.dsa_medium
              : XP_REWARDS.dsa_hard;

        reward = await recordActivityAndAwardXp({
          userId: user.id,
          sourceType: `dsa_${problem.difficulty.toLowerCase()}`,
          sourceKey: `dsa:${problem.id}`,
          xpAmount,
          description: `Solved DSA: ${problem.title}`,
          challengeId: problem.id,
        });
      }

      res.json({ execution, reward });
    } catch (error) {
      console.error('DSA submit error:', error);
      res.status(500).json({ error: 'Failed to submit solution.' });
    }
  });

  app.get('/api/dsa/:problemId/submissions', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const rows = await db
        .select()
        .from(submissions)
        .where(
          and(
            eq(submissions.userId, user.id),
            eq(submissions.module, 'dsa'),
            eq(submissions.challengeId, req.params.problemId),
          ),
        )
        .orderBy(desc(submissions.createdAt))
        .limit(10);
      res.json({ submissions: rows });
    } catch (error) {
      console.error('DSA history error:', error);
      res.status(500).json({ error: 'Failed to load submission history.' });
    }
  });

  // --- SYSTEM DESIGN STUDIO ---

  app.post('/api/system-design/save', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { challengeId, title, nodes, edges, notes } = req.body ?? {};
      if (!challengeId || !Array.isArray(nodes) || !Array.isArray(edges)) {
        res.status(400).json({ error: 'Invalid diagram payload.' });
        return;
      }

      const existing = await db
        .select()
        .from(architectureDiagrams)
        .where(and(eq(architectureDiagrams.userId, user.id), eq(architectureDiagrams.challengeId, challengeId)))
        .limit(1);

      let saved;
      if (existing.length > 0) {
        [saved] = await db
          .update(architectureDiagrams)
          .set({
            title: String(title || existing[0].title),
            nodes,
            edges,
            notes: String(notes ?? ''),
            updatedAt: new Date(),
          })
          .where(eq(architectureDiagrams.id, existing[0].id))
          .returning();
      } else {
        [saved] = await db
          .insert(architectureDiagrams)
          .values({
            userId: user.id,
            challengeId: String(challengeId),
            title: String(title || challengeId),
            nodes,
            edges,
            notes: String(notes ?? ''),
          })
          .returning();
      }

      res.json({ diagram: saved });
    } catch (error) {
      console.error('System design save error:', error);
      res.status(500).json({ error: 'Failed to save architecture diagram.' });
    }
  });

  app.post('/api/system-design/evaluate', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { challengeId, nodes, edges, notes } = req.body ?? {};
      const challenge = SYSTEM_DESIGN_CHALLENGES.find((c) => c.id === challengeId);
      if (!challenge) {
        res.status(404).json({ error: 'System design challenge not found.' });
        return;
      }
      if (!Array.isArray(nodes) || nodes.length < 2) {
        res.status(400).json({ error: 'Place and connect at least 2 architecture components before evaluating.' });
        return;
      }

      const nodeSummary = nodes.map((n: { id: string; data?: { label?: string; kind?: string } }) => ({
        id: n.id,
        label: n.data?.label ?? 'Node',
        kind: n.data?.kind ?? 'component',
      }));
      const idToLabel = new Map(nodeSummary.map((n) => [n.id, n.label]));
      const edgeSummary = (Array.isArray(edges) ? edges : []).map((e: { source: string; target: string }) => ({
        from: idToLabel.get(e.source) ?? e.source,
        to: idToLabel.get(e.target) ?? e.target,
      }));

      const evaluation = await evaluateSystemArchitecture({
        challengeTitle: challenge.title,
        requirements: challenge.requirements,
        nodes: nodeSummary.map(({ label, kind }) => ({ label, kind })),
        edges: edgeSummary,
        notes: String(notes ?? ''),
      });

      const score = Math.max(0, Math.min(100, Number(evaluation.overallScore) || 0));
      const passed = score >= 65;

      // Save diagram + evaluation
      const existing = await db
        .select()
        .from(architectureDiagrams)
        .where(and(eq(architectureDiagrams.userId, user.id), eq(architectureDiagrams.challengeId, challenge.id)))
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(architectureDiagrams)
          .set({ nodes, edges, notes: String(notes ?? ''), evaluation: evaluation as unknown as Record<string, unknown>, score, updatedAt: new Date() })
          .where(eq(architectureDiagrams.id, existing[0].id));
      } else {
        await db.insert(architectureDiagrams).values({
          userId: user.id,
          challengeId: challenge.id,
          title: challenge.title,
          nodes,
          edges,
          notes: String(notes ?? ''),
          evaluation: evaluation as unknown as Record<string, unknown>,
          score,
        });
      }

      await db.insert(submissions).values({
        userId: user.id,
        module: 'system_design',
        challengeId: challenge.id,
        status: passed ? 'passed' : 'evaluated',
        score,
        codeOrAnswer: String(notes ?? ''),
        language: 'Architecture',
        feedback: evaluation as unknown as Record<string, unknown>,
      });

      let reward = null;
      if (passed) {
        reward = await recordActivityAndAwardXp({
          userId: user.id,
          sourceType: 'system_design',
          sourceKey: `sd:${challenge.id}`,
          xpAmount: XP_REWARDS.system_design,
          description: `Evaluated System Design: ${challenge.title}`,
          challengeId: challenge.id,
        });
      }

      res.json({ evaluation, passed, reward });
    } catch (error) {
      console.error('System design evaluate error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Architecture evaluation failed.' });
    }
  });

  // --- SECURITY LAB ---

  app.post('/api/security/submit', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { challengeId, selectedVulnerability, impactAnalysis, secureFix, preventiveMeasures } = req.body ?? {};
      const challenge = SECURITY_CHALLENGES.find((c) => c.id === challengeId);
      if (!challenge) {
        res.status(404).json({ error: 'Security challenge not found.' });
        return;
      }

      const vulnCorrect = selectedVulnerability === challenge.correctVulnerability;
      const combinedText = `${impactAnalysis ?? ''} ${secureFix ?? ''} ${preventiveMeasures ?? ''}`.toLowerCase();

      const impactMatches = challenge.keyImpactTerms.filter((t) => combinedText.includes(t)).length;
      const fixMatches = challenge.keyFixTerms.filter((t) => combinedText.includes(t)).length;
      const detailBonus = combinedText.trim().length >= 80 ? 15 : combinedText.trim().length >= 40 ? 8 : 0;

      const score = Math.min(
        100,
        (vulnCorrect ? 45 : 0) +
          Math.min(20, impactMatches * 10) +
          Math.min(20, fixMatches * 10) +
          detailBonus,
      );
      const passed = vulnCorrect && score >= 65;

      const feedback = {
        vulnCorrect,
        score,
        passed,
        correctVulnerability: challenge.correctVulnerability,
        preventionSummary: challenge.preventionSummary,
        guidance: passed
          ? 'Verified security audit. You accurately identified the flaw, explained its blast radius, and proposed a resilient mitigation.'
          : 'Re-check the vulnerability class and explicitly name the concrete exploit impact and defensive coding fix.',
      };

      await db.insert(submissions).values({
        userId: user.id,
        module: 'security',
        challengeId: challenge.id,
        status: passed ? 'passed' : 'failed',
        score,
        codeOrAnswer: JSON.stringify({ selectedVulnerability, impactAnalysis, secureFix, preventiveMeasures }),
        language: 'Security Audit',
        feedback,
      });

      let reward = null;
      if (passed) {
        reward = await recordActivityAndAwardXp({
          userId: user.id,
          sourceType: 'security',
          sourceKey: `sec:${challenge.id}`,
          xpAmount: XP_REWARDS.security,
          description: `Audited Security Lab: ${challenge.title}`,
          challengeId: challenge.id,
        });
      }

      res.json({ feedback, reward });
    } catch (error) {
      console.error('Security submit error:', error);
      res.status(500).json({ error: 'Failed to evaluate security audit.' });
    }
  });

  // --- PROBLEM SOLVING ARENA (AI Rubric Evaluated) ---

  app.post('/api/problem-solving/submit', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { challengeId, explanation } = req.body ?? {};
      const challenge = PROBLEM_SOLVING_CHALLENGES.find((c) => c.id === challengeId);
      if (!challenge) {
        res.status(404).json({ error: 'Problem solving challenge not found.' });
        return;
      }
      if (typeof explanation !== 'string' || explanation.trim().length < 40) {
        res.status(400).json({ error: 'Write at least 40 characters explaining your approach before submitting.' });
        return;
      }

      const evaluation = await evaluateEngineeringReasoning({
        title: challenge.title,
        prompt: challenge.prompt,
        rubricPoints: challenge.keyRubricPoints,
        studentResponse: explanation.trim(),
      });

      const score = Math.max(0, Math.min(100, evaluation.score));
      const passed = evaluation.passed || score >= 65;

      await db.insert(submissions).values({
        userId: user.id,
        module: 'problem_solving',
        challengeId: challenge.id,
        status: passed ? 'passed' : 'evaluated',
        score,
        codeOrAnswer: explanation.trim(),
        language: 'Engineering Reasoning',
        feedback: evaluation as unknown as Record<string, unknown>,
      });

      let reward = null;
      if (passed) {
        reward = await recordActivityAndAwardXp({
          userId: user.id,
          sourceType: 'problem_solving',
          sourceKey: `ps:${challenge.id}`,
          xpAmount: XP_REWARDS.problem_solving,
          description: `Solved Reasoning Challenge: ${challenge.title}`,
          challengeId: challenge.id,
        });
      }

      res.json({ evaluation, passed, referenceApproach: challenge.referenceApproach, reward });
    } catch (error) {
      console.error('Problem solving error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to evaluate explanation.' });
    }
  });

  // --- CS FUNDAMENTALS ---

  app.post('/api/cs-fundamentals/submit', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { challengeId, selectedOptionId } = req.body ?? {};
      const challenge = CS_FUNDAMENTALS_CHALLENGES.find((c) => c.id === challengeId);
      if (!challenge) {
        res.status(404).json({ error: 'CS Fundamentals scenario not found.' });
        return;
      }

      const passed = selectedOptionId === challenge.correctOptionId;
      const score = passed ? 100 : 25;

      await db.insert(submissions).values({
        userId: user.id,
        module: 'cs_fundamentals',
        challengeId: challenge.id,
        status: passed ? 'passed' : 'failed',
        score,
        codeOrAnswer: String(selectedOptionId ?? ''),
        language: challenge.module,
        feedback: { passed, correctOptionId: challenge.correctOptionId },
      });

      let reward = null;
      if (passed) {
        reward = await recordActivityAndAwardXp({
          userId: user.id,
          sourceType: 'cs_fundamentals',
          sourceKey: `cs:${challenge.id}`,
          xpAmount: XP_REWARDS.cs_fundamentals,
          description: `Mastered CS Scenario: ${challenge.title}`,
          challengeId: challenge.id,
        });
      }

      res.json({
        passed,
        correctOptionId: challenge.correctOptionId,
        deepExplanation: challenge.deepExplanation,
        reward,
      });
    } catch (error) {
      console.error('CS fundamentals error:', error);
      res.status(500).json({ error: 'Failed to verify answer.' });
    }
  });

  // --- DEBUGGING ARENA ---

  app.post('/api/debugging/submit', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { challengeId, selectedRootCause, proposedFix, timeTakenSeconds } = req.body ?? {};
      const challenge = DEBUGGING_CHALLENGES.find((c) => c.id === challengeId);
      if (!challenge) {
        res.status(404).json({ error: 'Debugging challenge not found.' });
        return;
      }

      const rootCauseCorrect = selectedRootCause === challenge.correctRootCause;
      const fixText = String(proposedFix ?? '');
      const tokenMatches = challenge.requiredFixTokens.filter((t) =>
        fixText.toLowerCase().includes(t.toLowerCase()),
      ).length;
      const fixRatio = challenge.requiredFixTokens.length > 0 ? tokenMatches / challenge.requiredFixTokens.length : 1;

      const score = Math.round((rootCauseCorrect ? 60 : 0) + fixRatio * 40);
      const passed = rootCauseCorrect && score >= 70;

      await db.insert(submissions).values({
        userId: user.id,
        module: 'debugging',
        challengeId: challenge.id,
        status: passed ? 'passed' : 'failed',
        score,
        codeOrAnswer: fixText,
        language: challenge.language,
        feedback: { rootCauseCorrect, score },
        timeTakenSeconds: Number(timeTakenSeconds) || 0,
      });

      let reward = null;
      if (passed) {
        reward = await recordActivityAndAwardXp({
          userId: user.id,
          sourceType: 'debugging',
          sourceKey: `dbg:${challenge.id}`,
          xpAmount: XP_REWARDS.debugging,
          description: `Debugged: ${challenge.title}`,
          challengeId: challenge.id,
        });
      }

      res.json({
        passed,
        rootCauseCorrect,
        score,
        fixedCode: challenge.fixedCode,
        explanation: challenge.explanation,
        reward,
      });
    } catch (error) {
      console.error('Debugging submit error:', error);
      res.status(500).json({ error: 'Failed to submit debugging fix.' });
    }
  });

  // --- SKILL TREE (Strict Prerequisite Enforcement) ---

  app.post('/api/skill-tree/complete', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { nodeId } = req.body ?? {};
      const node = SKILL_TREE_NODES.find((n) => n.id === nodeId);
      if (!node) {
        res.status(404).json({ error: 'Skill node not found.' });
        return;
      }

      // Enforce prerequisite learning completion (never XP-only unlocks)
      const [existingProgress, userSubs] = await Promise.all([
        db.select().from(skillProgress).where(eq(skillProgress.userId, user.id)),
        db.select().from(submissions).where(eq(submissions.userId, user.id)),
      ]);
      const completedNodes = new Set(existingProgress.map((p) => p.nodeId));
      const passedChallengeIds = new Set(
        userSubs.filter((s) => s.status === 'passed' || s.score >= 65).map((s) => s.challengeId),
      );

      for (const prereqId of node.prerequisites) {
        const prereq = SKILL_TREE_NODES.find((n) => n.id === prereqId);
        const prereqSatisfied =
          completedNodes.has(prereqId) ||
          (prereq ? prereq.requiredChallengeIds.every((cid) => passedChallengeIds.has(cid)) : false);
        if (!prereqSatisfied) {
          res.status(400).json({
            error: `Complete prerequisite topic "${prereq?.title ?? prereqId}" before unlocking this node.`,
          });
          return;
        }
      }

      // Require user to actually pass the node's required challenge(s)
      const missingChallenges = node.requiredChallengeIds.filter((cid) => !passedChallengeIds.has(cid));
      if (missingChallenges.length > 0) {
        res.status(400).json({
          error: `Complete the required verified challenge (${missingChallenges.join(', ')}) first to master this skill node.`,
        });
        return;
      }

      await db
        .insert(skillProgress)
        .values({ userId: user.id, tree: node.tree, nodeId: node.id, status: 'completed' })
        .onConflictDoNothing();

      res.json({ ok: true, nodeId: node.id });
    } catch (error) {
      console.error('Skill tree update error:', error);
      res.status(500).json({ error: 'Failed to update skill tree.' });
    }
  });

  // --- BOSS BATTLES ---

  app.post('/api/boss-battles/evaluate', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const { bossId, responses } = req.body ?? {};
      const boss = BOSS_BATTLES.find((b) => b.id === bossId);
      if (!boss) {
        res.status(404).json({ error: 'Boss battle not found.' });
        return;
      }
      if (!responses || typeof responses !== 'object') {
        res.status(400).json({ error: 'Checkpoint responses are required.' });
        return;
      }

      const combinedAnswer = boss.checkpoints
        .map((cp) => `### ${cp.title}\n${String((responses as Record<string, string>)[cp.id] ?? '')}`)
        .join('\n\n');

      if (combinedAnswer.replace(/###.*\n/g, '').trim().length < 90) {
        res.status(400).json({ error: 'Provide thorough engineering answers across all three checkpoints.' });
        return;
      }

      const rubricPoints = boss.checkpoints.flatMap((cp) => cp.expectedConcepts);
      const evaluation = await evaluateEngineeringReasoning({
        title: `Boss Battle: ${boss.title}`,
        prompt: `${boss.story}\nRequirements: ${boss.requirements.join('; ')}`,
        rubricPoints,
        studentResponse: combinedAnswer,
      });

      const score = Math.max(0, Math.min(100, evaluation.score));
      const passed = evaluation.passed || score >= 68;

      await db.insert(submissions).values({
        userId: user.id,
        module: 'boss_battle',
        challengeId: boss.id,
        status: passed ? 'passed' : 'evaluated',
        score,
        codeOrAnswer: combinedAnswer,
        language: boss.domain,
        feedback: evaluation as unknown as Record<string, unknown>,
      });

      let reward = null;
      if (passed) {
        reward = await recordActivityAndAwardXp({
          userId: user.id,
          sourceType: 'boss_battle',
          sourceKey: `boss:${boss.id}`,
          xpAmount: XP_REWARDS.boss_battle,
          description: `Defeated Boss Battle: ${boss.title}`,
          challengeId: boss.id,
        });
      }

      res.json({ evaluation, passed, badgeName: passed ? boss.badgeName : null, reward });
    } catch (error) {
      console.error('Boss battle evaluate error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Boss evaluation failed.' });
    }
  });

  // --- AI MOCK INTERVIEWER (AUTHENTICATED PERSISTENT + INSTANT PRACTICE MODE) ---

  app.post('/api/interview/start', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const category = String(req.body?.category || 'Mixed Technical Interview').slice(0, 60);
      const difficulty = String(req.body?.difficulty || 'Mid-Level').slice(0, 40);

      const opening = await generateInterviewOpening(
        category,
        user.engineeringLevel || 'CS Student',
        difficulty,
      );
      const messages = [
        { role: 'interviewer' as const, content: opening, timestamp: new Date().toISOString() },
      ];

      const [session] = await db
        .insert(interviewSessions)
        .values({
          userId: user.id,
          category,
          status: 'active',
          messages,
        })
        .returning();

      res.json({ session });
    } catch (error) {
      console.error('Interview start error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Could not start AI interview.' });
    }
  });

  app.post('/api/interview/:id/message', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const sessionId = Number(req.params.id);
      const candidateMessage = String(req.body?.message ?? '').trim();
      const scratchpad = typeof req.body?.scratchpad === 'string' ? req.body.scratchpad : '';
      const difficulty = String(req.body?.difficulty || 'Mid-Level').slice(0, 40);

      if (!candidateMessage) {
        res.status(400).json({ error: 'Please write your technical answer.' });
        return;
      }

      const [session] = await db
        .select()
        .from(interviewSessions)
        .where(and(eq(interviewSessions.id, sessionId), eq(interviewSessions.userId, user.id)))
        .limit(1);

      if (!session) {
        res.status(404).json({ error: 'Interview session not found.' });
        return;
      }

      const history = Array.isArray(session.messages) ? session.messages : [];
      const followUp = await generateInterviewFollowUp({
        category: session.category,
        difficulty,
        history,
        candidateAnswer: candidateMessage,
        scratchpad,
      });

      const recordedAnswer = scratchpad.trim()
        ? `${candidateMessage}\n\n[Attached Scratchpad]\n${scratchpad.trim().slice(0, 1200)}`
        : candidateMessage;

      const updatedMessages = [
        ...history,
        { role: 'candidate' as const, content: recordedAnswer, timestamp: new Date().toISOString() },
        { role: 'interviewer' as const, content: followUp.reply, timestamp: new Date().toISOString() },
      ];

      const [updated] = await db
        .update(interviewSessions)
        .set({ messages: updatedMessages })
        .where(eq(interviewSessions.id, session.id))
        .returning();

      res.json({ session: updated, shouldConclude: followUp.shouldConclude });
    } catch (error) {
      console.error('Interview message error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to process interview turn.' });
    }
  });

  app.post('/api/interview/:id/hint', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const sessionId = Number(req.params.id);
      const [session] = await db
        .select()
        .from(interviewSessions)
        .where(and(eq(interviewSessions.id, sessionId), eq(interviewSessions.userId, user.id)))
        .limit(1);

      if (!session) {
        res.status(404).json({ error: 'Interview session not found.' });
        return;
      }
      const history = Array.isArray(session.messages) ? session.messages : [];
      const hint = await generateInterviewHint({ category: session.category, history });
      res.json({ hint });
    } catch (error) {
      console.error('Interview hint error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Could not generate hint.' });
    }
  });

  app.post('/api/interview/:id/finish', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name, req.user!.picture);
      const sessionId = Number(req.params.id);

      const [session] = await db
        .select()
        .from(interviewSessions)
        .where(and(eq(interviewSessions.id, sessionId), eq(interviewSessions.userId, user.id)))
        .limit(1);

      if (!session) {
        res.status(404).json({ error: 'Interview session not found.' });
        return;
      }

      const history = Array.isArray(session.messages) ? session.messages : [];
      const candidateTurns = history.filter((m) => m.role === 'candidate').length;
      if (candidateTurns === 0) {
        res.status(400).json({ error: 'Answer at least one question before finishing the interview.' });
        return;
      }

      const evaluation = await evaluateInterviewTranscript(session.category, history);
      const score = Math.max(0, Math.min(100, evaluation.overallScore));

      const [updated] = await db
        .update(interviewSessions)
        .set({
          status: 'completed',
          evaluation: evaluation as unknown as Record<string, unknown>,
          overallScore: score,
          completedAt: new Date(),
        })
        .where(eq(interviewSessions.id, session.id))
        .returning();

      const reward = await recordActivityAndAwardXp({
        userId: user.id,
        sourceType: 'mock_interview',
        sourceKey: `interview:${session.id}`,
        xpAmount: XP_REWARDS.mock_interview,
        description: `Completed ${session.category} Mock Interview`,
      });

      res.json({ session: updated, evaluation, reward });
    } catch (error) {
      console.error('Interview finish error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to evaluate interview.' });
    }
  });

  // Instant Practice Mode Interview (usable immediately before sign-in; does not persist XP)
  app.post('/api/interview/practice/start', async (req, res) => {
    try {
      const category = String(req.body?.category || 'Mixed Technical Interview').slice(0, 60);
      const difficulty = String(req.body?.difficulty || 'Mid-Level').slice(0, 40);
      const opening = await generateInterviewOpening(category, 'CS Student', difficulty);
      res.json({
        session: {
          id: -Date.now(),
          category,
          difficulty,
          status: 'active',
          isPracticeGuest: true,
          messages: [
            { role: 'interviewer', content: opening, timestamp: new Date().toISOString() },
          ],
        },
      });
    } catch (error) {
      console.error('Practice interview start error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Could not start AI interview.' });
    }
  });

  app.post('/api/interview/practice/message', async (req, res) => {
    try {
      const category = String(req.body?.category || 'Mixed Technical Interview').slice(0, 60);
      const difficulty = String(req.body?.difficulty || 'Mid-Level').slice(0, 40);
      const candidateMessage = String(req.body?.message ?? '').trim();
      const scratchpad = typeof req.body?.scratchpad === 'string' ? req.body.scratchpad : '';
      const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];

      if (!candidateMessage) {
        res.status(400).json({ error: 'Please write your technical answer.' });
        return;
      }

      const history = rawHistory
        .slice(-12)
        .filter(
          (m: unknown): m is { role: 'interviewer' | 'candidate'; content: string } =>
            Boolean(m && typeof m === 'object' && ('role' in m) && ('content' in m)),
        );

      const followUp = await generateInterviewFollowUp({
        category,
        difficulty,
        history,
        candidateAnswer: candidateMessage,
        scratchpad,
      });

      const recordedAnswer = scratchpad.trim()
        ? `${candidateMessage}\n\n[Attached Scratchpad]\n${scratchpad.trim().slice(0, 1200)}`
        : candidateMessage;

      res.json({
        reply: followUp.reply,
        recordedAnswer,
        shouldConclude: followUp.shouldConclude,
      });
    } catch (error) {
      console.error('Practice interview message error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to process interview response.' });
    }
  });

  app.post('/api/interview/practice/hint', async (req, res) => {
    try {
      const category = String(req.body?.category || 'Mixed Technical Interview').slice(0, 60);
      const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
      const history = rawHistory
        .slice(-10)
        .filter(
          (m: unknown): m is { role: 'interviewer' | 'candidate'; content: string } =>
            Boolean(m && typeof m === 'object' && ('role' in m) && ('content' in m)),
        );
      const hint = await generateInterviewHint({ category, history });
      res.json({ hint });
    } catch (error) {
      console.error('Practice hint error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Could not generate hint.' });
    }
  });

  app.post('/api/interview/practice/finish', async (req, res) => {
    try {
      const category = String(req.body?.category || 'Mixed Technical Interview').slice(0, 60);
      const rawHistory: unknown[] = Array.isArray(req.body?.history) ? req.body.history : [];
      const history = rawHistory
        .slice(-16)
        .filter(
          (m): m is { role: 'interviewer' | 'candidate'; content: string } =>
            Boolean(m && typeof m === 'object' && 'role' in m && 'content' in m),
        );

      if (!history.some((m) => m.role === 'candidate')) {
        res.status(400).json({ error: 'Answer at least one question before evaluating.' });
        return;
      }

      const evaluation = await evaluateInterviewTranscript(category, history);
      res.json({ evaluation, overallScore: Math.max(0, Math.min(100, evaluation.overallScore)) });
    } catch (error) {
      console.error('Practice finish error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to evaluate interview.' });
    }
  });

  // --- PROBLEM-SOLVING AI TUTOR CHATBOT ---

  app.post('/api/chat/problem-solving', async (req, res) => {
    try {
      const rawMessages: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
      const modeRaw = String(req.body?.mode || 'socratic');
      const mode =
        modeRaw === 'walkthrough' || modeRaw === 'complexity' ? modeRaw : 'socratic';

      const messages = rawMessages
        .slice(-12)
        .filter(
          (m): m is { role: 'user' | 'assistant'; content: string } =>
            Boolean(
              m &&
                typeof m === 'object' &&
                ((m as { role?: string }).role === 'user' || (m as { role?: string }).role === 'assistant') &&
                typeof (m as { content?: unknown }).content === 'string' &&
                (m as { content: string }).content.trim().length > 0,
            ),
        )
        .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 3000) }));

      if (messages.length === 0) {
        res.status(400).json({ error: 'Please ask a problem-solving question.' });
        return;
      }

      const ctx = req.body?.context && typeof req.body.context === 'object' ? req.body.context : {};
      const reply = await generateProblemSolvingTutorReply({
        messages,
        mode,
        context: {
          arena: typeof ctx.arena === 'string' ? ctx.arena.slice(0, 80) : undefined,
          problemTitle: typeof ctx.problemTitle === 'string' ? ctx.problemTitle.slice(0, 140) : undefined,
          problemStatement:
            typeof ctx.problemStatement === 'string' ? ctx.problemStatement.slice(0, 1000) : undefined,
          userCodeOrNotes:
            typeof ctx.userCodeOrNotes === 'string' ? ctx.userCodeOrNotes.slice(0, 2000) : undefined,
        },
      });

      res.json({ reply });
    } catch (error) {
      console.error('Problem-solving tutor chat error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Tutor could not respond right now.',
      });
    }
  });

  // --- VITE / STATIC FRONTEND SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`DevForge server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DevForge server:', err);
  process.exit(1);
});
