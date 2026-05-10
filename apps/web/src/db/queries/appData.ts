import { desc, eq } from 'drizzle-orm';
import {
  ACTIVITY_TYPES,
  LINKEDIN_CHECKLIST,
  calculateWeeklyCheckpointTotal,
  getActivityTypeMeta,
  toDateKey,
  type ActivityLog,
  type ActivityModule,
  type ActivityType,
  type EvidenceItem,
  type EvidenceType,
  type LinkedInAction,
  type LinkedInActionStatus,
  type LinkedInSnapshot,
  type Profile,
  type WeeklyCheckpoint
} from '@globaldev-os/core';
import { getDatabase } from '../client';
import {
  activityLogs,
  evidenceItems,
  linkedinActions,
  linkedinSnapshots,
  profiles,
  settings,
  weeklyCheckpoints
} from '../schema';

const DEFAULT_PROFILE_ID = 'local-profile';
const LINKEDIN_CHECKLIST_KEY = 'linkedin-checklist';

export interface AppData {
  profile: Profile;
  activities: ActivityLog[];
  weeklyCheckpoints: WeeklyCheckpoint[];
  linkedinSnapshots: LinkedInSnapshot[];
  linkedinActions: LinkedInAction[];
  evidenceItems: EvidenceItem[];
  linkedinChecklist: Record<string, boolean>;
}

export interface NewActivityInput {
  activityDate: string;
  activityType: ActivityType;
  title: string;
  description?: string;
  durationMinutes?: number;
}

export interface NewCheckpointInput {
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
  reviewNotes?: string;
  nextWeekPriorities?: string;
}

export interface NewLinkedInSnapshotInput {
  snapshotDate: string;
  profileLanguage?: string;
  headlineScore: number;
  aboutScore: number;
  experienceScore: number;
  skillsScore: number;
  portfolioScore: number;
  recruiterReadinessScore: number;
  profileViews?: number;
  searchAppearances?: number;
  connectionsCount?: number;
  notes?: string;
}

export interface NewLinkedInActionInput {
  actionType: string;
  description: string;
  scheduledFor?: string;
}

export interface NewEvidenceInput {
  evidenceType: EvidenceType;
  title: string;
  description?: string;
  evidenceDate: string;
  fileUrl?: string;
  externalUrl?: string;
  relatedModule?: ActivityModule;
  tags?: string;
}

export async function loadAppData(): Promise<AppData> {
  const db = await getDatabase();
  const profile = await ensureDefaultProfile();

  const [activities, checkpointRows, snapshotRows, actionRows, evidenceRows, checklist] = await Promise.all([
    db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.profileId, profile.id))
      .orderBy(desc(activityLogs.activityDate), desc(activityLogs.createdAt)),
    db
      .select()
      .from(weeklyCheckpoints)
      .where(eq(weeklyCheckpoints.profileId, profile.id))
      .orderBy(desc(weeklyCheckpoints.weekStart)),
    db
      .select()
      .from(linkedinSnapshots)
      .where(eq(linkedinSnapshots.profileId, profile.id))
      .orderBy(desc(linkedinSnapshots.snapshotDate), desc(linkedinSnapshots.createdAt)),
    db
      .select()
      .from(linkedinActions)
      .where(eq(linkedinActions.profileId, profile.id))
      .orderBy(desc(linkedinActions.createdAt)),
    db
      .select()
      .from(evidenceItems)
      .where(eq(evidenceItems.profileId, profile.id))
      .orderBy(desc(evidenceItems.evidenceDate), desc(evidenceItems.createdAt)),
    loadLinkedInChecklist()
  ]);

  return {
    profile,
    activities: activities.map(toActivityLog),
    weeklyCheckpoints: checkpointRows.map(toWeeklyCheckpoint),
    linkedinSnapshots: snapshotRows.map(toLinkedInSnapshot),
    linkedinActions: actionRows.map(toLinkedInAction),
    evidenceItems: evidenceRows.map(toEvidenceItem),
    linkedinChecklist: checklist
  };
}

export async function updateProfile(input: Partial<Pick<Profile, 'name' | 'targetRole' | 'targetMarket' | 'targetLanguageLevel'>>): Promise<Profile> {
  const db = await getDatabase();
  const profile = await ensureDefaultProfile();
  const [updated] = await db
    .update(profiles)
    .set({
      name: input.name ?? profile.name,
      targetRole: input.targetRole ?? profile.targetRole,
      targetMarket: input.targetMarket ?? profile.targetMarket,
      targetLanguageLevel: input.targetLanguageLevel ?? profile.targetLanguageLevel,
      updatedAt: new Date().toISOString()
    })
    .where(eq(profiles.id, profile.id))
    .returning();

  return toProfile(updated);
}

export async function createActivity(input: NewActivityInput): Promise<ActivityLog> {
  const db = await getDatabase();
  const profile = await ensureDefaultProfile();
  const meta = getActivityTypeMeta(input.activityType);
  const now = new Date().toISOString();
  const [created] = await db
    .insert(activityLogs)
    .values({
      id: crypto.randomUUID(),
      profileId: profile.id,
      activityDate: input.activityDate,
      activityType: input.activityType,
      module: meta.module,
      title: input.title.trim(),
      description: emptyToNull(input.description),
      xp: meta.xp,
      durationMinutes: input.durationMinutes ?? null,
      createdAt: now,
      updatedAt: now
    })
    .returning();

  return toActivityLog(created);
}

export async function deleteActivity(id: string): Promise<void> {
  const db = await getDatabase();
  await db.delete(activityLogs).where(eq(activityLogs.id, id));
}

export async function createWeeklyCheckpoint(input: NewCheckpointInput): Promise<WeeklyCheckpoint> {
  const db = await getDatabase();
  const profile = await ensureDefaultProfile();
  const now = new Date().toISOString();
  const checkpointWithoutTotal = {
    id: crypto.randomUUID(),
    profileId: profile.id,
    weekStart: input.weekStart,
    weekEnd: input.weekEnd,
    privateClassesScore: input.privateClassesScore,
    groupClassesScore: input.groupClassesScore,
    platformScore: input.platformScore,
    speakingScore: input.speakingScore,
    writingScore: input.writingScore,
    technicalContentScore: input.technicalContentScore,
    correctionReviewScore: input.correctionReviewScore,
    linkedinScore: input.linkedinScore,
    interviewScore: input.interviewScore,
    reviewNotes: emptyToNull(input.reviewNotes),
    nextWeekPriorities: emptyToNull(input.nextWeekPriorities),
    createdAt: now,
    updatedAt: now
  };
  const totalScore = calculateWeeklyCheckpointTotal(checkpointWithoutTotal);
  const [created] = await db
    .insert(weeklyCheckpoints)
    .values({ ...checkpointWithoutTotal, totalScore })
    .returning();

  return toWeeklyCheckpoint(created);
}

export async function createLinkedInSnapshot(input: NewLinkedInSnapshotInput): Promise<LinkedInSnapshot> {
  const db = await getDatabase();
  const profile = await ensureDefaultProfile();
  const now = new Date().toISOString();
  const [created] = await db
    .insert(linkedinSnapshots)
    .values({
      id: crypto.randomUUID(),
      profileId: profile.id,
      snapshotDate: input.snapshotDate,
      profileLanguage: emptyToNull(input.profileLanguage),
      headlineScore: input.headlineScore,
      aboutScore: input.aboutScore,
      experienceScore: input.experienceScore,
      skillsScore: input.skillsScore,
      portfolioScore: input.portfolioScore,
      recruiterReadinessScore: input.recruiterReadinessScore,
      profileViews: input.profileViews ?? null,
      searchAppearances: input.searchAppearances ?? null,
      connectionsCount: input.connectionsCount ?? null,
      notes: emptyToNull(input.notes),
      createdAt: now,
      updatedAt: now
    })
    .returning();

  return toLinkedInSnapshot(created);
}

export async function createLinkedInAction(input: NewLinkedInActionInput): Promise<LinkedInAction> {
  const db = await getDatabase();
  const profile = await ensureDefaultProfile();
  const now = new Date().toISOString();
  const [created] = await db
    .insert(linkedinActions)
    .values({
      id: crypto.randomUUID(),
      profileId: profile.id,
      actionType: input.actionType,
      description: input.description.trim(),
      status: 'planned',
      scheduledFor: emptyToNull(input.scheduledFor),
      completedAt: null,
      createdAt: now,
      updatedAt: now
    })
    .returning();

  return toLinkedInAction(created);
}

export async function updateLinkedInActionStatus(id: string, status: LinkedInActionStatus): Promise<LinkedInAction> {
  const db = await getDatabase();
  const [updated] = await db
    .update(linkedinActions)
    .set({
      status,
      completedAt: status === 'completed' ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString()
    })
    .where(eq(linkedinActions.id, id))
    .returning();

  return toLinkedInAction(updated);
}

export async function createEvidence(input: NewEvidenceInput): Promise<EvidenceItem> {
  const db = await getDatabase();
  const profile = await ensureDefaultProfile();
  const now = new Date().toISOString();
  const [created] = await db
    .insert(evidenceItems)
    .values({
      id: crypto.randomUUID(),
      profileId: profile.id,
      evidenceType: input.evidenceType,
      title: input.title.trim(),
      description: emptyToNull(input.description),
      evidenceDate: input.evidenceDate,
      fileUrl: emptyToNull(input.fileUrl),
      externalUrl: emptyToNull(input.externalUrl),
      relatedModule: input.relatedModule ?? null,
      tags: emptyToNull(input.tags),
      createdAt: now,
      updatedAt: now
    })
    .returning();

  return toEvidenceItem(created);
}

export async function updateLinkedInChecklist(nextChecklist: Record<string, boolean>): Promise<Record<string, boolean>> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const normalized = createChecklistDefaults(nextChecklist);
  await db
    .insert(settings)
    .values({
      key: LINKEDIN_CHECKLIST_KEY,
      value: JSON.stringify(normalized),
      updatedAt: now
    })
    .onConflictDoUpdate({
      target: settings.key,
      set: {
        value: JSON.stringify(normalized),
        updatedAt: now
      }
    });

  return normalized;
}

async function ensureDefaultProfile(): Promise<Profile> {
  const db = await getDatabase();
  const [existing] = await db.select().from(profiles).limit(1);

  if (existing) {
    return toProfile(existing);
  }

  const now = new Date().toISOString();
  const [created] = await db
    .insert(profiles)
    .values({
      id: DEFAULT_PROFILE_ID,
      name: 'Global Developer',
      targetRole: 'Senior Frontend Engineer',
      targetMarket: 'Remote US/EU',
      targetLanguageLevel: 'B2 -> C1',
      createdAt: now,
      updatedAt: now
    })
    .returning();

  return toProfile(created);
}

async function loadLinkedInChecklist(): Promise<Record<string, boolean>> {
  const db = await getDatabase();
  const [row] = await db.select().from(settings).where(eq(settings.key, LINKEDIN_CHECKLIST_KEY)).limit(1);

  if (!row) {
    return createChecklistDefaults();
  }

  try {
    return createChecklistDefaults(JSON.parse(row.value) as Record<string, boolean>);
  } catch {
    return createChecklistDefaults();
  }
}

function createChecklistDefaults(overrides: Record<string, boolean> = {}): Record<string, boolean> {
  return Object.fromEntries(LINKEDIN_CHECKLIST.map((item) => [item, Boolean(overrides[item])]));
}

function toProfile(row: typeof profiles.$inferSelect): Profile {
  return {
    id: row.id,
    name: row.name,
    targetRole: row.targetRole,
    targetMarket: row.targetMarket,
    targetLanguageLevel: row.targetLanguageLevel,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function toActivityLog(row: typeof activityLogs.$inferSelect): ActivityLog {
  return {
    id: row.id,
    profileId: row.profileId,
    activityDate: row.activityDate,
    activityType: row.activityType as ActivityType,
    module: row.module as ActivityModule,
    title: row.title,
    description: row.description,
    xp: row.xp,
    durationMinutes: row.durationMinutes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function toWeeklyCheckpoint(row: typeof weeklyCheckpoints.$inferSelect): WeeklyCheckpoint {
  return {
    id: row.id,
    profileId: row.profileId,
    weekStart: row.weekStart,
    weekEnd: row.weekEnd,
    privateClassesScore: row.privateClassesScore,
    groupClassesScore: row.groupClassesScore,
    platformScore: row.platformScore,
    speakingScore: row.speakingScore,
    writingScore: row.writingScore,
    technicalContentScore: row.technicalContentScore,
    correctionReviewScore: row.correctionReviewScore,
    linkedinScore: row.linkedinScore,
    interviewScore: row.interviewScore,
    totalScore: row.totalScore,
    reviewNotes: row.reviewNotes,
    nextWeekPriorities: row.nextWeekPriorities,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function toLinkedInSnapshot(row: typeof linkedinSnapshots.$inferSelect): LinkedInSnapshot {
  return {
    id: row.id,
    profileId: row.profileId,
    snapshotDate: row.snapshotDate,
    profileLanguage: row.profileLanguage,
    headlineScore: row.headlineScore,
    aboutScore: row.aboutScore,
    experienceScore: row.experienceScore,
    skillsScore: row.skillsScore,
    portfolioScore: row.portfolioScore,
    recruiterReadinessScore: row.recruiterReadinessScore,
    profileViews: row.profileViews,
    searchAppearances: row.searchAppearances,
    connectionsCount: row.connectionsCount,
    notes: row.notes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function toLinkedInAction(row: typeof linkedinActions.$inferSelect): LinkedInAction {
  return {
    id: row.id,
    profileId: row.profileId,
    actionType: row.actionType,
    description: row.description,
    status: row.status as LinkedInActionStatus,
    scheduledFor: row.scheduledFor,
    completedAt: row.completedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function toEvidenceItem(row: typeof evidenceItems.$inferSelect): EvidenceItem {
  return {
    id: row.id,
    profileId: row.profileId,
    evidenceType: row.evidenceType as EvidenceType,
    title: row.title,
    description: row.description,
    evidenceDate: row.evidenceDate,
    fileUrl: row.fileUrl,
    externalUrl: row.externalUrl,
    relatedModule: row.relatedModule as ActivityModule | null,
    tags: row.tags,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function emptyToNull(value?: string): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function createDefaultActivityInput(type: ActivityType): NewActivityInput {
  const meta = ACTIVITY_TYPES.find((activityType) => activityType.type === type) ?? ACTIVITY_TYPES[0];

  return {
    activityDate: toDateKey(),
    activityType: meta.type,
    title: meta.shortLabel,
    description: meta.description,
    durationMinutes: undefined
  };
}
