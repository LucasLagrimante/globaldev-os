import { useMemo, useState } from 'react';
import { BadgeCheck, BriefcaseBusiness, Flame, Globe2, Languages, Linkedin, Mic, Target } from 'lucide-react';
import {
  calculateDashboardMetrics,
  formatReadableDate,
  type ActivityLog,
  type LinkedInSnapshot,
  type Profile,
  type WeeklyCheckpoint
} from '@globaldev-os/core';
import { EmptyState } from '../../components/EmptyState';
import { MetricCard } from '../../components/MetricCard';
import { ScoreBar } from '../../components/ScoreBar';
import { useGlobalDevStore } from '../../store/useGlobalDevStore';
import { ContributionHeatmap } from '../heatmap/ContributionHeatmap';

export function Dashboard() {
  const {
    profile,
    activities,
    weeklyCheckpoints,
    linkedinSnapshots,
    linkedinChecklist,
    evidenceItems,
    saveProfile
  } = useGlobalDevStore();
  const checklistProgress = getChecklistProgress(linkedinChecklist);
  const metrics = useMemo(
    () =>
      calculateDashboardMetrics({
        logs: activities,
        checkpoints: weeklyCheckpoints,
        latestLinkedInSnapshot: linkedinSnapshots[0],
        linkedinChecklistProgress: checklistProgress
      }),
    [activities, weeklyCheckpoints, linkedinSnapshots, checklistProgress]
  );

  return (
    <div className="view-stack">
      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">local career operating system</span>
          <h1>International readiness command center</h1>
        </div>
        <div className="readiness-dial" aria-label={`International readiness score ${metrics.internationalReadinessScore}`}>
          <span>{metrics.internationalReadinessScore}</span>
          <small>/100</small>
        </div>
      </section>

      <div className="metric-grid">
        <MetricCard label="Weekly XP" value={metrics.weeklyXp} detail={`${metrics.monthlyXp} XP this month`} icon={Flame} tone="green" />
        <MetricCard label="Current streak" value={metrics.currentStreak} detail={`${metrics.activeDaysLast30} active days in 30d`} icon={BadgeCheck} tone="amber" />
        <MetricCard label="Today" value={`${metrics.todayXp} XP`} detail="tracked activity" icon={Target} tone="blue" />
        <MetricCard label="Evidence" value={evidenceItems.length} detail="proof items stored" icon={BriefcaseBusiness} tone="violet" />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel__header">
            <div>
              <span className="eyebrow">scores</span>
              <h2>Readiness Stack</h2>
            </div>
          </div>
          <div className="score-stack">
            <ScoreBar label="English" value={metrics.englishScore} />
            <ScoreBar label="LinkedIn" value={metrics.linkedinScore} />
            <ScoreBar label="Interview" value={metrics.interviewScore} />
            <ScoreBar label="Portfolio" value={metrics.portfolioScore} />
            <ScoreBar label="Applications" value={metrics.applicationScore} />
          </div>
        </section>

        {profile ? (
          <ProfilePanel profile={profile} onSave={saveProfile} />
        ) : (
          <section className="panel">
            <EmptyState icon={Globe2} title="Loading profile" body="Local profile is being prepared." />
          </section>
        )}
      </div>

      <ContributionHeatmap activities={activities} />

      <div className="dashboard-grid">
        <RecentActivity activities={activities} />
        <RecentLinkedInSnapshot snapshot={linkedinSnapshots[0]} checkpoints={weeklyCheckpoints} />
      </div>
    </div>
  );
}

interface ProfilePanelProps {
  profile: Profile;
  onSave: (input: Partial<Pick<Profile, 'name' | 'targetRole' | 'targetMarket' | 'targetLanguageLevel'>>) => Promise<void>;
}

function ProfilePanel({ profile, onSave }: ProfilePanelProps) {
  const [name, setName] = useState(profile?.name ?? '');
  const [targetRole, setTargetRole] = useState(profile?.targetRole ?? '');
  const [targetMarket, setTargetMarket] = useState(profile?.targetMarket ?? '');
  const [targetLanguageLevel, setTargetLanguageLevel] = useState(profile?.targetLanguageLevel ?? '');

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">profile</span>
          <h2>Target Setup</h2>
        </div>
      </div>
      <form
        className="form-grid"
        onSubmit={(event) => {
          event.preventDefault();
          void onSave({ name, targetRole, targetMarket, targetLanguageLevel });
        }}
      >
        <label>
          Name
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          Target role
          <input value={targetRole ?? ''} onChange={(event) => setTargetRole(event.target.value)} />
        </label>
        <label>
          Target market
          <input value={targetMarket ?? ''} onChange={(event) => setTargetMarket(event.target.value)} />
        </label>
        <label>
          English target
          <input value={targetLanguageLevel ?? ''} onChange={(event) => setTargetLanguageLevel(event.target.value)} />
        </label>
        <button type="submit" className="primary-button">
          Save profile
        </button>
      </form>
    </section>
  );
}

function RecentActivity({ activities }: { activities: ActivityLog[] }) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">log</span>
          <h2>Recent Activity</h2>
        </div>
      </div>
      {activities.length === 0 ? (
        <EmptyState icon={Mic} title="No activity yet" body="Start with a speaking, writing or LinkedIn action." />
      ) : (
        <div className="timeline-list">
          {activities.slice(0, 6).map((activity) => (
            <article key={activity.id} className="timeline-item">
              <span>{formatReadableDate(activity.activityDate)}</span>
              <strong>{activity.title}</strong>
              <small>
                {activity.module} / +{activity.xp} XP
              </small>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function RecentLinkedInSnapshot({
  snapshot,
  checkpoints
}: {
  snapshot?: LinkedInSnapshot;
  checkpoints: WeeklyCheckpoint[];
}) {
  const latestCheckpoint = checkpoints[0];

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">next actions</span>
          <h2>Career Signals</h2>
        </div>
      </div>
      <div className="signal-list">
        <div className="signal-item">
          <Linkedin size={16} aria-hidden="true" />
          <span>Latest LinkedIn snapshot</span>
          <strong>{snapshot ? formatReadableDate(snapshot.snapshotDate) : 'pending'}</strong>
        </div>
        <div className="signal-item">
          <Languages size={16} aria-hidden="true" />
          <span>Profile language</span>
          <strong>{snapshot?.profileLanguage ?? 'not set'}</strong>
        </div>
        <div className="signal-item">
          <BadgeCheck size={16} aria-hidden="true" />
          <span>Latest weekly checkpoint</span>
          <strong>{latestCheckpoint ? `${latestCheckpoint.totalScore}/45` : 'pending'}</strong>
        </div>
      </div>
    </section>
  );
}

function getChecklistProgress(checklist: Record<string, boolean>): number {
  const values = Object.values(checklist);
  return values.length === 0 ? 0 : values.filter(Boolean).length / values.length;
}
