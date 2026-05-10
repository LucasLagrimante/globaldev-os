import {
  Activity,
  BadgeCheck,
  BookOpenCheck,
  Boxes,
  Download,
  FileCheck2,
  Flame,
  LayoutDashboard,
  Linkedin,
  Menu
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { ThemeToggle } from './ThemeToggle';

export type AppView = 'dashboard' | 'activities' | 'english' | 'checkpoints' | 'linkedin' | 'evidence' | 'export';

interface AppShellProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  children: ReactNode;
}

const navItems: Array<{ id: AppView; label: string; icon: LucideIcon }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'activities', label: 'Activity Tracker', icon: Activity },
  { id: 'english', label: 'English OS', icon: BookOpenCheck },
  { id: 'checkpoints', label: 'Weekly Checkpoint', icon: BadgeCheck },
  { id: 'linkedin', label: 'LinkedIn Growth', icon: Linkedin },
  { id: 'evidence', label: 'Evidence Vault', icon: FileCheck2 },
  { id: 'export', label: 'Export Center', icon: Download }
];

export function AppShell({ activeView, onViewChange, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__mark">
            <Boxes size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>GlobalDev OS</strong>
            <span>local-first career console</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={activeView === item.id ? 'is-active' : undefined}
                onClick={() => onViewChange(item.id)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar__status">
          <Flame size={16} aria-hidden="true" />
          <span>No login. Data stays local.</span>
          <ThemeToggle />
        </div>
      </aside>

      <main className="main-panel">
        <header className="mobile-topbar">
          <Menu size={18} aria-hidden="true" />
          <strong>GlobalDev OS</strong>
          <ThemeToggle />
        </header>
        {children}
      </main>
    </div>
  );
}
