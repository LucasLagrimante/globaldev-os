import { useMemo, useState } from 'react';
import { CalendarPlus, Plus, Trash2 } from 'lucide-react';
import {
  ACTIVITY_TYPES,
  MODULE_LABELS,
  formatReadableDate,
  getActivityTypeMeta,
  toDateKey,
  type ActivityType
} from '@globaldev-os/core';
import { EmptyState } from '../../components/EmptyState';
import { useGlobalDevStore } from '../../store/useGlobalDevStore';

export function ActivityTracker() {
  const { activities, addActivity, removeActivity } = useGlobalDevStore();
  const [activityDate, setActivityDate] = useState(toDateKey());
  const [activityType, setActivityType] = useState<ActivityType>('speaking_solo');
  const [title, setTitle] = useState('Speaking practice');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const selectedMeta = getActivityTypeMeta(activityType);
  const groupedActivities = useMemo(() => activities.slice(0, 14), [activities]);

  return (
    <div className="view-stack">
      <header className="view-header">
        <div>
          <span className="eyebrow">activity tracker</span>
          <h1>Track evidence, not intention</h1>
        </div>
      </header>

      <div className="split-layout split-layout--form">
        <section className="panel">
          <div className="panel__header">
            <div>
              <span className="eyebrow">manual log</span>
              <h2>New Activity</h2>
            </div>
            <span className="xp-badge">+{selectedMeta.xp} XP</span>
          </div>

          <form
            className="form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              void addActivity({
                activityDate,
                activityType,
                title,
                description,
                durationMinutes: durationMinutes ? Number(durationMinutes) : undefined
              }).then(() => {
                setTitle(selectedMeta.shortLabel);
                setDescription('');
                setDurationMinutes('');
              });
            }}
          >
            <label>
              Date
              <input type="date" value={activityDate} onChange={(event) => setActivityDate(event.target.value)} required />
            </label>
            <label>
              Type
              <select
                value={activityType}
                onChange={(event) => {
                  const nextType = event.target.value as ActivityType;
                  const nextMeta = getActivityTypeMeta(nextType);
                  setActivityType(nextType);
                  setTitle(nextMeta.shortLabel);
                  setDescription(nextMeta.description);
                }}
              >
                {ACTIVITY_TYPES.map((activity) => (
                  <option key={activity.type} value={activity.type}>
                    {activity.label} (+{activity.xp})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Title
              <input value={title} onChange={(event) => setTitle(event.target.value)} required />
            </label>
            <label>
              Duration
              <input
                type="number"
                min="0"
                value={durationMinutes}
                onChange={(event) => setDurationMinutes(event.target.value)}
                placeholder="minutes"
              />
            </label>
            <label className="span-2">
              Notes
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} />
            </label>
            <button type="submit" className="primary-button">
              <Plus size={16} aria-hidden="true" />
              Add activity
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel__header">
            <div>
              <span className="eyebrow">recent</span>
              <h2>Activity Log</h2>
            </div>
          </div>

          {groupedActivities.length === 0 ? (
            <EmptyState icon={CalendarPlus} title="No records" body="Log your first activity to start the heatmap." />
          ) : (
            <div className="activity-list">
              {groupedActivities.map((activity) => (
                <article key={activity.id} className="activity-row">
                  <div>
                    <strong>{activity.title}</strong>
                    <span>
                      {formatReadableDate(activity.activityDate)} / {MODULE_LABELS[activity.module]} / +{activity.xp} XP
                    </span>
                  </div>
                  <button type="button" className="icon-button" onClick={() => void removeActivity(activity.id)} aria-label="Delete activity">
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
