import { useEffect, useState } from 'react';
import { AlertTriangle, Database } from 'lucide-react';
import { AppShell, type AppView } from './components/AppShell';
import { ActivityTracker } from './features/activities/ActivityTracker';
import { EnglishModule } from './features/activities/EnglishModule';
import { WeeklyCheckpointPanel } from './features/checkpoints/WeeklyCheckpointPanel';
import { Dashboard } from './features/dashboard/Dashboard';
import { EvidenceVault } from './features/evidence/EvidenceVault';
import { ExportCenter } from './features/export/ExportCenter';
import { LinkedInModule } from './features/linkedin/LinkedInModule';
import { useGlobalDevStore } from './store/useGlobalDevStore';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const { initialize, isLoading, error } = useGlobalDevStore();

  useEffect(() => {
    void initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <div className="startup-screen">
        <Database size={28} aria-hidden="true" />
        <strong>Booting GlobalDev OS</strong>
        <span>Opening local PGlite database...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="startup-screen startup-screen--error">
        <AlertTriangle size={28} aria-hidden="true" />
        <strong>Local database failed</strong>
        <span>{error}</span>
      </div>
    );
  }

  return (
    <AppShell activeView={activeView} onViewChange={setActiveView}>
      {activeView === 'dashboard' ? <Dashboard /> : null}
      {activeView === 'activities' ? <ActivityTracker /> : null}
      {activeView === 'english' ? <EnglishModule /> : null}
      {activeView === 'checkpoints' ? <WeeklyCheckpointPanel /> : null}
      {activeView === 'linkedin' ? <LinkedInModule /> : null}
      {activeView === 'evidence' ? <EvidenceVault /> : null}
      {activeView === 'export' ? <ExportCenter /> : null}
    </AppShell>
  );
}

export default App;
