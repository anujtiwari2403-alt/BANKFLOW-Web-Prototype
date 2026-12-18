import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Code2,
  History,
  Landmark,
  LayoutGrid,
  LogOut,
  Percent,
  RotateCcw,
  Search,
  Settings,
  Table2,
  UserPlus,
  X,
} from 'lucide-react';
import { NAV_ITEMS, ViewId } from '../types/navigation';

interface SidebarProps {
  currentView: ViewId;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: ViewId) => void;
  onOpenOopModal: () => void;
  onResetDemo: () => void;
}

const VIEW_ICONS: Record<ViewId, typeof LayoutGrid> = {
  dashboard: LayoutGrid,
  create: UserPlus,
  accounts: Table2,
  deposit: ArrowDown,
  withdraw: ArrowUp,
  balance: Search,
  transfer: ArrowLeftRight,
  history: History,
  interest: Percent,
  exit: LogOut,
  settings: Settings,
};

export function Sidebar({
  currentView,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onOpenOopModal,
  onResetDemo,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-sidebar/40 z-30 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 w-[260px] h-screen shrink-0 bg-sidebar text-on-sidebar flex flex-col justify-between p-gutter-md transition-transform duration-180 ease-out overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-gutter-sm px-2.5 pt-1 pb-3 border-b border-sidebar-hover">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-on-primary shrink-0">
                <Landmark className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <span className="font-headline text-title-md text-on-sidebar block tracking-tight">
                  BANKFLOW
                </span>
                <span className="font-label text-label-sm text-sidebar-muted block">
                  Core Banking
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="lg:hidden p-1.5 rounded text-sidebar-muted hover:text-on-sidebar cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav aria-label="Main Navigation" className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-sidebar-muted px-3 pb-1 uppercase tracking-wider">
              Operations
            </span>
            <div className="flex flex-col gap-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = VIEW_ICONS[item.id];
                const active = item.id === currentView;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center gap-gutter-sm px-3 py-2 rounded text-left transition-colors duration-120 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-on-sidebar'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-lg truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Footer Actions & Attribution */}
        <div className="flex flex-col gap-1.5 pt-gutter-md border-t border-sidebar-hover mt-gutter-md">
          <button
            type="button"
            onClick={onOpenOopModal}
            className="w-full flex items-center gap-gutter-sm px-3 py-2 rounded hover:bg-sidebar-hover text-sidebar-muted hover:text-on-sidebar transition-colors duration-120 text-left cursor-pointer"
          >
            <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm">Java OOP &amp; Audit</span>
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="w-full flex items-center gap-gutter-sm px-3 py-2 rounded hover:bg-sidebar-hover text-sidebar-muted hover:text-on-sidebar transition-colors duration-120 text-left cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm">Reset Demo Data</span>
          </button>
          <div className="px-3 pt-2 mt-1 border-t border-sidebar-hover">
            <p className="font-label text-label-sm text-on-sidebar">Anuj Tiwari</p>
            <p className="font-label text-label-sm text-sidebar-muted">
              TIT Bhopal · RGPV (2024–28)
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
