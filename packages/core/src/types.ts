export type ActivityModule =
  | 'english'
  | 'speaking'
  | 'writing'
  | 'listening'
  | 'reading'
  | 'linkedin'
  | 'interviews'
  | 'applications'
  | 'portfolio'
  | 'resume'
  | 'networking'
  | 'corrections';

export type ActivityType =
  | 'private_class'
  | 'group_class'
  | 'speaking_solo'
  | 'writing_task'
  | 'listening'
  | 'reading'
  | 'linkedin_action'
  | 'interview_practice'
  | 'job_application'
  | 'correction_review'
  | 'portfolio_update'
  | 'resume_update'
  | 'networking_action';

export type LinkedInActionStatus = 'planned' | 'completed' | 'skipped';

export type EvidenceType =
  | 'recording'
  | 'technical_text'
  | 'published_post'
  | 'readme'
  | 'resume'
  | 'linkedin_snapshot'
  | 'interview_answer'
  | 'portfolio_case'
  | 'other';

export interface ActivityTypeMeta {
  type: ActivityType;
  label: string;
  shortLabel: string;
  xp: number;
  module: ActivityModule;
  description: string;
}

export interface Profile {
  id: string;
  name: string;
  targetRole?: string | null;
  targetMarket?: string | null;
  targetLanguageLevel?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  profileId: string;
  activityDate: string;
  activityType: ActivityType;
  module: ActivityModule;
  title: string;
  description?: string | null;
  xp: number;
  durationMinutes?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyCheckpoint {
  id: string;
  profileId: string;
  weekStart: string;
  weekEnd: string;
  privateClassesScore: number;
  groupClassesScore: number;
  platformScore: number;
  speakingScore: number;
  writingScore: number;
  technicalContentScore: number;
  correctionReviewScore: number;
  linkedinScore: number;
  interviewScore: number;
  totalScore: number;
  reviewNotes?: string | null;
  nextWeekPriorities?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LinkedInSnapshot {
  id: string;
  profileId: string;
  snapshotDate: string;
  profileLanguage?: string | null;
  headlineScore: number;
  aboutScore: number;
  experienceScore: number;
  skillsScore: number;
  portfolioScore: number;
  recruiterReadinessScore: number;
  profileViews?: number | null;
  searchAppearances?: number | null;
  connectionsCount?: number | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LinkedInAction {
  id: string;
  profileId: string;
  actionType: string;
  description: string;
  status: LinkedInActionStatus;
  scheduledFor?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceItem {
  id: string;
  profileId: string;
  evidenceType: EvidenceType;
  title: string;
  description?: string | null;
  evidenceDate: string;
  fileUrl?: string | null;
  externalUrl?: string | null;
  relatedModule?: ActivityModule | null;
  tags?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardMetrics {
  internationalReadinessScore: number;
  englishScore: number;
  linkedinScore: number;
  interviewScore: number;
  portfolioScore: number;
  applicationScore: number;
  weeklyXp: number;
  monthlyXp: number;
  currentStreak: number;
  activeDaysLast30: number;
  todayXp: number;
}
