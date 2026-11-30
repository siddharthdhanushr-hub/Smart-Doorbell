import { useEffect, useState, type ReactNode } from 'react';
import {
  Activity,
  AudioLines,
  BrainCircuit,
  Cpu,
  Database,
  GitCompare,
  LayoutDashboard,
  Menu,
  Network,
  RefreshCw,
  ShieldCheck,
  Waves,
  X,
} from 'lucide-react';
import type { PageId } from '../../types/dashboard';
import { DataBadge } from '../ui/DataBadge';

export interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
  Icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', Icon: LayoutDashboard },
  { id: 'architecture', label: 'System Architecture', shortLabel: 'Architecture', Icon: Network },
  { id: 'audio', label: 'Audio Input', shortLabel: 'Audio Input', Icon: AudioLines },
  { id: 'communication', label: 'Communication & Throughput', shortLabel: 'Comms & Pipe', Icon: Activity },
  { id: 'packets', label: 'Packet Integrity', shortLabel: 'Packet Integrity', Icon: ShieldCheck },
  { id: 'logmel', label: 'Log-mel Feature Visualisation', shortLabel: 'Log-Mel', Icon: Waves },
  { id: 'hardware', label: 'Hardware Performance', shortLabel: 'Hardware', Icon: Cpu },
  { id: 'comparison', label: 'Laptop vs ESP32 Comparison', shortLabel: 'Laptop vs Board', Icon: GitCompare },
  { id: 'dataset', label: 'Dataset Information', shortLabel: 'Dataset', Icon: Database },
  { id: 'ml', label: 'ML Evaluation', shortLabel: 'ML Evaluation', Icon: BrainCircuit },
];

interface DashboardLayoutProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  flaskOnline: boolean;
  onRefresh: () => void;
  refreshing: boolean;
  children: ReactNode;
}

export function DashboardLayout({
  activePage,
  onSelectPage,
  flaskOnline,
  onRefresh,
  refreshing,
  children,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const navContent = (
    <nav className="flex flex-col gap-0.5 p-3">
      <div className="mb-4 border-b border-slate-200 px-2 pb-3 pt-1">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-900">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <p className="font-academic text-sm font-bold tracking-tight text-slate-900">Smart Doorbell</p>
            <p className="text-[11px] text-slate-500">Team 1 · Paradise · Edge AI</p>
          </div>
        </div>
      </div>

      {NAV_ITEMS.map((item, idx) => {
        const active = item.id === activePage;
        const Icon = item.Icon;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              onSelectPage(item.id);
              setMobileOpen(false);
            }}
            className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors ${
              active
                ? 'border-l-2 border-blue-800 bg-blue-50 text-blue-950'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="w-4 font-mono text-[10px] text-slate-400">{String(idx + 1).padStart(2, '0')}</span>
            <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-800' : 'text-slate-500'}`} />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  const activeItem = NAV_ITEMS.find((n) => n.id === activePage) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 max-h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 border-r border-slate-200 bg-white">
            <div className="flex items-center justify-end p-2">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-md border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">{activeItem.label}</h1>
                <p className="text-xs text-slate-500">
                  ESP32-S3-DevKitC-1 N16R8 · Team 1 (Paradise)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <DataBadge
                origin={flaskOnline ? 'live_api' : 'recorded'}
                customLabel={flaskOnline ? 'Live API Active' : 'Recorded Hardware Data'}
              />
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Reload</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
