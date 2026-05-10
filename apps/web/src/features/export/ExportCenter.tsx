import { Download, FileJson2, FileText, Upload } from 'lucide-react';
import { createMarkdownReport } from '@globaldev-os/core';
import { MetricCard } from '../../components/MetricCard';
import { useGlobalDevStore } from '../../store/useGlobalDevStore';

export function ExportCenter() {
  const { profile, activities, weeklyCheckpoints, linkedinSnapshots, evidenceItems, linkedinChecklist } = useGlobalDevStore();

  const createSnapshot = () => ({
    exportedAt: new Date().toISOString(),
    profileName: profile?.name ?? 'Global Developer',
    activities,
    weeklyCheckpoints,
    linkedinSnapshots,
    evidenceItems,
    linkedinChecklist
  });

  const exportJson = () => {
    const snapshot = createSnapshot();
    downloadFile(`globaldev-os-${dateStamp()}.json`, JSON.stringify(snapshot, null, 2), 'application/json');
  };

  const exportMarkdown = () => {
    const snapshot = createSnapshot();
    downloadFile(`globaldev-os-report-${dateStamp()}.md`, createMarkdownReport(snapshot), 'text/markdown');
  };

  return (
    <div className="view-stack">
      <header className="view-header">
        <div>
          <span className="eyebrow">export center</span>
          <h1>Take your progress with you</h1>
        </div>
      </header>

      <div className="metric-grid">
        <MetricCard label="Activities" value={activities.length} detail="included in export" icon={Download} tone="green" />
        <MetricCard label="Checkpoints" value={weeklyCheckpoints.length} detail="weekly reviews" icon={FileText} tone="blue" />
        <MetricCard label="LinkedIn snapshots" value={linkedinSnapshots.length} detail="manual audits" icon={FileJson2} tone="violet" />
        <MetricCard label="Evidence items" value={evidenceItems.length} detail="proof records" icon={Upload} tone="amber" />
      </div>

      <section className="panel export-panel">
        <div className="panel__header">
          <div>
            <span className="eyebrow">local-first</span>
            <h2>Manual Backup</h2>
          </div>
        </div>
        <div className="export-actions">
          <button type="button" className="primary-button" onClick={exportJson}>
            <FileJson2 size={16} aria-hidden="true" />
            Export JSON
          </button>
          <button type="button" className="secondary-button" onClick={exportMarkdown}>
            <FileText size={16} aria-hidden="true" />
            Export Markdown report
          </button>
        </div>
      </section>
    </div>
  );
}

function downloadFile(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}
