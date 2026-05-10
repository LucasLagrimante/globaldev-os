import { useMemo, useState } from 'react';
import { BadgeCheck, ClipboardCheck } from 'lucide-react';
import {
  calculateWeeklyCheckpointTotal,
  classifyWeeklyScore,
  endOfWeek,
  startOfWeek,
  toDateKey,
  type WeeklyCheckpoint
} from '@globaldev-os/core';
import { EmptyState } from '../../components/EmptyState';
import { useGlobalDevStore } from '../../store/useGlobalDevStore';

type ScoreField =
  | 'privateClassesScore'
  | 'groupClassesScore'
  | 'platformScore'
  | 'speakingScore'
  | 'writingScore'
  | 'technicalContentScore'
  | 'correctionReviewScore'
  | 'linkedinScore'
  | 'interviewScore';

const scoreFields: Array<{ key: ScoreField; label: string }> = [
  { key: 'privateClassesScore', label: 'Aulas particulares' },
  { key: 'groupClassesScore', label: 'Aulas em grupo' },
  { key: 'platformScore', label: 'Estudo estruturado' },
  { key: 'speakingScore', label: 'Speaking extra' },
  { key: 'writingScore', label: 'Writing' },
  { key: 'technicalContentScore', label: 'Conteudo tecnico' },
  { key: 'correctionReviewScore', label: 'Revisao de erros' },
  { key: 'linkedinScore', label: 'LinkedIn/carreira' },
  { key: 'interviewScore', label: 'Entrevistas/aplicacoes' }
];

const initialScores: Record<ScoreField, number> = {
  privateClassesScore: 0,
  groupClassesScore: 0,
  platformScore: 0,
  speakingScore: 0,
  writingScore: 0,
  technicalContentScore: 0,
  correctionReviewScore: 0,
  linkedinScore: 0,
  interviewScore: 0
};

export function WeeklyCheckpointPanel() {
  const { weeklyCheckpoints, addWeeklyCheckpoint } = useGlobalDevStore();
  const [weekStart, setWeekStart] = useState(toDateKey(startOfWeek()));
  const [weekEnd, setWeekEnd] = useState(toDateKey(endOfWeek()));
  const [scores, setScores] = useState(initialScores);
  const [reviewNotes, setReviewNotes] = useState('');
  const [nextWeekPriorities, setNextWeekPriorities] = useState('');
  const totalScore = useMemo(
    () =>
      calculateWeeklyCheckpointTotal({
        ...scores,
        id: 'preview',
        profileId: 'preview',
        weekStart,
        weekEnd,
        reviewNotes,
        nextWeekPriorities,
        createdAt: '',
        updatedAt: ''
      }),
    [scores, weekStart, weekEnd, reviewNotes, nextWeekPriorities]
  );

  return (
    <div className="view-stack">
      <header className="view-header">
        <div>
          <span className="eyebrow">weekly checkpoint</span>
          <h1>Score the week and choose the next push</h1>
        </div>
        <div className="readiness-dial readiness-dial--small">
          <span>{totalScore}</span>
          <small>/45</small>
        </div>
      </header>

      <div className="split-layout split-layout--form">
        <section className="panel">
          <div className="panel__header">
            <div>
              <span className="eyebrow">review</span>
              <h2>New Checkpoint</h2>
            </div>
            <span className="status-badge">{classifyWeeklyScore(totalScore)}</span>
          </div>
          <form
            className="form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              void addWeeklyCheckpoint({
                weekStart,
                weekEnd,
                ...scores,
                reviewNotes,
                nextWeekPriorities
              }).then(() => {
                setScores(initialScores);
                setReviewNotes('');
                setNextWeekPriorities('');
              });
            }}
          >
            <label>
              Week start
              <input type="date" value={weekStart} onChange={(event) => setWeekStart(event.target.value)} />
            </label>
            <label>
              Week end
              <input type="date" value={weekEnd} onChange={(event) => setWeekEnd(event.target.value)} />
            </label>
            {scoreFields.map((field) => (
              <label key={field.key} className="range-label span-2">
                <span>
                  {field.label}
                  <strong>{scores[field.key]}</strong>
                </span>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={scores[field.key]}
                  onChange={(event) =>
                    setScores((current) => ({
                      ...current,
                      [field.key]: Number(event.target.value)
                    }))
                  }
                />
              </label>
            ))}
            <label className="span-2">
              Review notes
              <textarea value={reviewNotes} onChange={(event) => setReviewNotes(event.target.value)} rows={3} />
            </label>
            <label className="span-2">
              Next week priorities
              <textarea value={nextWeekPriorities} onChange={(event) => setNextWeekPriorities(event.target.value)} rows={3} />
            </label>
            <button type="submit" className="primary-button">
              <BadgeCheck size={16} aria-hidden="true" />
              Save checkpoint
            </button>
          </form>
        </section>

        <CheckpointHistory checkpoints={weeklyCheckpoints} />
      </div>
    </div>
  );
}

function CheckpointHistory({ checkpoints }: { checkpoints: WeeklyCheckpoint[] }) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <span className="eyebrow">history</span>
          <h2>Past Checkpoints</h2>
        </div>
      </div>
      {checkpoints.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No checkpoints" body="Close your first week to unlock trend history." />
      ) : (
        <div className="timeline-list">
          {checkpoints.map((checkpoint) => (
            <article key={checkpoint.id} className="timeline-item timeline-item--wide">
              <span>
                {checkpoint.weekStart} to {checkpoint.weekEnd}
              </span>
              <strong>
                {checkpoint.totalScore}/45 - {classifyWeeklyScore(checkpoint.totalScore)}
              </strong>
              <small>{checkpoint.nextWeekPriorities ?? checkpoint.reviewNotes ?? 'No notes'}</small>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
