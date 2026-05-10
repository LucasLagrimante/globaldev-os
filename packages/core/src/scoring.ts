import { ACTIVITY_TYPES } from './constants';
import { addDays, endOfWeek, getLastNDays, startOfWeek, toDateKey } from './date';
import type {
  ActivityLog,
  ActivityModule,
  ActivityType,
  ActivityTypeMeta,
  DashboardMetrics,
  LinkedInSnapshot,
  WeeklyCheckpoint
} from './types';

export function getActivityTypeMeta(type: ActivityType): ActivityTypeMeta {
  const meta = ACTIVITY_TYPES.find((activityType) => activityType.type === type);

  if (!meta) {
    throw new Error(`Unknown activity type: ${type}`);
  }

  return meta;
}

export function getDefaultXpForActivity(type: ActivityType): number {
  return getActivityTypeMeta(type).xp;
}

export function buildDailyXpMap(logs: ActivityLog[]): Record<string, number> {
  return logs.reduce<Record<string, number>>((acc, log) => {
    acc[log.activityDate] = (acc[log.activityDate] ?? 0) + log.xp;
    return acc;
  }, {});
}

export function calculateXpForDate(logs: ActivityLog[], dateKey: string): number {
  return logs
    .filter((log) => log.activityDate === dateKey)
    .reduce((total, log) => total + log.xp, 0);
}

export function calculateXpInRange(logs: ActivityLog[], startKey: string, endKey: string): number {
  return logs
    .filter((log) => log.activityDate >= startKey && log.activityDate <= endKey)
    .reduce((total, log) => total + log.xp, 0);
}

export function calculateWeeklyXp(logs: ActivityLog[], today = new Date()): number {
  return calculateXpInRange(logs, toDateKey(startOfWeek(today)), toDateKey(endOfWeek(today)));
}

export function calculateMonthlyXp(logs: ActivityLog[], today = new Date()): number {
  const currentMonth = toDateKey(today).slice(0, 7);
  return logs
    .filter((log) => log.activityDate.startsWith(currentMonth))
    .reduce((total, log) => total + log.xp, 0);
}

export function calculateCurrentStreak(logs: ActivityLog[], today = new Date()): number {
  const dailyXp = buildDailyXpMap(logs);
  let streak = 0;
  let cursor = new Date(today);

  while (dailyXp[toDateKey(cursor)] > 0) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function calculateActiveDays(logs: ActivityLog[], days: number, today = new Date()): number {
  const dateKeys = getLastNDays(days, today);
  const activeDates = new Set(logs.filter((log) => dateKeys.includes(log.activityDate)).map((log) => log.activityDate));
  return activeDates.size;
}

export function getHeatmapIntensity(xp: number): 0 | 1 | 2 | 3 | 4 {
  if (xp <= 0) return 0;
  if (xp <= 2) return 1;
  if (xp <= 5) return 2;
  if (xp <= 9) return 3;
  return 4;
}

export function calculateWeeklyCheckpointTotal(checkpoint: Omit<WeeklyCheckpoint, 'totalScore'>): number {
  return [
    checkpoint.privateClassesScore,
    checkpoint.groupClassesScore,
    checkpoint.platformScore,
    checkpoint.speakingScore,
    checkpoint.writingScore,
    checkpoint.technicalContentScore,
    checkpoint.correctionReviewScore,
    checkpoint.linkedinScore,
    checkpoint.interviewScore
  ].reduce((total, score) => total + clampScore(score, 0, 5), 0);
}

export function classifyWeeklyScore(totalScore: number): string {
  if (totalScore >= 40) return 'Excelente';
  if (totalScore >= 32) return 'Bom';
  if (totalScore >= 24) return 'Aceitavel';
  if (totalScore >= 16) return 'Fraco';
  return 'Plano falhou';
}

export function calculateLinkedInScore(snapshot?: LinkedInSnapshot | null, checklistProgress = 0): number {
  if (!snapshot) {
    return Math.round(checklistProgress * 55);
  }

  const profileQuality = average([
    snapshot.headlineScore,
    snapshot.aboutScore,
    snapshot.experienceScore,
    snapshot.skillsScore,
    snapshot.portfolioScore
  ]);
  const englishPositioning = snapshot.profileLanguage?.toLowerCase().includes('english') ? 100 : 55;
  const contentActivity = Math.min(100, checklistProgress * 100);
  const networkingActivity = Math.min(100, ((snapshot.connectionsCount ?? 0) / 500) * 100);
  const recruiterResponse = Math.min(100, ((snapshot.profileViews ?? 0) + (snapshot.searchAppearances ?? 0)) / 3);

  return Math.round(
    profileQuality * 0.4 +
      englishPositioning * 0.2 +
      contentActivity * 0.2 +
      networkingActivity * 0.1 +
      recruiterResponse * 0.1
  );
}

export function calculateModuleScore(logs: ActivityLog[], modules: ActivityModule[], days = 30, today = new Date()): number {
  const dateKeys = getLastNDays(days, today);
  const xp = logs
    .filter((log) => dateKeys.includes(log.activityDate) && modules.includes(log.module))
    .reduce((total, log) => total + log.xp, 0);

  return Math.min(100, Math.round((xp / 45) * 100));
}

export function calculateDashboardMetrics(params: {
  logs: ActivityLog[];
  checkpoints: WeeklyCheckpoint[];
  latestLinkedInSnapshot?: LinkedInSnapshot | null;
  linkedinChecklistProgress?: number;
  today?: Date;
}): DashboardMetrics {
  const today = params.today ?? new Date();
  const logs = params.logs;
  const latestCheckpoint = params.checkpoints[0];
  const checkpointRatio = latestCheckpoint ? latestCheckpoint.totalScore / 45 : 0;

  const englishActivityScore = calculateModuleScore(
    logs,
    ['english', 'speaking', 'writing', 'listening', 'reading', 'corrections'],
    30,
    today
  );
  const englishScore = Math.round(englishActivityScore * 0.75 + checkpointRatio * 100 * 0.25);
  const linkedInScore = calculateLinkedInScore(params.latestLinkedInSnapshot, params.linkedinChecklistProgress ?? 0);
  const interviewScore = calculateModuleScore(logs, ['interviews'], 45, today);
  const portfolioScore = calculateModuleScore(logs, ['portfolio', 'resume'], 45, today);
  const applicationScore = calculateModuleScore(logs, ['applications', 'networking'], 45, today);
  const internationalReadinessScore = Math.round(
    englishScore * 0.35 +
      interviewScore * 0.2 +
      linkedInScore * 0.2 +
      portfolioScore * 0.15 +
      applicationScore * 0.1
  );

  return {
    internationalReadinessScore,
    englishScore,
    linkedinScore: linkedInScore,
    interviewScore,
    portfolioScore,
    applicationScore,
    weeklyXp: calculateWeeklyXp(logs, today),
    monthlyXp: calculateMonthlyXp(logs, today),
    currentStreak: calculateCurrentStreak(logs, today),
    activeDaysLast30: calculateActiveDays(logs, 30, today),
    todayXp: calculateXpForDate(logs, toDateKey(today))
  };
}

function average(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((total, value) => total + clampScore(value, 0, 100), 0) / values.length;
}

function clampScore(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : 0));
}
