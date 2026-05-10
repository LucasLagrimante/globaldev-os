import { integer, pgTable, text } from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  targetRole: text('target_role'),
  targetMarket: text('target_market'),
  targetLanguageLevel: text('target_language_level'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const activityLogs = pgTable('activity_logs', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull(),
  activityDate: text('activity_date').notNull(),
  activityType: text('activity_type').notNull(),
  module: text('module').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  xp: integer('xp').notNull().default(0),
  durationMinutes: integer('duration_minutes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const weeklyCheckpoints = pgTable('weekly_checkpoints', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull(),
  weekStart: text('week_start').notNull(),
  weekEnd: text('week_end').notNull(),
  privateClassesScore: integer('private_classes_score').notNull().default(0),
  groupClassesScore: integer('group_classes_score').notNull().default(0),
  platformScore: integer('platform_score').notNull().default(0),
  speakingScore: integer('speaking_score').notNull().default(0),
  writingScore: integer('writing_score').notNull().default(0),
  technicalContentScore: integer('technical_content_score').notNull().default(0),
  correctionReviewScore: integer('correction_review_score').notNull().default(0),
  linkedinScore: integer('linkedin_score').notNull().default(0),
  interviewScore: integer('interview_score').notNull().default(0),
  totalScore: integer('total_score').notNull().default(0),
  reviewNotes: text('review_notes'),
  nextWeekPriorities: text('next_week_priorities'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const linkedinSnapshots = pgTable('linkedin_snapshots', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull(),
  snapshotDate: text('snapshot_date').notNull(),
  profileLanguage: text('profile_language'),
  headlineScore: integer('headline_score').notNull().default(0),
  aboutScore: integer('about_score').notNull().default(0),
  experienceScore: integer('experience_score').notNull().default(0),
  skillsScore: integer('skills_score').notNull().default(0),
  portfolioScore: integer('portfolio_score').notNull().default(0),
  recruiterReadinessScore: integer('recruiter_readiness_score').notNull().default(0),
  profileViews: integer('profile_views'),
  searchAppearances: integer('search_appearances'),
  connectionsCount: integer('connections_count'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const linkedinActions = pgTable('linkedin_actions', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull(),
  actionType: text('action_type').notNull(),
  description: text('description').notNull(),
  status: text('status').notNull(),
  scheduledFor: text('scheduled_for'),
  completedAt: text('completed_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const evidenceItems = pgTable('evidence_items', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull(),
  evidenceType: text('evidence_type').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  evidenceDate: text('evidence_date').notNull(),
  fileUrl: text('file_url'),
  externalUrl: text('external_url'),
  relatedModule: text('related_module'),
  tags: text('tags'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const schema = {
  profiles,
  activityLogs,
  weeklyCheckpoints,
  linkedinSnapshots,
  linkedinActions,
  evidenceItems,
  settings
};
