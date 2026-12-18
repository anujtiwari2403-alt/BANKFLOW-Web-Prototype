import { FormEvent, useCallback, useMemo, useRef, useState } from 'react';
import { ArrowDownToLine, Bell, LayoutDashboard, Menu, MoreHorizontal, Plus, Search, User, WalletCards } from 'lucide-react';
import { BankingSystem } from './models/BankingSystem';
import { ActivityNotification, NAV_ITEMS, ToastItem, ViewId } from './types/navigation';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import {
  AllAccountsView,
  ApplyInterestView,
  CreateAccountView,
  DepositView,
  ExitSessionView,
  TransactionHistoryView,
  TransferView,
  ViewBalanceView,
  WithdrawView,
} from './components/OperationViews';
import { SettingsAboutView } from './components/SettingsAboutView';
import { OopAuditModal } from './components/OopAuditModal';
import { ToastContainer } from './components/ToastContainer';
import { formatDate } from './utils/formatters';

export default function App() {
  const bank = useMemo(() => {
    const instance = new BankingSystem();
    instance.load();
    return instance;
  }, []);

  const [, setVersion] = useState(0);
  const [currentView, setCurrentView] = useState<ViewId>('dashboard');
  const [selectedAccount, setSelectedAccount] = useState<string>(
    () => bank.accounts[0]?.getAccountNumber() ?? ''
  );
  const [headerSearch, setHeaderSearch] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [oopModalOpen, setOopModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<ActivityNotification[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counterRef = useRef(0);

  const triggerMutate = useCallback(() => {
    setVersion((v) => v + 1);
  }, []);

  const notify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = ++counterRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setNotifications((prev) => [
      {
        id,
        title: type === 'success' ? 'Operation Completed' : 'Validation Error',
        detail: message,
        timestamp: new Date().toISOString(),
        type,
        read: false,
      },
      ...prev.slice(0, 14),
    ]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const navigate = useCallback((viewId: ViewId, accNo?: string) => {
    setCurrentView(viewId);
    if (accNo) {
      setSelectedAccount(accNo);
    }
    setMobileNavOpen(false);
    setNotifOpen(false);
  }, []);

  const handleResetDemo = useCallback(() => {
    bank.seedDemoData();
    setSelectedAccount(bank.accounts[0]?.getAccountNumber() ?? '');
    triggerMutate();
    notify('Demo accounts and transactions restored.', 'success');
  }, [bank, notify, triggerMutate]);

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = headerSearch.trim();
    if (!q) return;
    const direct = bank.findAccount(q);
    if (direct) {
      setHeaderSearch('');
      navigate('balance', direct.getAccountNumber());
      return;
    }
    const partial = bank.accounts.find(
      (a) =>
        a.getAccountNumber().toLowerCase().includes(q.toLowerCase()) ||
        a.getHolderName().toLowerCase().includes(q.toLowerCase())
    );
    if (partial) {
      setHeaderSearch('');
      navigate('balance', partial.getAccountNumber());
    } else {
      notify(`No account matching "${q}" found.`, 'error');
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeMeta = NAV_ITEMS.find((n) => n.id === currentView) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      <Sidebar
        currentView={currentView}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        onNavigate={(view) => navigate(view)}
        onOpenOopModal={() => setOopModalOpen(true)}
        onResetDemo={handleResetDemo}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Navigation Bar */}
        <header className="sticky top-0 z-20 bg-surface-container border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-3 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded bg-surface-container-low border border-outline-variant text-on-surface cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-on-surface truncate">
                {activeMeta.pageTitle}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant hidden md:block truncate">
                {activeMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {/* Quick Account Search */}
            <form onSubmit={handleQuickSearch} className="hidden xl:flex items-center relative">
              <Search
                className="w-4 h-4 text-outline absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Lookup account (e.g. BF1001)..."
                aria-label="Quick account lookup"
                className="w-56 pl-9 pr-3 py-1.5 rounded bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </form>

            {/* Activity Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                }}
                aria-label="Activity notifications"
                className="relative p-2 rounded bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary font-mono text-[11px] flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="mobile-notification-panel absolute right-0 mt-2 w-80 bg-surface-container border border-outline-variant rounded-md overflow-hidden z-30">
                  <div className="px-gutter-md py-2.5 border-b border-outline-variant bg-surface-container-low flex items-center justify-between">
                    <span className="font-title text-title-md text-on-surface">
                      Session Activity
                    </span>
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setNotifications([])}
                        className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-outline-variant">
                    {notifications.length === 0 ? (
                      <p className="p-gutter-md font-body text-body-md text-outline text-center">
                        No session events logged yet.
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <div key={item.id} className="px-gutter-md py-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-label text-label-sm ${
                                item.type === 'success' ? 'text-success' : 'text-error'
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="font-mono text-[11px] text-outline">
                              {formatDate(item.timestamp).split(' · ')[1]}
                            </span>
                          </div>
                          <p className="font-body text-body-md text-on-surface mt-0.5">
                            {item.detail}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Trigger -> Settings / About Project */}
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded bg-surface-container-low border border-outline-variant hover:bg-surface-container-high text-on-surface transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
            >
              <User className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="font-label text-label-sm">Anuj Tiwari</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('create')}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 rounded bg-primary text-on-primary hover:bg-on-secondary-container transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg hidden sm:inline">New Account</span>
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 min-w-0 overflow-x-hidden p-gutter-md lg:p-gutter-xl pb-24 lg:pb-gutter-xl max-w-[1360px] w-full mx-auto">
          {currentView === 'dashboard' && (
            <DashboardView bank={bank} onNavigate={navigate} />
          )}
          {currentView === 'create' && (
            <CreateAccountView
              bank={bank}
              onSelectAccount={setSelectedAccount}
              onNotify={notify}
              onNavigate={navigate}
              onMutate={triggerMutate}
            />
          )}
          {currentView === 'deposit' && (
            <DepositView
              bank={bank}
              selectedAccount={selectedAccount}
              onSelectAccount={setSelectedAccount}
              onNotify={notify}
              onMutate={triggerMutate}
            />
          )}
          {currentView === 'withdraw' && (
            <WithdrawView
              bank={bank}
              selectedAccount={selectedAccount}
              onSelectAccount={setSelectedAccount}
              onNotify={notify}
              onMutate={triggerMutate}
            />
          )}
          {currentView === 'balance' && (
            <ViewBalanceView
              bank={bank}
              selectedAccount={selectedAccount}
              onSelectAccount={setSelectedAccount}
              onNotify={notify}
            />
          )}
          {currentView === 'transfer' && (
            <TransferView
              bank={bank}
              selectedAccount={selectedAccount}
              onNotify={notify}
              onMutate={triggerMutate}
            />
          )}
          {currentView === 'history' && <TransactionHistoryView bank={bank} />}
          {currentView === 'interest' && (
            <ApplyInterestView bank={bank} onNotify={notify} onMutate={triggerMutate} />
          )}
          {currentView === 'accounts' && (
            <AllAccountsView bank={bank} onNavigate={navigate} />
          )}
          {currentView === 'exit' && (
            <ExitSessionView
              bank={bank}
              onNavigate={(view) => navigate(view)}
              onResetDemo={handleResetDemo}
            />
          )}
          {currentView === 'settings' && (
            <SettingsAboutView
              bank={bank}
              onResetDemo={handleResetDemo}
              onOpenOopModal={() => setOopModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Compact navigation for phones; the full operation menu stays in the drawer. */}
      <nav className="mobile-bottom-nav lg:hidden" aria-label="Mobile primary navigation">
        <button
          type="button"
          className={`mobile-bottom-nav__item ${currentView === 'dashboard' ? 'is-active' : ''}`}
          onClick={() => navigate('dashboard')}
          aria-current={currentView === 'dashboard' ? 'page' : undefined}
        >
          <LayoutDashboard aria-hidden="true" />
          <span>Home</span>
        </button>
        <button
          type="button"
          className={`mobile-bottom-nav__item ${currentView === 'accounts' || currentView === 'balance' ? 'is-active' : ''}`}
          onClick={() => navigate('accounts')}
          aria-current={currentView === 'accounts' || currentView === 'balance' ? 'page' : undefined}
        >
          <WalletCards aria-hidden="true" />
          <span>Accounts</span>
        </button>
        <button
          type="button"
          className={`mobile-bottom-nav__item ${currentView === 'deposit' ? 'is-active' : ''}`}
          onClick={() => navigate('deposit')}
          aria-current={currentView === 'deposit' ? 'page' : undefined}
        >
          <ArrowDownToLine aria-hidden="true" />
          <span>Deposit</span>
        </button>
        <button
          type="button"
          className="mobile-bottom-nav__item"
          onClick={() => setMobileNavOpen(true)}
          aria-expanded={mobileNavOpen}
          aria-label="Open all banking operations"
        >
          <MoreHorizontal aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      <ToastContainer toasts={toasts} />
      <OopAuditModal open={oopModalOpen} onClose={() => setOopModalOpen(false)} />
    </div>
  );
}
