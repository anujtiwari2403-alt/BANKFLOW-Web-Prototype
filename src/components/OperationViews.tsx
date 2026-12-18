import { FormEvent, useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import {
  AccountType,
  BankingSystem,
  CheckingAccount,
  SavingsAccount,
} from '../models/BankingSystem';
import { ViewId } from '../types/navigation';
import { formatDate, formatINR } from '../utils/formatters';

interface SharedActionProps {
  bank: BankingSystem;
  selectedAccount: string;
  onSelectAccount: (accNo: string) => void;
  onNotify: (message: string, type: 'success' | 'error') => void;
  onNavigate: (view: ViewId, accNo?: string) => void;
  onMutate: () => void;
}

function AccountSelectOptions({ bank }: { bank: BankingSystem }) {
  if (bank.accounts.length === 0) {
    return <option value="">No eligible accounts available</option>;
  }
  return (
    <>
      {bank.accounts.map((a) => {
        const no = a.getAccountNumber();
        return (
          <option key={no} value={no}>
            {no} — {a.getHolderName()} ({a.getType()} · {formatINR(a.getBalance())})
          </option>
        );
      })}
    </>
  );
}

/* 1. Create Account */
export function CreateAccountView({
  bank,
  onSelectAccount,
  onNotify,
  onNavigate,
  onMutate,
}: Omit<SharedActionProps, 'selectedAccount'>) {
  const [type, setType] = useState<AccountType>('savings');
  const [accNo, setAccNo] = useState('');
  const [holderName, setHolderName] = useState('');
  const [deposit, setDeposit] = useState('');
  const [extraParam, setExtraParam] = useState('4.5');

  const handleTypeChange = (nextType: AccountType) => {
    setType(nextType);
    setExtraParam(nextType === 'savings' ? '4.5' : '10000');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = bank.createAccount(
      type,
      accNo,
      holderName,
      parseFloat(deposit),
      parseFloat(extraParam)
    );
    onNotify(res.message, res.ok ? 'success' : 'error');
    if (res.ok && res.account) {
      onMutate();
      onSelectAccount(res.account.getAccountNumber());
      onNavigate('accounts', res.account.getAccountNumber());
    }
  };

  return (
    <div className="max-w-2xl bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
      <div>
        <h2 className="font-headline text-headline-md text-on-surface">Create New Bank Account</h2>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          Instantiates either{' '}
          <code className="font-mono text-mono-sm text-primary">SavingsAccount</code> or{' '}
          <code className="font-mono text-mono-sm text-primary">CheckingAccount</code> in{' '}
          <code className="font-mono text-mono-sm">accounts[100]</code>.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">Account Type</span>
            <select
              value={type}
              onChange={(e) => handleTypeChange(e.target.value as AccountType)}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="savings">1. Savings Account</option>
              <option value="checking">2. Checking Account</option>
            </select>
          </label>
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">Account Number</span>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={accNo}
                onChange={(e) => setAccNo(e.target.value)}
                placeholder="e.g. BF1005"
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setAccNo(bank.generateNextAccountNumber())}
                className="px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container-high cursor-pointer shrink-0"
              >
                Auto
              </button>
            </div>
          </div>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-variant">
            Account Holder Name
          </span>
          <input
            type="text"
            required
            value={holderName}
            onChange={(e) => setHolderName(e.target.value)}
            placeholder="Enter full name"
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">
              Initial Deposit (₹)
            </span>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              placeholder="5000.00"
              className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-md tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">
              {type === 'savings' ? 'Interest Rate (%)' : 'Overdraft Limit (₹)'}
            </span>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={extraParam}
              onChange={(e) => setExtraParam(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-md tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>
        </div>
        <div className="pt-2 flex flex-wrap items-center gap-gutter-sm">
          <button
            type="submit"
            className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-on-secondary-container font-label text-label-lg transition-colors duration-120 cursor-pointer"
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => onNavigate('accounts')}
            className="px-4 py-2.5 rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-high cursor-pointer"
          >
            View All Accounts
          </button>
        </div>
      </form>
    </div>
  );
}

/* 2. Deposit Money */
export function DepositView({
  bank,
  selectedAccount,
  onSelectAccount,
  onNotify,
  onMutate,
}: Omit<SharedActionProps, 'onNavigate'>) {
  const [amount, setAmount] = useState('');
  const activeAcc = selectedAccount || bank.accounts[0]?.getAccountNumber() || '';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = bank.depositMoney(activeAcc, parseFloat(amount));
    onNotify(res.message, res.ok ? 'success' : 'error');
    if (res.ok) {
      setAmount('');
      onMutate();
    }
  };

  return (
    <div className="max-w-xl bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
      <div>
        <h2 className="font-headline text-headline-md text-on-surface">Deposit Money</h2>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          Validates <code className="font-mono text-mono-sm text-primary">amount &gt; 0</code> and
          records a <code className="font-mono text-mono-sm">Deposit</code> transaction.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-variant">Select Account</span>
          <select
            value={activeAcc}
            onChange={(e) => onSelectAccount(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <AccountSelectOptions bank={bank} />
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-variant">
            Amount to Deposit (₹)
          </span>
          <input
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="2500.00"
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-md tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>
        <button
          type="submit"
          className="self-start px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-on-secondary-container font-label text-label-lg transition-colors duration-120 cursor-pointer"
        >
          Deposit Funds
        </button>
      </form>
    </div>
  );
}

/* 3. Withdraw Money */
export function WithdrawView({
  bank,
  selectedAccount,
  onSelectAccount,
  onNotify,
  onMutate,
}: Omit<SharedActionProps, 'onNavigate'>) {
  const [amount, setAmount] = useState('');
  const activeAccNo = selectedAccount || bank.accounts[0]?.getAccountNumber() || '';
  const acc = bank.findAccount(activeAccNo) || bank.accounts[0];

  const ruleText = acc
    ? acc instanceof SavingsAccount
      ? `SavingsAccount rule: max withdrawal is current balance (${formatINR(acc.getBalance())}).`
      : acc instanceof CheckingAccount
        ? `CheckingAccount rule: max withdrawal is balance + overdraft (${formatINR(
            acc.getBalance() + acc.getOverdraftLimit()
          )}).`
        : ''
    : 'No accounts available.';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = bank.withdrawMoney(activeAccNo, parseFloat(amount));
    onNotify(res.message, res.ok ? 'success' : 'error');
    if (res.ok) {
      setAmount('');
      onMutate();
    }
  };

  return (
    <div className="max-w-xl bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
      <div>
        <h2 className="font-headline text-headline-md text-on-surface">Withdraw Money</h2>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          Polymorphic <code className="font-mono text-mono-sm text-primary">acc.withdraw(amount)</code>{' '}
          validation.
        </p>
      </div>
      <div className="px-3.5 py-2.5 rounded bg-secondary-container text-on-secondary-container font-body text-body-md">
        {ruleText}
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-variant">Select Account</span>
          <select
            value={activeAccNo}
            onChange={(e) => onSelectAccount(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <AccountSelectOptions bank={bank} />
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-variant">
            Amount to Withdraw (₹)
          </span>
          <input
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1000.00"
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-md tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>
        <button
          type="submit"
          className="self-start px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-on-secondary-container font-label text-label-lg transition-colors duration-120 cursor-pointer"
        >
          Withdraw Funds
        </button>
      </form>
    </div>
  );
}

/* 4. View Balance */
export function ViewBalanceView({
  bank,
  selectedAccount,
  onSelectAccount,
  onNotify,
}: Pick<SharedActionProps, 'bank' | 'selectedAccount' | 'onSelectAccount' | 'onNotify'>) {
  const [query, setQuery] = useState(selectedAccount);

  useEffect(() => {
    setQuery(selectedAccount);
  }, [selectedAccount]);

  const acc = bank.findAccount(selectedAccount);
  const accTransactions = acc ? bank.getTransactionsForAccount(acc.getAccountNumber()) : [];

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    onSelectAccount(cleaned);
    if (!bank.findAccount(cleaned)) {
      onNotify('Account not found!', 'error');
    }
  };

  return (
    <div className="max-w-3xl flex flex-col gap-gutter-lg">
      <form
        onSubmit={handleSearch}
        className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row gap-gutter-md items-end"
      >
        <label className="flex-1 flex flex-col gap-1.5 w-full">
          <span className="font-label text-label-sm text-on-surface-variant">
            Account Number Lookup
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. BF1001"
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>
        <label className="sm:w-64 flex flex-col gap-1.5 w-full">
          <span className="font-label text-label-sm text-on-surface-variant">Quick Select</span>
          <select
            value={acc ? acc.getAccountNumber() : ''}
            onChange={(e) => {
              if (e.target.value) {
                setQuery(e.target.value);
                onSelectAccount(e.target.value);
              }
            }}
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <AccountSelectOptions bank={bank} />
          </select>
        </label>
        <button
          type="submit"
          className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-on-secondary-container font-label text-label-lg cursor-pointer shrink-0"
        >
          Lookup Account
        </button>
      </form>

      {acc ? (
        <>
          <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-mono text-mono-sm text-primary">{acc.getAccountNumber()}</span>
                <h3 className="font-headline text-headline-lg text-on-surface">
                  {acc.getHolderName()}
                </h3>
              </div>
              <span className="font-label text-label-sm text-on-surface-variant">
                {acc.getType()} Account
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-3 border-t border-outline-variant">
              <div>
                <span className="font-label text-label-sm text-outline block">
                  Current Balance
                </span>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {formatINR(acc.getBalance())}
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm text-outline block">
                  {acc instanceof SavingsAccount ? 'Interest Rate' : 'Overdraft Limit'}
                </span>
                <span className="font-headline text-headline-lg text-primary tabular-nums">
                  {acc instanceof SavingsAccount
                    ? `${acc.getInterestRate()}%`
                    : acc instanceof CheckingAccount
                      ? formatINR(acc.getOverdraftLimit())
                      : '—'}
                </span>
              </div>
            </div>
          </article>

          <div className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between">
              <h3 className="font-title text-title-md text-on-surface">
                Account Activity ({accTransactions.length})
              </h3>
              <span className="font-mono text-mono-sm text-outline">
                {acc.getAccountNumber()}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low">
                    <th className="px-gutter-md py-2.5 font-label text-label-sm text-outline">
                      Type
                    </th>
                    <th className="px-gutter-md py-2.5 font-label text-label-sm text-outline">
                      Timestamp
                    </th>
                    <th className="px-gutter-md py-2.5 font-label text-label-sm text-outline text-right">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {accTransactions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-gutter-md py-6 text-center text-on-surface-variant font-body text-body-md"
                      >
                        No transactions recorded for this account.
                      </td>
                    </tr>
                  ) : (
                    accTransactions.map((tx, idx) => {
                      const isCredit =
                        tx.type.includes('Deposit') ||
                        tx.type.includes('In') ||
                        tx.type.includes('Interest');
                      return (
                        <tr key={`${tx.timestamp}-${idx}`} className="hover:bg-surface-container-low">
                          <td className="px-gutter-md py-2.5 font-label text-label-lg text-on-surface">
                            {tx.type}
                          </td>
                          <td className="px-gutter-md py-2.5 font-body text-body-md text-on-surface-variant">
                            {formatDate(tx.timestamp)}
                          </td>
                          <td
                            className={`px-gutter-md py-2.5 text-right font-mono text-mono-md tabular-nums ${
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
        </>
      ) : (
        <div className="p-gutter-lg rounded-md bg-error-container border border-error text-on-error-container font-body text-body-md">
          Account not found!
        </div>
      )}
    </div>
  );
}

/* 5. Transfer Funds */
export function TransferView({
  bank,
  selectedAccount,
  onNotify,
  onMutate,
}: Omit<SharedActionProps, 'onSelectAccount' | 'onNavigate'>) {
  const defaultSrc = selectedAccount || bank.accounts[0]?.getAccountNumber() || '';
  const defaultDest =
    bank.accounts.find((a) => a.getAccountNumber() !== defaultSrc)?.getAccountNumber() ||
    bank.accounts[0]?.getAccountNumber() ||
    '';

  const [srcAcc, setSrcAcc] = useState(defaultSrc);
  const [destAcc, setDestAcc] = useState(defaultDest);
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = bank.transferFunds(srcAcc, destAcc, parseFloat(amount));
    onNotify(res.message, res.ok ? 'success' : 'error');
    if (res.ok) {
      setAmount('');
      onMutate();
    }
  };

  return (
    <div className="max-w-xl bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
      <div>
        <h2 className="font-headline text-headline-md text-on-surface">Transfer Funds</h2>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          Checks <code className="font-mono text-mono-sm">from.getBalance() &gt;= amount</code>,
          updates both accounts, and logs{' '}
          <code className="font-mono text-mono-sm">Transfer Out</code> &amp;{' '}
          <code className="font-mono text-mono-sm text-primary">Transfer In</code>.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-variant">Source Account</span>
          <select
            value={srcAcc}
            onChange={(e) => setSrcAcc(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <AccountSelectOptions bank={bank} />
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-variant">
            Destination Account
          </span>
          <select
            value={destAcc}
            onChange={(e) => setDestAcc(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <AccountSelectOptions bank={bank} />
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-variant">
            Transfer Amount (₹)
          </span>
          <input
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1500.00"
            className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-md tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>
        <button
          type="submit"
          className="self-start px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-on-secondary-container font-label text-label-lg cursor-pointer"
        >
          Transfer Funds
        </button>
      </form>
    </div>
  );
}

/* 6. Transaction History */
export function TransactionHistoryView({ bank }: { bank: BankingSystem }) {
  const [filterAcc, setFilterAcc] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const rawTxs =
    filterAcc === 'all' ? bank.getAllTransactions() : bank.getTransactionsForAccount(filterAcc);

  const txs = rawTxs.filter((tx) => {
    if (filterType === 'all') return true;
    return tx.type.toLowerCase().includes(filterType);
  });

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md p-gutter-md">
        <div>
          <span className="font-title text-title-md text-on-surface tabular-nums block">
            Transaction Ledger ({txs.length})
          </span>
          <span className="font-body text-body-md text-outline">
            Timestamps &amp; status tags are web prototype additions to Transaction[100][50]
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            aria-label="Filter by transaction type"
            className="px-3 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Types</option>
            <option value="deposit">Deposits</option>
            <option value="withdraw">Withdrawals</option>
            <option value="transfer">Transfers</option>
            <option value="interest">Interest</option>
          </select>
          <select
            value={filterAcc}
            onChange={(e) => setFilterAcc(e.target.value)}
            aria-label="Filter by account"
            className="px-3.5 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Accounts</option>
            <AccountSelectOptions bank={bank} />
          </select>
        </div>
      </div>

      <div className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline whitespace-nowrap">
                  Type
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline whitespace-nowrap">
                  Account No
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline whitespace-nowrap">
                  Date &amp; Time (Prototype)
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline whitespace-nowrap">
                  Status
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline text-right whitespace-nowrap">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {txs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-gutter-md py-8 text-center text-on-surface-variant font-body text-body-md"
                  >
                    No transactions found.
                  </td>
                </tr>
              ) : (
                txs.map((tx, index) => {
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
                      <td className="px-gutter-md py-3 font-mono text-mono-md text-primary whitespace-nowrap">
                        {tx.accountNumber}
                      </td>
                      <td className="px-gutter-md py-3 font-body text-body-md text-on-surface-variant whitespace-nowrap">
                        {formatDate(tx.timestamp)}
                      </td>
                      <td className="px-gutter-md py-3 font-label text-label-sm text-success whitespace-nowrap">
                        {tx.status}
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
    </div>
  );
}

/* 7. Apply Interest */
export function ApplyInterestView({
  bank,
  onNotify,
  onMutate,
}: Pick<SharedActionProps, 'bank' | 'onNotify' | 'onMutate'>) {
  const savings = bank.accounts.filter((a): a is SavingsAccount => a instanceof SavingsAccount);
  const checkingCount = bank.accounts.filter((a) => a instanceof CheckingAccount).length;

  const handleApply = (accNo: string) => {
    const res = bank.applyInterest(accNo);
    onNotify(res.message, res.ok ? 'success' : 'error');
    if (res.ok) onMutate();
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg">
        <h2 className="font-headline text-headline-md text-on-surface">Apply Savings Interest</h2>
        <p className="font-body text-body-md text-on-surface-variant mt-1">
          Only <code className="font-mono text-mono-sm text-primary">SavingsAccount</code> instances
          are eligible (<code className="font-mono text-mono-sm">acc instanceof SavingsAccount</code>
          ).{' '}
          {checkingCount > 0 && (
            <span className="text-outline">
              ({checkingCount} Checking account{checkingCount > 1 ? 's' : ''} excluded per Java rules)
            </span>
          )}
        </p>
      </div>
      {savings.length === 0 ? (
        <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg text-on-surface-variant font-body text-body-md">
          No Savings accounts found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {savings.map((acc) => {
            const preview = acc.getBalance() * (acc.getInterestRate() / 100);
            return (
              <article
                key={acc.getAccountNumber()}
                className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-mono-sm text-primary">
                      {acc.getAccountNumber()}
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">
                      {acc.getHolderName()}
                    </h3>
                  </div>
                  <span className="font-mono text-mono-sm text-primary tabular-nums">
                    {acc.getInterestRate()}% APR
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                  <div>
                    <span className="font-label text-label-sm text-outline block">Balance</span>
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      {formatINR(acc.getBalance())}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-label text-label-sm text-outline block">
                      Projected Yield
                    </span>
                    <span className="font-mono text-mono-md text-success tabular-nums">
                      +{formatINR(preview)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleApply(acc.getAccountNumber())}
                  className="w-full py-2.5 rounded bg-primary text-on-primary hover:bg-on-secondary-container font-label text-label-lg transition-colors duration-120 cursor-pointer"
                >
                  Apply Interest
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* 8. All Accounts */
export function AllAccountsView({
  bank,
  onNavigate,
}: Pick<SharedActionProps, 'bank' | 'onNavigate'>) {
  const [filterType, setFilterType] = useState<'all' | 'savings' | 'checking'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = bank.accounts.filter((a) => {
    const matchesType = filterType === 'all' || a.getType().toLowerCase() === filterType;
    const q = searchQuery.toLowerCase();
    const matchesQ =
      !q ||
      a.getAccountNumber().toLowerCase().includes(q) ||
      a.getHolderName().toLowerCase().includes(q);
    return matchesType && matchesQ;
  });

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md p-gutter-md">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by account number or holder..."
          className="sm:w-72 px-3.5 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <div className="flex items-center gap-2">
          {(['all', 'savings', 'checking'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={`px-3 py-1.5 rounded font-label text-label-sm cursor-pointer capitalize whitespace-nowrap shrink-0 transition-colors duration-120 ${
                filterType === tab
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline whitespace-nowrap">
                  Account No
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline whitespace-nowrap">
                  Holder Name
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline whitespace-nowrap">
                  Type
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline whitespace-nowrap">
                  Rate / Overdraft
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline text-right whitespace-nowrap">
                  Balance
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-outline text-right whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-gutter-md py-8 text-center text-on-surface-variant font-body text-body-md"
                  >
                    No accounts match your filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((acc) => (
                  <tr
                    key={acc.getAccountNumber()}
                    className="hover:bg-surface-container-low transition-colors duration-120"
                  >
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-primary whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onNavigate('balance', acc.getAccountNumber())}
                        className="hover:underline cursor-pointer"
                      >
                        {acc.getAccountNumber()}
                      </button>
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface whitespace-nowrap">
                      {acc.getHolderName()}
                    </td>
                    <td className="px-gutter-md py-3.5 font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                      {acc.getType()}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                      {acc instanceof SavingsAccount
                        ? `${acc.getInterestRate()}% interest`
                        : acc instanceof CheckingAccount
                          ? `${formatINR(acc.getOverdraftLimit())} overdraft`
                          : '—'}
                    </td>
                    <td className="px-gutter-md py-3.5 text-right font-mono text-mono-md text-on-surface tabular-nums whitespace-nowrap">
                      {formatINR(acc.getBalance())}
                    </td>
                    <td className="px-gutter-md py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate('balance', acc.getAccountNumber())}
                          className="px-2.5 py-1 rounded bg-surface-container-low border border-outline-variant hover:bg-surface-container-high text-on-surface font-label text-label-sm cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('deposit', acc.getAccountNumber())}
                          className="px-2.5 py-1 rounded bg-surface-container-low border border-outline-variant hover:bg-surface-container-high text-on-surface font-label text-label-sm cursor-pointer"
                        >
                          Deposit
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('withdraw', acc.getAccountNumber())}
                          className="px-2.5 py-1 rounded bg-surface-container-low border border-outline-variant hover:bg-surface-container-high text-on-surface font-label text-label-sm cursor-pointer"
                        >
                          Withdraw
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* 9. Exit / Session */
export function ExitSessionView({
  bank,
  onNavigate,
  onResetDemo,
}: {
  bank: BankingSystem;
  onNavigate: (view: ViewId) => void;
  onResetDemo: () => void;
}) {
  const totalBal = bank.accounts.reduce((s, a) => s + a.getBalance(), 0);
  return (
    <div className="max-w-2xl bg-surface-container border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg text-center items-center">
      <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
        <LogOut className="w-6 h-6" />
      </div>
      <div>
        <h2 className="font-headline text-headline-lg text-on-surface">Session Complete</h2>
        <p className="font-body text-body-lg text-primary mt-2">
          &ldquo;Thank you for using the banking system! that is made by ANujjj!&rdquo;
        </p>
        <p className="font-body text-body-md text-on-surface-variant mt-2 tabular-nums">
          Currently managing {bank.accounts.length} accounts with {formatINR(totalBal)} in total
          deposits.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-on-secondary-container font-label text-label-lg cursor-pointer"
        >
          Return to Dashboard
        </button>
        <button
          type="button"
          onClick={onResetDemo}
          className="px-5 py-2.5 rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-high cursor-pointer"
        >
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
