import { describe, expect, it } from 'vitest';
import { getLastNDays, toDateKey } from './date';
import { calculateCurrentStreak, calculateDashboardMetrics, getHeatmapIntensity } from './scoring';
import type { ActivityLog } from './types';

const baseLog: ActivityLog = {
  id: 'activity-1',
  profileId: 'profile-1',
  activityDate: '2026-05-10',
  activityType: 'speaking_solo',
  module: 'speaking',
  title: 'Tell me about yourself',
  description: null,
  xp: 2,
  durationMinutes: 8,
  createdAt: '2026-05-10T12:00:00.000Z',
  updatedAt: '2026-05-10T12:00:00.000Z'
};

describe('scoring', () => {
  it('maps heatmap intensity by XP bands', () => {
    expect(getHeatmapIntensity(0)).toBe(0);
    expect(getHeatmapIntensity(2)).toBe(1);
    expect(getHeatmapIntensity(5)).toBe(2);
    expect(getHeatmapIntensity(9)).toBe(3);
    expect(getHeatmapIntensity(10)).toBe(4);
  });

  it('calculates current streak from today backwards', () => {
    const today = new Date(2026, 4, 10, 12);
    const logs: ActivityLog[] = [0, -1, -2].map((offset) => ({
      ...baseLog,
      id: `activity-${offset}`,
      activityDate: toDateKey(new Date(2026, 4, 10 + offset, 12))
    }));

    expect(calculateCurrentStreak(logs, today)).toBe(3);
  });

  it('keeps dashboard scores in the 0-100 range', () => {
    const metrics = calculateDashboardMetrics({
      logs: [baseLog],
      checkpoints: [],
      linkedinChecklistProgress: 0.5,
      today: new Date(2026, 4, 10, 12)
    });

    expect(metrics.internationalReadinessScore).toBeGreaterThanOrEqual(0);
    expect(metrics.internationalReadinessScore).toBeLessThanOrEqual(100);
  });
});

describe('dates', () => {
  it('returns a contiguous list of local date keys', () => {
    expect(getLastNDays(3, new Date(2026, 4, 10, 12))).toEqual(['2026-05-08', '2026-05-09', '2026-05-10']);
  });
});
