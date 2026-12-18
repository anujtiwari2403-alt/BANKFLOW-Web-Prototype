import { useEffect } from 'react';
import { X } from 'lucide-react';

interface OopAuditModalProps {
  open: boolean;
  onClose: () => void;
}

export function OopAuditModal({ open, onClose }: OopAuditModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-sidebar/50 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="oop-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container border border-outline-variant rounded-lg max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md bg-surface-container-low">
          <div>
            <h2 id="oop-modal-title" className="font-headline text-headline-md text-on-surface">
              Java OOP Architecture &amp; Source Audit
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Faithful mapping from BankingSystem.java
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
              <span className="font-mono text-mono-sm text-primary">abstract class Account</span>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Encapsulates <code className="text-on-surface">accountNumber</code>,{' '}
                <code className="text-on-surface">holderName</code>, and protected{' '}
                <code className="text-on-surface">balance</code>. Declares abstract{' '}
                <code className="text-on-surface">deposit()</code> and{' '}
                <code className="text-on-surface">withdraw()</code>.
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
              <span className="font-mono text-mono-sm text-primary">
                SavingsAccount extends Account
              </span>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Overrides <code className="text-on-surface">withdraw()</code> (
                <code className="text-on-surface">amount &lt;= balance</code>) and implements{' '}
                <code className="text-on-surface">applyInterest()</code> using{' '}
                <code className="text-on-surface">balance * (interestRate / 100)</code>.
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
              <span className="font-mono text-mono-sm text-primary">
                CheckingAccount extends Account
              </span>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Overrides <code className="text-on-surface">withdraw()</code> to permit overdrafts
                up to <code className="text-on-surface">balance + overdraftLimit</code>.
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
              <span className="font-mono text-mono-sm text-primary">
                Transaction &amp; BankingSystem
              </span>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Stores <code className="text-on-surface">Account[100]</code>,{' '}
                <code className="text-on-surface">Transaction[100][50]</code>, linear{' '}
                <code className="text-on-surface">findAccount()</code>, and all 9 menu operations.
              </p>
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-2">
            <h3 className="font-title text-title-md text-on-surface">
              Original Java Limitations vs. Web Prototype Safeguards
            </h3>
            <ul className="list-disc pl-5 font-body text-body-md text-on-surface-variant flex flex-col gap-1.5">
              <li>
                <strong className="text-on-surface">Failed transaction logging:</strong> Original
                Java <code className="text-primary">depositMoney()</code> and{' '}
                <code className="text-primary">withdrawMoney()</code> append a{' '}
                <code className="text-primary">Transaction</code> even when validation fails. This
                web prototype rejects invalid amounts and never records failed transactions as
                successful.
              </li>
              <li>
                <strong className="text-on-surface">Transfer rules:</strong> Original{' '}
                <code className="text-primary">transferFunds()</code> checks{' '}
                <code className="text-primary">from.getBalance() &gt;= amount</code>. The web
                prototype preserves this rule and additionally blocks negative/zero amounts and
                self-transfers.
              </li>
              <li>
                <strong className="text-on-surface">Interest logging &amp; duplicates:</strong> Web
                prototype prevents duplicate account numbers and logs an{' '}
                <code className="text-primary">Interest Applied</code> entry when{' '}
                <code className="text-primary">applyInterest()</code> runs.
              </li>
              <li>
                <strong className="text-on-surface">Scope accuracy:</strong> Original Java app uses
                in-memory arrays with no database, authentication, encryption, or REST API;{' '}
                <code className="text-primary">localStorage</code> is used here only for browser
                prototype persistence.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
