import { useMemo, useState } from 'react';
import {
  MODULE_LABELS,
  buildDailyXpMap,
  formatReadableDate,
  getHeatmapIntensity,
  getLastNDays,
  type ActivityLog,
  type ActivityModule
} from '@globaldev-os/core';

type HeatmapFilter = ActivityModule | 'all';

interface ContributionHeatmapProps {
  activities: ActivityLog[];
}

const filters: HeatmapFilter[] = ['all', 'english', 'speaking', 'writing', 'linkedin', 'interviews', 'applications', 'portfolio'];

export function ContributionHeatmap({ activities }: ContributionHeatmapProps) {
  const [filter, setFilter] = useState<HeatmapFilter>('all');
  const days = useMemo(() => getLastNDays(365), []);
  const filteredActivities = useMemo(() => {
    return filter === 'all' ? activities : activities.filter((activity) => activity.module === filter);
  }, [activities, filter]);
  const xpByDay = useMemo(() => buildDailyXpMap(filteredActivities), [filteredActivities]);
  const totalXp = filteredActivities.reduce((total, activity) => total + activity.xp, 0);
  const activeDays = new Set(filteredActivities.map((activity) => activity.activityDate)).size;

  return (
    <section className="panel heatmap-panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">consistency</span>
          <h2>Contribution Heatmap</h2>
        </div>
        <div className="heatmap-summary">
          <strong>{totalXp} XP</strong>
          <span>{activeDays} active days</span>
        </div>
      </div>

      <div className="segmented-control" role="group" aria-label="Heatmap filter">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            className={filter === item ? 'is-active' : undefined}
            onClick={() => setFilter(item)}
          >
            {MODULE_LABELS[item]}
          </button>
        ))}
      </div>

      <div className="heatmap-scroll">
        <div className="heatmap-grid" aria-label="365 day XP heatmap">
          {days.map((day) => {
            const xp = xpByDay[day] ?? 0;
            const label = `${formatReadableDate(day)} - ${xp} XP`;

            return (
              <span
                key={day}
                className="heatmap-day"
                data-level={getHeatmapIntensity(xp)}
                title={label}
                aria-label={label}
              />
            );
          })}
        </div>
      </div>

      <div className="heatmap-legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className="heatmap-day" data-level={level} />
        ))}
        <span>More</span>
      </div>
    </section>
  );
}
