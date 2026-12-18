import { ExternalLink, RotateCcw } from 'lucide-react';
import { BankingSystem } from '../models/BankingSystem';
import { formatINR } from '../utils/formatters';

interface SettingsAboutViewProps {
  bank: BankingSystem;
  onResetDemo: () => void;
  onOpenOopModal: () => void;
}

export function SettingsAboutView({
  bank,
  onResetDemo,
  onOpenOopModal,
}: SettingsAboutViewProps) {
  const totalBalance = bank.accounts.reduce((sum, a) => sum + a.getBalance(), 0);
  const totalTransactions = bank.getAllTransactions().length;

  return (
    <div className="flex flex-col gap-gutter-lg max-w-5xl">
      {/* Project & Academic Information */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              BANKFLOW — Banking Management System
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-0.5">
              B.Tech Minor Project · Object-Oriented Java Architecture &amp; Web Prototype
            </p>
          </div>
          <a
            href="https://github.com/anujtiwari2403-alt/BankFlow"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-label-sm whitespace-nowrap shrink-0"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
            <dt className="font-label text-label-sm text-outline">Developer</dt>
            <dd className="font-title text-title-md text-on-surface mt-1">Anuj Tiwari</dd>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
            <dt className="font-label text-label-sm text-outline">Institution</dt>
            <dd className="font-title text-title-md text-on-surface mt-1">
              Technocrats Institute of Technology, Bhopal
            </dd>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
            <dt className="font-label text-label-sm text-outline">University &amp; Session</dt>
            <dd className="font-title text-title-md text-on-surface mt-1">RGPV · 2024–2028</dd>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md sm:col-span-2 lg:col-span-3">
            <dt className="font-label text-label-sm text-outline">Branch &amp; Specialization</dt>
            <dd className="font-title text-title-md text-on-surface mt-1">
              Computer Science &amp; Engineering – AIML
            </dd>
          </div>
        </dl>
      </section>

      {/* Five Java Classes & OOP Principles */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Original Java OOP Architecture (BankingSystem.java)
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Five core classes demonstrating abstraction, encapsulation, inheritance, polymorphism, and method overriding.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOopModal}
            className="self-start sm:self-auto px-3.5 py-2 rounded bg-surface-container-low border border-outline-variant hover:bg-surface-container-high font-label text-label-sm text-on-surface cursor-pointer whitespace-nowrap shrink-0"
          >
            Open Source Audit
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
            <span className="font-mono text-mono-sm text-primary">1. abstract class Account</span>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              <strong>Abstraction &amp; Encapsulation:</strong> Holds private/protected{' '}
              <code className="text-on-surface">accountNumber</code>,{' '}
              <code className="text-on-surface">holderName</code>, and{' '}
              <code className="text-on-surface">balance</code>; declares abstract{' '}
              <code className="text-on-surface">deposit()</code> and{' '}
              <code className="text-on-surface">withdraw()</code>.
            </p>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
            <span className="font-mono text-mono-sm text-primary">
              2. class SavingsAccount extends Account
            </span>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              <strong>Inheritance &amp; Method Overriding:</strong> Enforces{' '}
              <code className="text-on-surface">amount &lt;= balance</code> in{' '}
              <code className="text-on-surface">withdraw()</code> and computes interest via{' '}
              <code className="text-on-surface">balance * (interestRate / 100)</code>.
            </p>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
            <span className="font-mono text-mono-sm text-primary">
              3. class CheckingAccount extends Account
            </span>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              <strong>Polymorphism &amp; Overdraft:</strong> Overrides{' '}
              <code className="text-on-surface">withdraw()</code> to allow withdrawals up to{' '}
              <code className="text-on-surface">balance + overdraftLimit</code>.
            </p>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md">
            <span className="font-mono text-mono-sm text-primary">
              4. Transaction &amp; 5. BankingSystem
            </span>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              <strong>Ledger &amp; Menu Engine:</strong> Fixed-capacity{' '}
              <code className="text-on-surface">Account[100]</code> &amp;{' '}
              <code className="text-on-surface">Transaction[100][50]</code> arrays,{' '}
              <code className="text-on-surface">findAccount()</code>, and all 9 console operations.
            </p>
          </div>
        </div>
      </section>

      {/* Transparency: Original Java vs Web Prototype Additions */}
      <section className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant">
          <h2 className="font-headline text-headline-md text-on-surface">
            Original Java Scope vs. Web Prototype Additions
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Clear distinction between the console Java codebase and browser-side prototype enhancements.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="px-gutter-md py-2.5 font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                  Capability
                </th>
                <th className="px-gutter-md py-2.5 font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                  Original Java (BankingSystem.java)
                </th>
                <th className="px-gutter-md py-2.5 font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                  Web Prototype Addition
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-body text-body-md">
              <tr>
                <td className="px-gutter-md py-3 font-label text-on-surface whitespace-nowrap">
                  Data Storage
                </td>
                <td className="px-gutter-md py-3 text-on-surface-variant">
                  In-memory arrays (<code className="font-mono text-mono-sm">Account[100]</code>); no database
                </td>
                <td className="px-gutter-md py-3 text-primary">
                  Browser <code className="font-mono text-mono-sm">localStorage</code> persistence across refreshes
                </td>
              </tr>
              <tr>
                <td className="px-gutter-md py-3 font-label text-on-surface whitespace-nowrap">
                  Validation &amp; Logging
                </td>
                <td className="px-gutter-md py-3 text-on-surface-variant">
                  Console validation; logs failed deposit/withdraw calls
                </td>
                <td className="px-gutter-md py-3 text-primary">
                  Rejects invalid/duplicate inputs cleanly; adds timestamps &amp; status
                </td>
              </tr>
              <tr>
                <td className="px-gutter-md py-3 font-label text-on-surface whitespace-nowrap">
                  Security &amp; Network
                </td>
                <td className="px-gutter-md py-3 text-on-surface-variant">
                  Single-user CLI; no authentication, encryption, or REST API
                </td>
                <td className="px-gutter-md py-3 text-primary">
                  Client-side interactive React UI with sample demo dataset
                </td>
              </tr>
              <tr>
                <td className="px-gutter-md py-3 font-label text-on-surface whitespace-nowrap">
                  Analytics &amp; Search
                </td>
                <td className="px-gutter-md py-3 text-on-surface-variant">
                  Linear <code className="font-mono text-mono-sm">findAccount()</code> lookup by account number
                </td>
                <td className="px-gutter-md py-3 text-primary">
                  Live portfolio KPIs, Recharts distribution chart, search &amp; filters
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Sample Data & Prototype Controls */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-title text-title-md text-on-surface">
            Sample Data &amp; LocalStorage State
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-0.5 tabular-nums">
            Currently storing {bank.accounts.length} accounts ({formatINR(totalBalance)}) and{' '}
            {totalTransactions} ledger entries in browser <code className="font-mono text-mono-sm">localStorage</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface-container-low border border-outline-variant hover:bg-surface-container-high text-on-surface font-label text-label-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Restore Sample Data</span>
        </button>
      </section>
    </div>
  );
}
