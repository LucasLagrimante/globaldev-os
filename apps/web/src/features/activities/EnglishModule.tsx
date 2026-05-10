import { BookOpenCheck, Headphones, MessageCircle, PenLine, Repeat2 } from 'lucide-react';
import {
  ACTIVITY_TYPES,
  calculateModuleScore,
  formatReadableDate,
  getActivityTypeMeta,
  toDateKey,
  type ActivityType
} from '@globaldev-os/core';
import { EmptyState } from '../../components/EmptyState';
import { MetricCard } from '../../components/MetricCard';
import { ScoreBar } from '../../components/ScoreBar';
import { useGlobalDevStore } from '../../store/useGlobalDevStore';

const quickActions: Array<{ type: ActivityType; icon: typeof MessageCircle }> = [
  { type: 'private_class', icon: BookOpenCheck },
  { type: 'speaking_solo', icon: MessageCircle },
  { type: 'writing_task', icon: PenLine },
  { type: 'listening', icon: Headphones },
  { type: 'correction_review', icon: Repeat2 }
];

export function EnglishModule() {
  const { activities, addActivity } = useGlobalDevStore();
  const englishActivities = activities.filter((activity) =>
    ['english', 'speaking', 'writing', 'listening', 'reading', 'corrections'].includes(activity.module)
  );
  const speakingMinutes = englishActivities
    .filter((activity) => activity.module === 'speaking')
    .reduce((total, activity) => total + (activity.durationMinutes ?? 0), 0);
  const englishScore = calculateModuleScore(activities, ['english', 'speaking', 'writing', 'listening', 'reading', 'corrections']);

  return (
    <div className="view-stack">
      <header className="view-header">
        <div>
          <span className="eyebrow">english os</span>
          <h1>Technical English operating loop</h1>
        </div>
      </header>

      <div className="metric-grid">
        <MetricCard label="English Score" value={englishScore} detail="last 30 days" icon={BookOpenCheck} tone="green" />
        <MetricCard label="Speaking minutes" value={speakingMinutes} detail="recorded practice" icon={MessageCircle} tone="blue" />
        <MetricCard label="Writing tasks" value={englishActivities.filter((activity) => activity.module === 'writing').length} detail="texts tracked" icon={PenLine} tone="violet" />
        <MetricCard label="Corrections" value={englishActivities.filter((activity) => activity.module === 'corrections').length} detail="reviews logged" icon={Repeat2} tone="amber" />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel__header">
            <div>
              <span className="eyebrow">quick log</span>
              <h2>Today</h2>
            </div>
          </div>
          <div className="quick-action-grid">
            {quickActions.map((action) => {
              const meta = getActivityTypeMeta(action.type);
              const Icon = action.icon;

              return (
                <button
                  key={action.type}
                  type="button"
                  className="quick-action"
                  onClick={() =>
                    void addActivity({
                      activityDate: toDateKey(),
                      activityType: action.type,
                      title: meta.shortLabel,
                      description: meta.description
                    })
                  }
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{meta.label}</span>
                  <strong>+{meta.xp} XP</strong>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="panel__header">
            <div>
              <span className="eyebrow">skills</span>
              <h2>Practice Mix</h2>
            </div>
          </div>
          <div className="score-stack">
            <ScoreBar label="Speaking" value={calculateModuleScore(activities, ['speaking'])} />
            <ScoreBar label="Writing" value={calculateModuleScore(activities, ['writing'])} />
            <ScoreBar label="Listening" value={calculateModuleScore(activities, ['listening'])} />
            <ScoreBar label="Reading" value={calculateModuleScore(activities, ['reading'])} />
            <ScoreBar label="Corrections" value={calculateModuleScore(activities, ['corrections'])} />
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel__header">
          <div>
            <span className="eyebrow">recent</span>
            <h2>English Evidence</h2>
          </div>
        </div>
        {englishActivities.length === 0 ? (
          <EmptyState icon={BookOpenCheck} title="No English records" body="Add a class, speaking session or correction review." />
        ) : (
          <div className="activity-list">
            {englishActivities.slice(0, 10).map((activity) => (
              <article key={activity.id} className="activity-row">
                <div>
                  <strong>{activity.title}</strong>
                  <span>
                    {formatReadableDate(activity.activityDate)} / {ACTIVITY_TYPES.find((item) => item.type === activity.activityType)?.label}
                  </span>
                </div>
                <span className="xp-badge">+{activity.xp}</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
