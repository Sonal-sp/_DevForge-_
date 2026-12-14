import type { DailyQuestDef, DeveloperLevel, SkillTreeNodeDef } from '../data/gamification';

export type AppRoute =
  | 'landing'
  | 'dashboard'
  | 'roadmap'
  | 'dsa'
  | 'system-design'
  | 'security'
  | 'problem-solving'
  | 'cs-fundamentals'
  | 'debugging'
  | 'skill-tree'
  | 'boss-battles'
  | 'interviewer'
  | 'readiness'
  | 'achievements'
  | 'leaderboard'
  | 'profile';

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

export interface UserProfileData {
  id: number;
  uid: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  codingExperience: string | null;
  preferredLanguage: string | null;
  engineeringLevel: string | null;
  learningGoals: string[];
  focusAreas: string[];
  onboardingCompleted: boolean;
  isPublicProfile: boolean;
  totalXp: number;
  currentLevel: number;
  rankTitle: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  createdAt: string;
}

export interface DashboardPayload {
  user: UserProfileData;
  levelInfo: {
    current: DeveloperLevel;
    next: DeveloperLevel | null;
    progressPercent: number;
    xpIntoLevel: number;
    xpNeededForNext: number;
  };
  stats: {
    totalXp: number;
    problemsSolved: number;
    challengesCompleted: number;
    badgesCollected: number;
    interviewsCompleted: number;
  };
  readiness: {
    overall: number;
    interviewAvg: number;
    interviewsCompleted: number;
    skills: Array<{ key: string; label: string; score: number }>;
    strengths: Array<{ key: string; label: string; score: number }>;
    weaknesses: Array<{ key: string; label: string; score: number }>;
    recommendations: Array<{ area: string; action: string; route: string }>;
  };
  dailyQuests: Array<DailyQuestDef & { completed: boolean }>;
  weeklyMissions: Array<{
    id: string;
    title: string;
    description: string;
    metricKey: string;
    target: number;
    current: number;
    xpReward: number;
    completed: boolean;
  }>;
  completedIds: {
    dsa: string[];
    system_design: string[];
    security: string[];
    problem_solving: string[];
    cs_fundamentals: string[];
    debugging: string[];
    boss_battle: string[];
  };
  achievements: Array<{
    id: string;
    name: string;
    description: string;
    category: string;
    requirementText: string;
    targetCount: number;
    unlocked: boolean;
    unlockedAt: string | null;
    progress: number;
  }>;
  activityLogs: Array<{
    id: number;
    activityDate: string;
    count: number;
    xpEarned: number;
  }>;
  skillTree: Array<SkillTreeNodeDef & { status: 'locked' | 'unlocked' | 'completed' }>;
  bookmarks: string[];
  recentSubmissions: Array<{
    id: number;
    module: string;
    challengeId: string;
    status: string;
    score: number;
    language: string | null;
    createdAt: string;
  }>;
  savedDiagrams: Array<{
    id: number;
    challengeId: string;
    title: string;
    nodes: unknown[];
    edges: unknown[];
    notes: string | null;
    evaluation: Record<string, unknown> | null;
    score: number | null;
    updatedAt: string;
  }>;
  interviewSessions: Array<{
    id: number;
    category: string;
    status: string;
    messages: Array<{ role: 'interviewer' | 'candidate'; content: string; timestamp: string }>;
    evaluation: Record<string, unknown> | null;
    overallScore: number | null;
    createdAt: string;
    completedAt: string | null;
  }>;
  recentXp: Array<{
    id: number;
    sourceType: string;
    xpAmount: number;
    description: string;
    createdAt: string;
  }>;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  xp: number;
  totalXp: number;
  level: number;
  rankTitle: string;
  streak: number;
  isSeededDemo: boolean;
  isCurrentUser: boolean;
}
