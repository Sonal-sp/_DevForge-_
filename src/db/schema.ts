import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  username: text('username').notNull().unique(),
  displayName: text('display_name').notNull(),
  avatarUrl: text('avatar_url'),
  bio: text('bio').default(''),
  codingExperience: text('coding_experience').default('1-2 years'),
  preferredLanguage: text('preferred_language').default('TypeScript'),
  engineeringLevel: text('engineering_level').default('Undergraduate CS'),
  learningGoals: jsonb('learning_goals').$type<string[]>().default([]),
  focusAreas: jsonb('focus_areas').$type<string[]>().default([]),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
  isPublicProfile: boolean('is_public_profile').notNull().default(true),
  totalXp: integer('total_xp').notNull().default(0),
  currentLevel: integer('current_level').notNull().default(1),
  currentStreak: integer('current_streak').notNull().default(0),
  longestStreak: integer('longest_streak').notNull().default(0),
  lastActiveDate: text('last_active_date'),
  isSeededDemo: boolean('is_seeded_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const xpTransactions = pgTable(
  'xp_transactions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    sourceType: text('source_type').notNull(),
    sourceKey: text('source_key').notNull(),
    xpAmount: integer('xp_amount').notNull(),
    description: text('description').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('xp_tx_user_source_idx').on(table.userId, table.sourceKey)],
);

export const submissions = pgTable('submissions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  module: text('module').notNull(), // dsa | system_design | security | problem_solving | cs_fundamentals | debugging | boss_battle
  challengeId: text('challenge_id').notNull(),
  status: text('status').notNull(), // passed | failed | evaluated
  score: integer('score').notNull().default(0), // 0..100 competency score
  codeOrAnswer: text('code_or_answer').default(''),
  language: text('language').default('JavaScript'),
  feedback: jsonb('feedback').$type<Record<string, unknown>>(),
  attempts: integer('attempts').notNull().default(1),
  timeTakenSeconds: integer('time_taken_seconds').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userAchievements = pgTable(
  'user_achievements',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    badgeId: text('badge_id').notNull(),
    unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_badge_unique_idx').on(table.userId, table.badgeId)],
);

export const skillProgress = pgTable(
  'skill_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    tree: text('tree').notNull(), // dsa | system_design | security
    nodeId: text('node_id').notNull(),
    status: text('status').notNull().default('completed'), // unlocked | completed
    completedAt: timestamp('completed_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('skill_progress_user_node_idx').on(table.userId, table.nodeId)],
);

export const activityLogs = pgTable(
  'activity_logs',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    activityDate: text('activity_date').notNull(), // YYYY-MM-DD
    count: integer('count').notNull().default(1),
    xpEarned: integer('xp_earned').notNull().default(0),
  },
  (table) => [uniqueIndex('activity_user_date_idx').on(table.userId, table.activityDate)],
);

export const architectureDiagrams = pgTable('architecture_diagrams', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  challengeId: text('challenge_id').notNull(),
  title: text('title').notNull(),
  nodes: jsonb('nodes').$type<unknown[]>().notNull().default([]),
  edges: jsonb('edges').$type<unknown[]>().notNull().default([]),
  notes: text('notes').default(''),
  evaluation: jsonb('evaluation').$type<Record<string, unknown>>(),
  score: integer('score'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const interviewSessions = pgTable('interview_sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  category: text('category').notNull(), // DSA | System Design | Cybersecurity | CS Fundamentals | Mixed Technical Interview
  status: text('status').notNull().default('active'), // active | completed
  messages: jsonb('messages')
    .$type<Array<{ role: 'interviewer' | 'candidate'; content: string; timestamp: string }>>()
    .notNull()
    .default([]),
  evaluation: jsonb('evaluation').$type<Record<string, unknown>>(),
  overallScore: integer('overall_score'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
});

export const bookmarks = pgTable(
  'bookmarks',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    module: text('module').notNull(),
    challengeId: text('challenge_id').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('bookmarks_user_challenge_idx').on(table.userId, table.challengeId)],
);

export const dailyQuestCompletions = pgTable(
  'daily_quest_completions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    questDate: text('quest_date').notNull(),
    questId: text('quest_id').notNull(),
    completedAt: timestamp('completed_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('daily_quest_user_date_id_idx').on(table.userId, table.questDate, table.questId),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  xpTransactions: many(xpTransactions),
  submissions: many(submissions),
  achievements: many(userAchievements),
  skillProgress: many(skillProgress),
  activityLogs: many(activityLogs),
  architectureDiagrams: many(architectureDiagrams),
  interviewSessions: many(interviewSessions),
  bookmarks: many(bookmarks),
  dailyQuestCompletions: many(dailyQuestCompletions),
}));
