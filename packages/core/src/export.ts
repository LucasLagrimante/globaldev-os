import { ACTIVITY_TYPES } from './constants';
import { formatReadableDate, toDateKey } from './date';
import { calculateDashboardMetrics } from './scoring';
import type { ActivityLog, EvidenceItem, LinkedInSnapshot, WeeklyCheckpoint } from './types';

export interface ExportSnapshot {
  exportedAt: string;
  profileName: string;
  activities: ActivityLog[];
  weeklyCheckpoints: WeeklyCheckpoint[];
  linkedinSnapshots: LinkedInSnapshot[];
  evidenceItems: EvidenceItem[];
  linkedinChecklist: Record<string, boolean>;
}

export function createMarkdownReport(snapshot: ExportSnapshot): string {
  const latestLinkedInSnapshot = snapshot.linkedinSnapshots[0] ?? null;
  const checklistValues = Object.values(snapshot.linkedinChecklist);
  const checklistProgress =
    checklistValues.length === 0 ? 0 : checklistValues.filter(Boolean).length / checklistValues.length;
  const metrics = calculateDashboardMetrics({
    logs: snapshot.activities,
    checkpoints: snapshot.weeklyCheckpoints,
    latestLinkedInSnapshot,
    linkedinChecklistProgress: checklistProgress
  });
  const recentActivities = snapshot.activities.slice(0, 12);
  const recentEvidence = snapshot.evidenceItems.slice(0, 8);

  return [
    `# GlobalDev OS Report - ${snapshot.profileName}`,
    '',
    `Exported at: ${snapshot.exportedAt}`,
    '',
    '## Dashboard',
    '',
    `- International Readiness Score: ${metrics.internationalReadinessScore}/100`,
    `- English Score: ${metrics.englishScore}/100`,
    `- LinkedIn Score: ${metrics.linkedinScore}/100`,
    `- Interview Score: ${metrics.interviewScore}/100`,
    `- Portfolio Score: ${metrics.portfolioScore}/100`,
    `- Weekly XP: ${metrics.weeklyXp}`,
    `- Current streak: ${metrics.currentStreak} day(s)`,
    '',
    '## Recent Activities',
    '',
    ...toMarkdownList(
      recentActivities.map((activity) => {
        const meta = ACTIVITY_TYPES.find((item) => item.type === activity.activityType);
        return `${formatReadableDate(activity.activityDate)} - ${meta?.shortLabel ?? activity.activityType} - ${activity.title} (+${activity.xp} XP)`;
      })
    ),
    '',
    '## Weekly Checkpoints',
    '',
    ...toMarkdownList(
      snapshot.weeklyCheckpoints.slice(0, 6).map((checkpoint) => {
        return `${checkpoint.weekStart} to ${checkpoint.weekEnd} - ${checkpoint.totalScore}/45 - ${checkpoint.nextWeekPriorities ?? 'No priorities recorded'}`;
      })
    ),
    '',
    '## Evidence',
    '',
    ...toMarkdownList(
      recentEvidence.map((evidence) => {
        return `${formatReadableDate(evidence.evidenceDate)} - ${evidence.title} (${evidence.evidenceType})`;
      })
    ),
    '',
    `Report date key: ${toDateKey(new Date(snapshot.exportedAt))}`,
    ''
  ].join('\n');
}

function toMarkdownList(items: string[]): string[] {
  if (items.length === 0) {
    return ['- No records yet.'];
  }

  return items.map((item) => `- ${item}`);
}
