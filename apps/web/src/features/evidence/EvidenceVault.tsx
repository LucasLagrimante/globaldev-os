import { useState } from 'react';
import { FileCheck2, Link2, Plus } from 'lucide-react';
import { MODULE_LABELS, formatReadableDate, toDateKey, type ActivityModule, type EvidenceType } from '@globaldev-os/core';
import { EmptyState } from '../../components/EmptyState';
import { useGlobalDevStore } from '../../store/useGlobalDevStore';

const evidenceTypes: Array<{ value: EvidenceType; label: string }> = [
  { value: 'recording', label: 'Recording' },
  { value: 'technical_text', label: 'Technical text' },
  { value: 'published_post', label: 'Published post' },
  { value: 'readme', label: 'README' },
  { value: 'resume', label: 'Resume' },
  { value: 'linkedin_snapshot', label: 'LinkedIn snapshot' },
  { value: 'interview_answer', label: 'Interview answer' },
  { value: 'portfolio_case', label: 'Portfolio case' },
  { value: 'other', label: 'Other' }
];

const moduleOptions: ActivityModule[] = [
  'english',
  'speaking',
  'writing',
  'linkedin',
  'interviews',
  'applications',
  'portfolio',
  'resume'
];

export function EvidenceVault() {
  const { evidenceItems, addEvidence } = useGlobalDevStore();
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('technical_text');
  const [title, setTitle] = useState('');
  const [evidenceDate, setEvidenceDate] = useState(toDateKey());
  const [relatedModule, setRelatedModule] = useState<ActivityModule>('english');
  const [description, setDescription] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [tags, setTags] = useState('');

  return (
    <div className="view-stack">
      <header className="view-header">
        <div>
          <span className="eyebrow">evidence vault</span>
          <h1>Store proof of progress</h1>
        </div>
      </header>

      <div className="split-layout split-layout--form">
        <section className="panel">
          <div className="panel__header">
            <div>
              <span className="eyebrow">new item</span>
              <h2>Evidence</h2>
            </div>
          </div>
          <form
            className="form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              void addEvidence({
                evidenceType,
                title,
                evidenceDate,
                relatedModule,
                description,
                externalUrl,
                tags
              }).then(() => {
                setTitle('');
                setDescription('');
                setExternalUrl('');
                setTags('');
              });
            }}
          >
            <label>
              Type
              <select value={evidenceType} onChange={(event) => setEvidenceType(event.target.value as EvidenceType)}>
                {evidenceTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Date
              <input type="date" value={evidenceDate} onChange={(event) => setEvidenceDate(event.target.value)} />
            </label>
            <label>
              Module
              <select value={relatedModule} onChange={(event) => setRelatedModule(event.target.value as ActivityModule)}>
                {moduleOptions.map((module) => (
                  <option key={module} value={module}>
                    {MODULE_LABELS[module]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Title
              <input value={title} onChange={(event) => setTitle(event.target.value)} required />
            </label>
            <label className="span-2">
              Link
              <input value={externalUrl} onChange={(event) => setExternalUrl(event.target.value)} placeholder="https://..." />
            </label>
            <label className="span-2">
              Tags
              <input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="speaking, interview, linkedin" />
            </label>
            <label className="span-2">
              Description
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} />
            </label>
            <button type="submit" className="primary-button">
              <Plus size={16} aria-hidden="true" />
              Add evidence
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel__header">
            <div>
              <span className="eyebrow">stored</span>
              <h2>Latest Evidence</h2>
            </div>
          </div>
          {evidenceItems.length === 0 ? (
            <EmptyState icon={FileCheck2} title="No evidence yet" body="Add a recording, text, post, README or snapshot." />
          ) : (
            <div className="activity-list">
              {evidenceItems.map((item) => (
                <article key={item.id} className="activity-row">
                  <div>
                    <strong>{item.title}</strong>
                    <span>
                      {formatReadableDate(item.evidenceDate)} / {item.relatedModule ? MODULE_LABELS[item.relatedModule] : 'General'}
                    </span>
                  </div>
                  {item.externalUrl ? (
                    <a href={item.externalUrl} target="_blank" rel="noreferrer" className="icon-button" aria-label="Open evidence link">
                      <Link2 size={16} aria-hidden="true" />
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
