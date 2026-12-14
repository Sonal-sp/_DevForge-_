import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  activityLogs,
  architectureDiagrams,
  bookmarks,
  dailyQuestCompletions,
  interviewSessions,
  skillProgress,
  submissions,
  userAchievements,
  users,
  xpTransactions,
} from '../db/schema.ts';
import {
  ACHIEVEMENTS,
  DAILY_QUEST_POOL,
  getLevelForXp,
  getTodaysQuests,
  SEEDED_DEMO_LEADERBOARD,
  SKILL_TREE_NODES,
  WEEKLY_MISSIONS,
  XP_REWARDS,
} from '../data/gamification.ts';
import { DSA_PROBLEMS } from '../data/dsaProblems.ts';
import {
  BOSS_BATTLES,
  CS_FUNDAMENTALS_CHALLENGES,
  DEBUGGING_CHALLENGES,
  PROBLEM_SOLVING_CHALLENGES,
  SECURITY_CHALLENGES,
  SYSTEM_DESIGN_CHALLENGES,
} from '../data/arenasData.ts';

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIsoDate(today: string): string {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function sanitizeUsername(base: string, uid: string): string {
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 18);
  const suffix = uid.slice(0, 5).toLowerCase().replace(/[^a-z0-9]/g, 'x');
  return cleaned ? `${cleaned}_${suffix}` : `engineer_${suffix}`;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string | null,
  avatarUrl?: string | null,
) {
  try {
    const safeEmail = email || `${uid}@devforge.local`;
    const safeName = (displayName && displayName.trim()) || safeEmail.split('@')[0] || 'Engineer';
    const username = sanitizeUsername(safeName, uid);

    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      return existing[0];
    }

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: safeEmail,
        username,
        displayName: safeName,
        avatarUrl: avatarUrl || null,
        learningGoals: ['Ace technical interviews', 'Build scalable backend systems'],
        focusAreas: ['DSA', 'System Design', 'Cybersecurity'],
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: safeEmail,
          updatedAt: new Date(),
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to load user account. Please try again.', { cause: error });
  }
}

export interface RewardOutcome {
  xpAwarded: number;
  duplicateBlocked: boolean;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  newLevelTitle: string;
  totalXp: number;
  streak: number;
  unlockedBadges: Array<{ id: string; name: string; description: string }>;
  completedQuestTitles: string[];
}

export async function recordActivityAndAwardXp(params: {
  userId: number;
  sourceType: string;
  sourceKey: string;
  xpAmount: number;
  description: string;
  challengeId?: string;
}): Promise<RewardOutcome> {
  try {
    const [currentUser] = await db.select().from(users).where(eq(users.id, params.userId)).limit(1);
    if (!currentUser) {
      throw new Error('User not found');
    }

    const today = todayIsoDate();
    const yesterday = yesterdayIsoDate(today);
    const previousLevel = currentUser.currentLevel;

    // 1. Insert XP transaction with duplicate-farming protection via unique(userId, sourceKey)
    const txInserted = await db
      .insert(xpTransactions)
      .values({
        userId: params.userId,
        sourceType: params.sourceType,
        sourceKey: params.sourceKey,
        xpAmount: params.xpAmount,
        description: params.description,
      })
      .onConflictDoNothing()
      .returning();

    let xpAwarded = txInserted.length > 0 ? params.xpAmount : 0;
    const duplicateBlocked = txInserted.length === 0;

    // 2. Update daily activity log
    await db
      .insert(activityLogs)
      .values({
        userId: params.userId,
        activityDate: today,
        count: 1,
        xpEarned: xpAwarded,
      })
      .onConflictDoUpdate({
        target: [activityLogs.userId, activityLogs.activityDate],
        set: {
          count: sql`${activityLogs.count} + 1`,
          xpEarned: sql`${activityLogs.xpEarned} + ${xpAwarded}`,
        },
      });

    // 3. Update streak
    let newStreak = currentUser.currentStreak;
    if (currentUser.lastActiveDate !== today) {
      if (currentUser.lastActiveDate === yesterday) {
        newStreak = currentUser.currentStreak + 1;
      } else {
        newStreak = 1;
      }
    }
    const longestStreak = Math.max(currentUser.longestStreak, newStreak);

    // 7-day streak milestone XP bonus (once per milestone multiple of 7)
    if (newStreak > 0 && newStreak % 7 === 0) {
      const milestoneKey = `streak_milestone_${newStreak}_${today}`;
      const milestoneTx = await db
        .insert(xpTransactions)
        .values({
          userId: params.userId,
          sourceType: 'streak_milestone',
          sourceKey: milestoneKey,
          xpAmount: XP_REWARDS.streak_7_day,
          description: `${newStreak}-day learning streak milestone`,
        })
        .onConflictDoNothing()
        .returning();
      if (milestoneTx.length > 0) {
        xpAwarded += XP_REWARDS.streak_7_day;
      }
    }

    // 4. Check today's Daily Quests if challengeId matched
    const completedQuestTitles: string[] = [];
    if (params.challengeId) {
      const todaysQuests = getTodaysQuests(today);
      const matchingQuest = todaysQuests.find((q) => q.targetChallengeId === params.challengeId);
      if (matchingQuest) {
        const qInserted = await db
          .insert(dailyQuestCompletions)
          .values({
            userId: params.userId,
            questDate: today,
            questId: matchingQuest.id,
          })
          .onConflictDoNothing()
          .returning();

        if (qInserted.length > 0) {
          completedQuestTitles.push(matchingQuest.title);
          const qTx = await db
            .insert(xpTransactions)
            .values({
              userId: params.userId,
              sourceType: 'daily_quest',
              sourceKey: `daily_quest_${today}_${matchingQuest.id}`,
              xpAmount: matchingQuest.xpReward,
              description: `Daily Quest: ${matchingQuest.title}`,
            })
            .onConflictDoNothing()
            .returning();
          if (qTx.length > 0) {
            xpAwarded += matchingQuest.xpReward;
          }

          // Check if all 3 quests completed today for bonus XP
          const completedToday = await db
            .select()
            .from(dailyQuestCompletions)
            .where(
              and(
                eq(dailyQuestCompletions.userId, params.userId),
                eq(dailyQuestCompletions.questDate, today),
              ),
            );
          if (completedToday.length >= todaysQuests.length) {
            const bonusTx = await db
              .insert(xpTransactions)
              .values({
                userId: params.userId,
                sourceType: 'daily_quest',
                sourceKey: `daily_quest_all_${today}`,
                xpAmount: XP_REWARDS.daily_quest_all_bonus,
                description: 'All Daily Quests completed bonus',
              })
              .onConflictDoNothing()
              .returning();
            if (bonusTx.length > 0) {
              xpAwarded += XP_REWARDS.daily_quest_all_bonus;
            }
          }
        }
      }
    }

    // 5. Recompute total XP and level
    const newTotalXp = currentUser.totalXp + xpAwarded;
    const levelInfo = getLevelForXp(newTotalXp);

    await db
      .update(users)
      .set({
        totalXp: newTotalXp,
        currentLevel: levelInfo.current.level,
        currentStreak: newStreak,
        longestStreak,
        lastActiveDate: today,
        updatedAt: new Date(),
      })
      .where(eq(users.id, params.userId));

    // 6. Check and award any newly earned achievements
    const unlockedBadges = await evaluateAndUnlockAchievements(params.userId, levelInfo.current.level, longestStreak);

    return {
      xpAwarded,
      duplicateBlocked,
      previousLevel,
      newLevel: levelInfo.current.level,
      leveledUp: levelInfo.current.level > previousLevel,
      newLevelTitle: levelInfo.current.title,
      totalXp: newTotalXp,
      streak: newStreak,
      unlockedBadges,
      completedQuestTitles,
    };
  } catch (error) {
    console.error('Failed to record XP transaction:', error);
    throw new Error('Could not update progression state.', { cause: error });
  }
}

export async function evaluateAndUnlockAchievements(
  userId: number,
  currentLevel: number,
  longestStreak: number,
): Promise<Array<{ id: string; name: string; description: string }>> {
  const userSubs = await db.select().from(submissions).where(eq(submissions.userId, userId));
  const passedSubs = userSubs.filter((s) => s.status === 'passed' || s.score >= 65);

  const uniqueDsa = new Set(passedSubs.filter((s) => s.module === 'dsa').map((s) => s.challengeId)).size;
  const uniqueSd = new Set(passedSubs.filter((s) => s.module === 'system_design').map((s) => s.challengeId)).size;
  const uniqueSec = new Set(passedSubs.filter((s) => s.module === 'security').map((s) => s.challengeId)).size;
  const uniqueDbg = new Set(passedSubs.filter((s) => s.module === 'debugging').map((s) => s.challengeId)).size;

  const completedInterviews = await db
    .select()
    .from(interviewSessions)
    .where(and(eq(interviewSessions.userId, userId), eq(interviewSessions.status, 'completed')));
  const interviewCategories = new Set(completedInterviews.map((i) => i.category)).size;

  const eligible: string[] = [];
  if (uniqueDsa >= 1) eligible.push('first_commit');
  if (uniqueDbg + uniqueSec >= 10) eligible.push('bug_hunter');
  if (uniqueDsa >= 50) eligible.push('algorithm_ninja');
  if (uniqueSd >= 5) eligible.push('architects_mind');
  if (uniqueSec >= 10) eligible.push('security_guardian');
  if (longestStreak >= 30) eligible.push('consistency_king');
  if (uniqueDbg >= 20) eligible.push('debugging_detective');
  if (interviewCategories >= 5) eligible.push('interview_ready');
  if (currentLevel >= 10) eligible.push('grand_engineer');

  const newlyUnlocked: Array<{ id: string; name: string; description: string }> = [];
  for (const badgeId of eligible) {
    const inserted = await db
      .insert(userAchievements)
      .values({ userId, badgeId })
      .onConflictDoNothing()
      .returning();
    if (inserted.length > 0) {
      const def = ACHIEVEMENTS.find((a) => a.id === badgeId);
      if (def) {
        newlyUnlocked.push({ id: def.id, name: def.name, description: def.description });
      }
    }
  }
  return newlyUnlocked;
}

export async function computeEngineeringReadiness(userId: number) {
  const userSubs = await db.select().from(submissions).where(eq(submissions.userId, userId));
  const completedInterviews = await db
    .select()
    .from(interviewSessions)
    .where(and(eq(interviewSessions.userId, userId), eq(interviewSessions.status, 'completed')));

  const calcModuleScore = (mod: string, totalAvailable: number): number => {
    // Keep best verified score per unique challengeId so grinding the same easy problem never inflates readiness
    const bestByChallenge = new Map<string, number>();
    for (const s of userSubs) {
      if (s.module === mod) {
        const prev = bestByChallenge.get(s.challengeId) ?? 0;
        if (s.score > prev) bestByChallenge.set(s.challengeId, s.score);
      }
    }
    if (bestByChallenge.size === 0) return 0;
    const avgQuality =
      Array.from(bestByChallenge.values()).reduce((sum, v) => sum + v, 0) / bestByChallenge.size;
    // Breadth factor scales smoothly up to 1.0 when user solves ~60% of module challenges
    const breadthTarget = Math.max(2, Math.ceil(totalAvailable * 0.6));
    const breadthFactor = Math.min(1, bestByChallenge.size / breadthTarget);
    // Readiness blends quality (65%) and breadth (35%) — strictly decoupled from XP
    return Math.round(avgQuality * (0.55 + 0.45 * breadthFactor));
  };

  const skills = [
    { key: 'dsa', label: 'DSA', score: calcModuleScore('dsa', DSA_PROBLEMS.length) },
    { key: 'system_design', label: 'System Design', score: calcModuleScore('system_design', SYSTEM_DESIGN_CHALLENGES.length) },
    { key: 'security', label: 'Cybersecurity', score: calcModuleScore('security', SECURITY_CHALLENGES.length) },
    { key: 'problem_solving', label: 'Problem Solving', score: calcModuleScore('problem_solving', PROBLEM_SOLVING_CHALLENGES.length) },
    { key: 'cs_fundamentals', label: 'CS Fundamentals', score: calcModuleScore('cs_fundamentals', CS_FUNDAMENTALS_CHALLENGES.length) },
    { key: 'debugging', label: 'Debugging', score: calcModuleScore('debugging', DEBUGGING_CHALLENGES.length) },
  ];

  const interviewAvg =
    completedInterviews.length > 0
      ? Math.round(
          completedInterviews.reduce((s, i) => s + (i.overallScore ?? 70), 0) /
            completedInterviews.length,
        )
      : 0;

  const coreAvg = skills.reduce((sum, s) => sum + s.score, 0) / skills.length;
  const overall =
    completedInterviews.length > 0 ? Math.round(coreAvg * 0.85 + interviewAvg * 0.15) : Math.round(coreAvg);

  const sortedDesc = [...skills].sort((a, b) => b.score - a.score);
  const strengths = sortedDesc.filter((s) => s.score >= 55).slice(0, 2);
  const weaknesses = [...skills].sort((a, b) => a.score - b.score).slice(0, 2);

  const recommendations = weaknesses.map((w) => {
    switch (w.key) {
      case 'dsa':
        return { area: 'DSA', action: 'Solve 2 Medium algorithmic challenges with O(n) or O(log n) bounds.', route: 'dsa' };
      case 'system_design':
        return { area: 'System Design', action: 'Build and evaluate a scalable architecture in System Design Studio.', route: 'system-design' };
      case 'security':
        return { area: 'Cybersecurity', action: 'Audit a SQL Injection or BOLA/IDOR scenario in Security Lab.', route: 'security' };
      case 'problem_solving':
        return { area: 'Problem Solving', action: 'Submit a structured trade-off reasoning write-up in Problem Solving Arena.', route: 'problem-solving' };
      case 'cs_fundamentals':
        return { area: 'CS Fundamentals', action: 'Complete DBMS isolation and concurrency scenarios.', route: 'cs-fundamentals' };
      default:
        return { area: 'Debugging', action: 'Diagnose and patch a production bug in the Debugging Arena.', route: 'debugging' };
    }
  });

  return {
    overall,
    interviewAvg,
    interviewsCompleted: completedInterviews.length,
    skills,
    strengths,
    weaknesses,
    recommendations,
  };
}

export async function getUserDashboardPayload(userId: number) {
  try {
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new Error('User not found');

    const [
      userSubs,
      userBadges,
      userActivity,
      userSkills,
      userBookmarks,
      userDiagrams,
      userInterviews,
      recentXp,
    ] = await Promise.all([
      db.select().from(submissions).where(eq(submissions.userId, userId)).orderBy(desc(submissions.createdAt)),
      db.select().from(userAchievements).where(eq(userAchievements.userId, userId)),
      db.select().from(activityLogs).where(eq(activityLogs.userId, userId)),
      db.select().from(skillProgress).where(eq(skillProgress.userId, userId)),
      db.select().from(bookmarks).where(eq(bookmarks.userId, userId)),
      db.select().from(architectureDiagrams).where(eq(architectureDiagrams.userId, userId)).orderBy(desc(architectureDiagrams.updatedAt)),
      db.select().from(interviewSessions).where(eq(interviewSessions.userId, userId)).orderBy(desc(interviewSessions.createdAt)),
      db.select().from(xpTransactions).where(eq(xpTransactions.userId, userId)).orderBy(desc(xpTransactions.createdAt)).limit(20),
    ]);

    const today = todayIsoDate();
    const todaysQuests = getTodaysQuests(today);
    const completedTodayRows = await db
      .select()
      .from(dailyQuestCompletions)
      .where(and(eq(dailyQuestCompletions.userId, userId), eq(dailyQuestCompletions.questDate, today)));
    const completedQuestIds = new Set(completedTodayRows.map((r) => r.questId));

    const passedByModule = (mod: string) =>
      new Set(userSubs.filter((s) => s.module === mod && (s.status === 'passed' || s.score >= 65)).map((s) => s.challengeId));

    const solvedDsaIds = Array.from(passedByModule('dsa'));
    const completedSdIds = Array.from(passedByModule('system_design'));
    const completedSecIds = Array.from(passedByModule('security'));
    const completedPsIds = Array.from(passedByModule('problem_solving'));
    const completedCsIds = Array.from(passedByModule('cs_fundamentals'));
    const completedDbgIds = Array.from(passedByModule('debugging'));
    const completedBossIds = Array.from(passedByModule('boss_battle'));
    const completedInterviewsCount = userInterviews.filter((i) => i.status === 'completed').length;

    // Weekly mission counts (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 7);
    const weeklySubs = userSubs.filter(
      (s) => s.createdAt >= sevenDaysAgo && (s.status === 'passed' || s.score >= 65),
    );
    const weeklyCounts = {
      dsa_solved: new Set(weeklySubs.filter((s) => s.module === 'dsa').map((s) => s.challengeId)).size,
      system_design_completed: new Set(weeklySubs.filter((s) => s.module === 'system_design').map((s) => s.challengeId)).size,
      security_completed: new Set(weeklySubs.filter((s) => s.module === 'security').map((s) => s.challengeId)).size,
      interviews_completed: userInterviews.filter(
        (i) => i.status === 'completed' && i.createdAt >= sevenDaysAgo,
      ).length,
    };

    const weeklyMissions = WEEKLY_MISSIONS.map((m) => {
      const current = weeklyCounts[m.metricKey];
      return {
        ...m,
        current: Math.min(current, m.target),
        completed: current >= m.target,
      };
    });

    const readiness = await computeEngineeringReadiness(userId);
    const levelInfo = getLevelForXp(user.totalXp);

    // Skill tree status: unlocked ONLY if prerequisites are completed (never by XP!)
    const explicitlyCompletedNodes = new Set(userSkills.filter((s) => s.status === 'completed').map((s) => s.nodeId));
    const allCompletedChallenges = new Set([
      ...solvedDsaIds,
      ...completedSdIds,
      ...completedSecIds,
      ...completedPsIds,
      ...completedCsIds,
      ...completedDbgIds,
    ]);

    const skillTreeStatus = SKILL_TREE_NODES.map((node) => {
      const prereqsMet = node.prerequisites.every((pid) => {
        const prereqNode = SKILL_TREE_NODES.find((n) => n.id === pid);
        return (
          explicitlyCompletedNodes.has(pid) ||
          (prereqNode ? prereqNode.requiredChallengeIds.every((cid) => allCompletedChallenges.has(cid)) : false)
        );
      });
      const completed =
        explicitlyCompletedNodes.has(node.id) ||
        node.requiredChallengeIds.every((cid) => allCompletedChallenges.has(cid));
      return {
        ...node,
        status: completed ? ('completed' as const) : prereqsMet ? ('unlocked' as const) : ('locked' as const),
      };
    });

    return {
      user: {
        id: user.id,
        uid: user.uid,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        codingExperience: user.codingExperience,
        preferredLanguage: user.preferredLanguage,
        engineeringLevel: user.engineeringLevel,
        learningGoals: user.learningGoals ?? [],
        focusAreas: user.focusAreas ?? [],
        onboardingCompleted: user.onboardingCompleted,
        isPublicProfile: user.isPublicProfile,
        totalXp: user.totalXp,
        currentLevel: levelInfo.current.level,
        rankTitle: levelInfo.current.title,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        lastActiveDate: user.lastActiveDate,
        createdAt: user.createdAt,
      },
      levelInfo,
      stats: {
        totalXp: user.totalXp,
        problemsSolved: solvedDsaIds.length,
        challengesCompleted:
          solvedDsaIds.length +
          completedSdIds.length +
          completedSecIds.length +
          completedPsIds.length +
          completedCsIds.length +
          completedDbgIds.length +
          completedBossIds.length,
        badgesCollected: userBadges.length,
        interviewsCompleted: completedInterviewsCount,
      },
      readiness,
      dailyQuests: todaysQuests.map((q) => ({
        ...q,
        completed: completedQuestIds.has(q.id),
      })),
      weeklyMissions,
      completedIds: {
        dsa: solvedDsaIds,
        system_design: completedSdIds,
        security: completedSecIds,
        problem_solving: completedPsIds,
        cs_fundamentals: completedCsIds,
        debugging: completedDbgIds,
        boss_battle: completedBossIds,
      },
      achievements: ACHIEVEMENTS.map((a) => {
        const unlocked = userBadges.find((b) => b.badgeId === a.id);
        let progress = 0;
        if (a.id === 'first_commit' || a.id === 'algorithm_ninja') progress = solvedDsaIds.length;
        else if (a.id === 'bug_hunter') progress = completedDbgIds.length + completedSecIds.length;
        else if (a.id === 'architects_mind') progress = completedSdIds.length;
        else if (a.id === 'security_guardian') progress = completedSecIds.length;
        else if (a.id === 'consistency_king') progress = user.longestStreak;
        else if (a.id === 'debugging_detective') progress = completedDbgIds.length;
        else if (a.id === 'interview_ready') {
          progress = new Set(userInterviews.filter((i) => i.status === 'completed').map((i) => i.category)).size;
        } else if (a.id === 'grand_engineer') progress = levelInfo.current.level;

        return {
          ...a,
          unlocked: Boolean(unlocked),
          unlockedAt: unlocked?.unlockedAt ?? null,
          progress: Math.min(progress, a.targetCount),
        };
      }),
      activityLogs: userActivity,
      skillTree: skillTreeStatus,
      bookmarks: userBookmarks.map((b) => b.challengeId),
      recentSubmissions: userSubs.slice(0, 15),
      savedDiagrams: userDiagrams,
      interviewSessions: userInterviews,
      recentXp,
    };
  } catch (error) {
    console.error('Failed to build user dashboard payload:', error);
    throw new Error('Failed to load engineering dashboard.', { cause: error });
  }
}

export async function getLeaderboardPayload(
  scope: 'weekly' | 'monthly' | 'global' | 'friends',
  currentUserId?: number,
) {
  try {
    const dbUsers = await db.select().from(users).where(eq(users.isPublicProfile, true));
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 7);
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);

    const recentTx =
      scope === 'weekly'
        ? await db.select().from(xpTransactions).where(gte(xpTransactions.createdAt, sevenDaysAgo))
        : scope === 'monthly'
          ? await db.select().from(xpTransactions).where(gte(xpTransactions.createdAt, thirtyDaysAgo))
          : [];

    const txSumByUser = new Map<number, number>();
    for (const tx of recentTx) {
      txSumByUser.set(tx.userId, (txSumByUser.get(tx.userId) ?? 0) + tx.xpAmount);
    }

    const realEntries = dbUsers.map((u) => {
      const lvl = getLevelForXp(u.totalXp);
      const xp =
        scope === 'weekly' || scope === 'monthly' ? (txSumByUser.get(u.id) ?? 0) : u.totalXp;
      return {
        username: u.username,
        displayName: u.displayName,
        avatarUrl: u.avatarUrl || '',
        xp,
        totalXp: u.totalXp,
        level: lvl.current.level,
        rankTitle: lvl.current.title,
        streak: u.currentStreak,
        isSeededDemo: u.isSeededDemo,
        isCurrentUser: currentUserId === u.id,
      };
    });

    const demoEntries = SEEDED_DEMO_LEADERBOARD.filter((d) =>
      scope === 'friends' ? d.isFriend : true,
    ).map((d) => {
      const lvl = getLevelForXp(d.totalXp);
      const xp =
        scope === 'weekly' ? d.weeklyXp : scope === 'monthly' ? d.monthlyXp : d.totalXp;
      return {
        username: d.username,
        displayName: d.displayName,
        avatarUrl: d.avatarUrl,
        xp,
        totalXp: d.totalXp,
        level: lvl.current.level,
        rankTitle: lvl.current.title,
        streak: d.currentStreak,
        isSeededDemo: true,
        isCurrentUser: false,
      };
    });

    const combined = [...realEntries, ...demoEntries].sort((a, b) => b.xp - a.xp || b.totalXp - a.totalXp);
    return combined.map((entry, idx) => ({
      rank: idx + 1,
      ...entry,
    }));
  } catch (error) {
    console.error('Failed to query leaderboard:', error);
    throw new Error('Could not load leaderboard rankings.', { cause: error });
  }
}

export async function getPublicProfileByUsername(username: string) {
  try {
    const clean = username.trim().toLowerCase();
    const [u] = await db
      .select()
      .from(users)
      .where(and(eq(users.username, clean), eq(users.isPublicProfile, true)))
      .limit(1);

    if (!u) {
      const demo = SEEDED_DEMO_LEADERBOARD.find((d) => d.username === clean);
      if (!demo) return null;
      const lvl = getLevelForXp(demo.totalXp);
      return {
        username: demo.username,
        displayName: demo.displayName,
        avatarUrl: demo.avatarUrl,
        bio: 'Seeded demonstration engineer profile on DevForge.',
        preferredLanguage: 'TypeScript',
        engineeringLevel: 'Senior Track',
        totalXp: demo.totalXp,
        currentLevel: lvl.current.level,
        rankTitle: lvl.current.title,
        currentStreak: demo.currentStreak,
        longestStreak: demo.currentStreak + 4,
        isSeededDemo: true,
        readinessScore: demo.readinessScore,
        badges: ['First Commit', "Architect's Mind", 'Security Guardian'],
        completedChallenges: 18,
      };
    }

    const [badges, subs, readiness] = await Promise.all([
      db.select().from(userAchievements).where(eq(userAchievements.userId, u.id)),
      db.select().from(submissions).where(eq(submissions.userId, u.id)),
      computeEngineeringReadiness(u.id),
    ]);

    const lvl = getLevelForXp(u.totalXp);
    const uniqueCompleted = new Set(
      subs.filter((s) => s.status === 'passed' || s.score >= 65).map((s) => `${s.module}:${s.challengeId}`),
    ).size;

    // Strictly return public non-PII profile fields (never expose email or uid)
    return {
      username: u.username,
      displayName: u.displayName,
      avatarUrl: u.avatarUrl || '',
      bio: u.bio || '',
      preferredLanguage: u.preferredLanguage || 'TypeScript',
      engineeringLevel: u.engineeringLevel || 'Student',
      totalXp: u.totalXp,
      currentLevel: lvl.current.level,
      rankTitle: lvl.current.title,
      currentStreak: u.currentStreak,
      longestStreak: u.longestStreak,
      isSeededDemo: u.isSeededDemo,
      readinessScore: readiness.overall,
      skills: readiness.skills,
      badges: badges
        .map((b) => ACHIEVEMENTS.find((a) => a.id === b.badgeId)?.name)
        .filter((x): x is string => Boolean(x)),
      completedChallenges: uniqueCompleted,
    };
  } catch (error) {
    console.error('Failed to load public profile:', error);
    throw new Error('Could not load developer profile.', { cause: error });
  }
}

export { DAILY_QUEST_POOL, BOSS_BATTLES };
