import { useMemo, useState } from 'react';
import { CheckCircle2, Linkedin, Plus, Radar, Send, SquareCheckBig } from 'lucide-react';
import {
  LINKEDIN_CHECKLIST,
  calculateLinkedInScore,
  formatReadableDate,
  toDateKey,
  type LinkedInActionStatus
} from '@globaldev-os/core';
import { EmptyState } from '../../components/EmptyState';
import { MetricCard } from '../../components/MetricCard';
import { ScoreBar } from '../../components/ScoreBar';
import { useGlobalDevStore } from '../../store/useGlobalDevStore';

const snapshotScoreFields = [
  ['headlineScore', 'Headline'],
  ['aboutScore', 'About'],
  ['experienceScore', 'Experience'],
  ['skillsScore', 'Skills'],
  ['portfolioScore', 'Portfolio'],
  ['recruiterReadinessScore', 'Recruiter readiness']
] as const;

export function LinkedInModule() {
  const {
    linkedinChecklist,
    setLinkedInChecklistItem,
    linkedinSnapshots,
    addLinkedInSnapshot,
    linkedinActions,
    addLinkedInAction,
    setLinkedInActionStatus
  } = useGlobalDevStore();
  const checklistProgress = getChecklistProgress(linkedinChecklist);
  const latestSnapshot = linkedinSnapshots[0];
  const linkedinScore = useMemo(
    () => calculateLinkedInScore(latestSnapshot, checklistProgress),
    [latestSnapshot, checklistProgress]
  );

  return (
    <div className="view-stack">
      <header className="view-header">
        <div>
          <span className="eyebrow">linkedin growth</span>
          <h1>Positioning for international recruiters</h1>
        </div>
      </header>

      <div className="metric-grid">
        <MetricCard label="LinkedIn Score" value={linkedinScore} detail="profile readiness" icon={Linkedin} tone="blue" />
        <MetricCard label="Checklist" value={`${Math.round(checklistProgress * 100)}%`} detail="international profile" icon={SquareCheckBig} tone="green" />
        <MetricCard label="Snapshots" value={linkedinSnapshots.length} detail="manual profile audits" icon={Radar} tone="violet" />
        <MetricCard label="Actions" value={linkedinActions.length} detail="planned or done" icon={Send} tone="amber" />
      </div>

      <div className="dashboard-grid">
        <ChecklistPanel checklist={linkedinChecklist} onToggle={setLinkedInChecklistItem} />
        <SnapshotPanel onCreate={addLinkedInSnapshot} />
      </div>

      <div className="dashboard-grid">
        <ActionsPanel actions={linkedinActions} onCreate={addLinkedInAction} onStatusChange={setLinkedInActionStatus} />
        <SnapshotHistory latestScore={linkedinScore} />
      </div>
    </div>
  );
}

function ChecklistPanel({
  checklist,
  onToggle
}: {
  checklist: Record<string, boolean>;
  onToggle: (item: string, completed: boolean) => Promise<void>;
}) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">checklist</span>
          <h2>International Profile</h2>
        </div>
      </div>
      <div className="checklist">
        {LINKEDIN_CHECKLIST.map((item) => (
          <label key={item} className="checklist-item">
            <input
              type="checkbox"
              checked={Boolean(checklist[item])}
              onChange={(event) => void onToggle(item, event.target.checked)}
            />
            <span>{item}</span>
          </label>
        ))}
      </div>
    </section>
  );
}

function SnapshotPanel({ onCreate }: { onCreate: (input: SnapshotInput) => Promise<void> }) {
  const [snapshotDate, setSnapshotDate] = useState(toDateKey());
  const [profileLanguage, setProfileLanguage] = useState('English');
  const [scores, setScores] = useState(createSnapshotScores(60));
  const [profileViews, setProfileViews] = useState('');
  const [searchAppearances, setSearchAppearances] = useState('');
  const [connectionsCount, setConnectionsCount] = useState('');
  const [notes, setNotes] = useState('');

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">snapshot</span>
          <h2>Manual Audit</h2>
        </div>
      </div>
      <form
        className="form-grid"
        onSubmit={(event) => {
          event.preventDefault();
          void onCreate({
            snapshotDate,
            profileLanguage,
            ...scores,
            profileViews: numericOrUndefined(profileViews),
            searchAppearances: numericOrUndefined(searchAppearances),
            connectionsCount: numericOrUndefined(connectionsCount),
            notes
          }).then(() => {
            setNotes('');
          });
        }}
      >
        <label>
          Date
          <input type="date" value={snapshotDate} onChange={(event) => setSnapshotDate(event.target.value)} />
        </label>
        <label>
          Language
          <select value={profileLanguage} onChange={(event) => setProfileLanguage(event.target.value)}>
            <option>English</option>
            <option>Bilingual</option>
            <option>Portuguese</option>
          </select>
        </label>
        {snapshotScoreFields.map(([key, label]) => (
          <label key={key} className="range-label span-2">
            <span>
              {label}
              <strong>{scores[key]}</strong>
            </span>
            <input
              type="range"
              min="0"
              max="100"
              value={scores[key]}
              onChange={(event) =>
                setScores((current) => ({
                  ...current,
                  [key]: Number(event.target.value)
                }))
              }
            />
          </label>
        ))}
        <label>
          Profile views
          <input type="number" min="0" value={profileViews} onChange={(event) => setProfileViews(event.target.value)} />
        </label>
        <label>
          Search appearances
          <input type="number" min="0" value={searchAppearances} onChange={(event) => setSearchAppearances(event.target.value)} />
        </label>
        <label>
          Connections
          <input type="number" min="0" value={connectionsCount} onChange={(event) => setConnectionsCount(event.target.value)} />
        </label>
        <label className="span-2">
          Notes
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} />
        </label>
        <button type="submit" className="primary-button">
          <Plus size={16} aria-hidden="true" />
          Save snapshot
        </button>
      </form>
    </section>
  );
}

function ActionsPanel({
  actions,
  onCreate,
  onStatusChange
}: {
  actions: Array<{ id: string; actionType: string; description: string; status: string; scheduledFor?: string | null }>;
  onCreate: (input: { actionType: string; description: string; scheduledFor?: string }) => Promise<void>;
  onStatusChange: (id: string, status: LinkedInActionStatus) => Promise<void>;
}) {
  const [actionType, setActionType] = useState('recruiter_outreach');
  const [description, setDescription] = useState('');
  const [scheduledFor, setScheduledFor] = useState(toDateKey());

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">networking</span>
          <h2>Action Queue</h2>
        </div>
      </div>
      <form
        className="inline-form"
        onSubmit={(event) => {
          event.preventDefault();
          void onCreate({ actionType, description, scheduledFor }).then(() => setDescription(''));
        }}
      >
        <select value={actionType} onChange={(event) => setActionType(event.target.value)}>
          <option value="profile_update">Profile update</option>
          <option value="content_post">Content post</option>
          <option value="recruiter_outreach">Recruiter outreach</option>
          <option value="comment">Relevant comment</option>
          <option value="job_save">Job save</option>
        </select>
        <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Action" required />
        <input type="date" value={scheduledFor} onChange={(event) => setScheduledFor(event.target.value)} />
        <button type="submit" className="icon-button" aria-label="Add LinkedIn action">
          <Plus size={16} aria-hidden="true" />
        </button>
      </form>
      {actions.length === 0 ? (
        <EmptyState icon={Send} title="No actions queued" body="Plan recruiter outreach, profile updates or comments." />
      ) : (
        <div className="activity-list">
          {actions.slice(0, 8).map((action) => (
            <article key={action.id} className="activity-row">
              <div>
                <strong>{action.description}</strong>
                <span>
                  {action.actionType} / {action.scheduledFor ?? 'unscheduled'}
                </span>
              </div>
              <select
                value={action.status}
                onChange={(event) => void onStatusChange(action.id, event.target.value as LinkedInActionStatus)}
              >
                <option value="planned">planned</option>
                <option value="completed">completed</option>
                <option value="skipped">skipped</option>
              </select>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function SnapshotHistory({ latestScore }: { latestScore: number }) {
  const { linkedinSnapshots } = useGlobalDevStore();

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">history</span>
          <h2>Snapshot Scores</h2>
        </div>
        <span className="xp-badge">{latestScore}/100</span>
      </div>
      {linkedinSnapshots.length === 0 ? (
        <EmptyState icon={CheckCircle2} title="No snapshots" body="Save one manual audit to start tracking profile quality." />
      ) : (
        <div className="score-stack">
          {linkedinSnapshots.slice(0, 5).map((snapshot) => (
            <ScoreBar
              key={snapshot.id}
              label={formatReadableDate(snapshot.snapshotDate)}
              value={Math.round(
                (snapshot.headlineScore +
                  snapshot.aboutScore +
                  snapshot.experienceScore +
                  snapshot.skillsScore +
                  snapshot.portfolioScore +
                  snapshot.recruiterReadinessScore) /
                  6
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}

type SnapshotInput = Parameters<ReturnType<typeof useGlobalDevStore.getState>['addLinkedInSnapshot']>[0];

function createSnapshotScores(value: number) {
  return {
    headlineScore: value,
    aboutScore: value,
    experienceScore: value,
    skillsScore: value,
    portfolioScore: value,
    recruiterReadinessScore: value
  };
}

function getChecklistProgress(checklist: Record<string, boolean>): number {
  const values = Object.values(checklist);
  return values.length === 0 ? 0 : values.filter(Boolean).length / values.length;
}

function numericOrUndefined(value: string): number | undefined {
  return value ? Number(value) : undefined;
}
