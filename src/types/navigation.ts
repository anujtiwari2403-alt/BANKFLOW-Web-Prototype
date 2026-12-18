export type ViewId =
  | 'dashboard'
  | 'create'
  | 'accounts'
  | 'deposit'
  | 'withdraw'
  | 'balance'
  | 'transfer'
  | 'history'
  | 'interest'
  | 'exit'
  | 'settings';

export interface NavItem {
  id: ViewId;
  label: string;
  pageTitle: string;
  subtitle: string;
}

export interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export interface ActivityNotification {
  id: number;
  title: string;
  detail: string;
  timestamp: string;
  type: 'success' | 'error';
  read: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    pageTitle: 'Dashboard',
    subtitle: 'Portfolio summary, distribution chart, and recent ledger activity',
  },
  {
    id: 'create',
    label: '1. Create Account',
    pageTitle: 'Create Account',
    subtitle: 'Instantiate a SavingsAccount or CheckingAccount in Account[100]',
  },
  {
    id: 'accounts',
    label: '8. All Accounts',
    pageTitle: 'All Accounts',
    subtitle: 'Directory and search across all active bank accounts',
  },
  {
    id: 'deposit',
    label: '2. Deposit Money',
    pageTitle: 'Deposit Money',
    subtitle: 'Credit funds via polymorphic deposit(amount)',
  },
  {
    id: 'withdraw',
    label: '3. Withdraw Money',
    pageTitle: 'Withdraw Money',
    subtitle: 'Debit funds with Savings or Checking overdraft rules',
  },
  {
    id: 'balance',
    label: '4. View Balance',
    pageTitle: 'View Balance',
    subtitle: 'Lookup account details and ledger via findAccount()',
  },
  {
    id: 'transfer',
    label: '5. Transfer Funds',
    pageTitle: 'Transfer Funds',
    subtitle: 'Transfer between accounts and log dual ledger entries',
  },
  {
    id: 'history',
    label: '6. Transaction History',
    pageTitle: 'Transaction History',
    subtitle: 'Ledger records from Transaction[100][50] with prototype timestamps',
  },
  {
    id: 'interest',
    label: '7. Apply Interest',
    pageTitle: 'Apply Interest',
    subtitle: 'Calculate and credit SavingsAccount interest (Savings only)',
  },
  {
    id: 'exit',
    label: '9. Exit / Session',
    pageTitle: 'Exit / Session',
    subtitle: 'Java session sign-off and portfolio summary',
  },
  {
    id: 'settings',
    label: 'Settings / About Project',
    pageTitle: 'Settings / About Project',
    subtitle: 'B.Tech Minor Project metadata, Java OOP mapping, and prototype controls',
  },
];
