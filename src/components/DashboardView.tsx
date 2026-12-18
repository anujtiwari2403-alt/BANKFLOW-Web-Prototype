import { ArrowDown, ArrowLeftRight, ArrowUp, Plus } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { BankingSystem, CheckingAccount, SavingsAccount } from '../models/BankingSystem';
import { ViewId } from '../types/navigation';
import { formatDate, formatINR } from '../utils/formatters';

interface DashboardViewProps {
  bank: BankingSystem;
  onNavigate: (view: ViewId, accNo?: string) => void;
}

export function DashboardView({ bank, onNavigate }: DashboardViewProps) {
  const totalAccounts = bank.accounts.length;
  const savingsAccounts = bank.accounts.filter(
    (a): a is SavingsAccount => a instanceof SavingsAccount
  );
  const checkingAccounts = bank.accounts.filter(
    (a): a is CheckingAccount => a instanceof CheckingAccount
  );
  const totalBalance = bank.accounts.reduce((s, a) => s + a.getBalance(), 0);
  const savingsBal = savingsAccounts.reduce((s, a) => s + a.getBalance(), 0);
  const checkingBal = checkingAccounts.reduce((s, a) => s + a.getBalance(), 0);

  const savPct = totalBalance > 0 ? Math.round((savingsBal / totalBalance) * 100) : 0;
  const chkPct = totalBalance > 0 ? 100 - savPct : 0;
  const recentTx = bank.getAllTransactions().slice(0, 6);

  const chartData = [
    { name: 'Savings', value: Math.max(savingsBal, 0), color: '#287A62' },
    { name: 'Checking', value: Math.max(checkingBal, 0), color: '#DCE9E1' },
  ];

  const hasChartValues = savingsBal > 0 || checkingBal > 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Primary Focus: Total Balance + Quick Actions */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-label-sm font-label text-outline">
            <span className="uppercase tracking-wider">Total Portfolio Balance</span>
            <span aria-hidden="true">·</span>
            <span>Sample Data Active</span>
          </div>
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tabular-nums">
              {formatINR(totalBalance)}
            </span>
            <span className="font-label text-label-sm text-primary">
              {totalAccounts} Active Accounts
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            Savings:{' '}
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {formatINR(savingsBal)}
            </span>{' '}
            · Checking:{' '}
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {formatINR(checkingBal)}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('deposit')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-on-secondary-container font-label text-label-lg transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowDown className="w-4 h-4" />
            <span>Deposit</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('withdraw')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-label-lg transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Withdraw</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('transfer')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-label-lg transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Transfer</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-label-lg transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Account</span>
          </button>
        </div>
      </section>

      {/* Supporting Account Overview Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-outline">Total Accounts</span>
            <span className="font-mono text-mono-sm text-outline tabular-nums">
              {totalAccounts}/100
            </span>
          </div>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {totalAccounts}
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            In-memory <code className="font-mono text-mono-sm">Account[]</code> registry
          </p>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-outline">Savings Accounts</span>
            <span className="font-mono text-mono-sm text-primary tabular-nums">{savPct}%</span>
          </div>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {savingsAccounts.length}{' '}
            <span className="font-mono text-mono-md text-on-surface-variant font-normal">
              ({formatINR(savingsBal)})
            </span>
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            Interest-bearing deposit accounts
          </p>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-outline">Checking Accounts</span>
            <span className="font-mono text-mono-sm text-outline tabular-nums">{chkPct}%</span>
          </div>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {checkingAccounts.length}{' '}
            <span className="font-mono text-mono-md text-on-surface-variant font-normal">
              ({formatINR(checkingBal)})
            </span>
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            Overdraft-enabled operating accounts
          </p>
        </article>
      </section>

      {/* Account Distribution Chart (Recharts) + Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Account Distribution */}
        <div className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-title text-title-md text-on-surface">Account Distribution</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Balance split by account class
            </p>
          </div>

          <div className="h-[180px] w-full">
            {hasChartValues ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="#E6E9E5"
                    strokeWidth={1}
                    isAnimationActive={false}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatINR(Number(value ?? 0))}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E9E5',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#202A32',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center border border-outline-variant rounded bg-surface-container-low font-body text-body-md text-outline">
                No positive balances to chart
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-body text-body-md text-on-surface shrink-0">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary" />
                Savings
              </span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums text-right">
                {formatINR(savingsBal)} ({savPct}%)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-body text-body-md text-on-surface shrink-0">
                <span className="w-2.5 h-2.5 rounded-sm bg-secondary-container border border-outline-variant" />
                Checking
              </span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums text-right">
                {formatINR(checkingBal)} ({chkPct}%)
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-outline-variant flex items-center justify-between">
            <span className="font-label text-label-sm text-outline">Savings yield</span>
            <button
              type="button"
              onClick={() => onNavigate('interest')}
              className="font-label text-label-sm text-primary hover:underline cursor-pointer"
            >
              Apply Interest →
            </button>
          </div>
        </div>

        {/* Recent Transactions Table */}
        <div className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-md overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-md text-on-surface">Recent Transactions</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Latest entries recorded in{' '}
                <code className="font-mono text-mono-sm">Transaction[][]</code>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="font-label text-label-sm text-primary hover:underline cursor-pointer shrink-0"
            >
              View All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="px-gutter-md py-2.5 font-label text-label-sm text-outline whitespace-nowrap">
                    Type
                  </th>
                  <th className="px-gutter-md py-2.5 font-label text-label-sm text-outline whitespace-nowrap">
                    Account
                  </th>
                  <th className="px-gutter-md py-2.5 font-label text-label-sm text-outline whitespace-nowrap">
                    Date &amp; Time
                  </th>
                  <th className="px-gutter-md py-2.5 font-label text-label-sm text-outline text-right whitespace-nowrap">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {recentTx.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-gutter-md py-8 text-center text-on-surface-variant font-body text-body-md"
                    >
                      No transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentTx.map((tx, index) => {
                    const isCredit =
                      tx.type.includes('Deposit') ||
                      tx.type.includes('In') ||
                      tx.type.includes('Interest');
                    return (
                      <tr
                        key={`${tx.accountNumber}-${tx.timestamp}-${index}`}
                        className="hover:bg-surface-container-low transition-colors duration-120"
                      >
                        <td className="px-gutter-md py-3 font-label text-label-lg text-on-surface whitespace-nowrap">
                          {tx.type}
                        </td>
                        <td className="px-gutter-md py-3 font-mono text-mono-sm text-outline whitespace-nowrap">
                          {tx.accountNumber}
                        </td>
                        <td className="px-gutter-md py-3 font-body text-body-md text-on-surface-variant whitespace-nowrap">
                          {formatDate(tx.timestamp)}
                        </td>
                        <td
                          className={`px-gutter-md py-3 text-right font-mono text-mono-md tabular-nums whitespace-nowrap ${
                            isCredit ? 'text-success' : 'text-error'
                          }`}
                        >
                          {isCredit ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
