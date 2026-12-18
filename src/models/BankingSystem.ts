import { formatINR } from '../utils/formatters';

export type AccountType = 'savings' | 'checking';

export interface AccountInfo {
  accountNumber: string;
  holderName: string;
  balance: number;
  type: 'Savings' | 'Checking';
}

export interface OperationResult {
  ok: boolean;
  message: string;
  account?: Account;
  from?: Account;
  to?: Account;
  interest?: number;
}

export abstract class Account {
  protected _accountNumber: string;
  protected _holderName: string;
  protected balance: number;

  constructor(accountNumber: string, holderName: string, initialDeposit: number) {
    this._accountNumber = String(accountNumber).trim();
    this._holderName = String(holderName).trim();
    this.balance = Number(initialDeposit);
  }

  getAccountNumber(): string {
    return this._accountNumber;
  }

  getHolderName(): string {
    return this._holderName;
  }

  getBalance(): number {
    return this.balance;
  }

  abstract getType(): 'Savings' | 'Checking';
  abstract deposit(amount: number): OperationResult;
  abstract withdraw(amount: number): OperationResult;

  displayAccountInfo(): AccountInfo {
    return {
      accountNumber: this._accountNumber,
      holderName: this._holderName,
      balance: this.balance,
      type: this.getType(),
    };
  }
}

export class SavingsAccount extends Account {
  private _interestRate: number;

  constructor(accNo: string, name: string, deposit: number, interestRate: number) {
    super(accNo, name, deposit);
    this._interestRate = Number(interestRate);
  }

  getType(): 'Savings' {
    return 'Savings';
  }

  getInterestRate(): number {
    return this._interestRate;
  }

  deposit(amount: number): OperationResult {
    if (amount > 0) {
      this.balance += amount;
      return { ok: true, message: `Deposited ${formatINR(amount)} successfully!` };
    }
    return { ok: false, message: 'Invalid deposit amount. Amount must be greater than ₹0.' };
  }

  withdraw(amount: number): OperationResult {
    if (amount > 0 && amount <= this.balance) {
      this.balance -= amount;
      return { ok: true, message: `Withdrawn ${formatINR(amount)} successfully!` };
    }
    return { ok: false, message: 'Insufficient balance or invalid amount!' };
  }

  applyInterest(): { ok: boolean; interest: number; message: string } {
    const interest = this.balance * (this._interestRate / 100);
    this.balance += interest;
    return {
      ok: true,
      interest,
      message: `Interest ${formatINR(interest)} applied successfully!`,
    };
  }
}

export class CheckingAccount extends Account {
  private _overdraftLimit: number;

  constructor(accNo: string, name: string, deposit: number, overdraftLimit: number) {
    super(accNo, name, deposit);
    this._overdraftLimit = Number(overdraftLimit);
  }

  getType(): 'Checking' {
    return 'Checking';
  }

  getOverdraftLimit(): number {
    return this._overdraftLimit;
  }

  deposit(amount: number): OperationResult {
    if (amount > 0) {
      this.balance += amount;
      return { ok: true, message: `Deposited ${formatINR(amount)} successfully!` };
    }
    return { ok: false, message: 'Invalid deposit amount. Amount must be greater than ₹0.' };
  }

  withdraw(amount: number): OperationResult {
    if (amount > 0 && amount <= this.balance + this._overdraftLimit) {
      this.balance -= amount;
      return { ok: true, message: `Withdrawn ${formatINR(amount)} successfully!` };
    }
    return { ok: false, message: 'Withdrawal exceeds overdraft limit or invalid amount!' };
  }
}

export class Transaction {
  type: string;
  amount: number;
  accountNumber: string;
  timestamp: string;
  status: string;

  constructor(
    type: string,
    amount: number,
    accountNumber: string,
    timestamp?: string,
    status?: string
  ) {
    this.type = type;
    this.amount = Number(amount);
    this.accountNumber = accountNumber;
    this.timestamp = timestamp || new Date().toISOString();
    this.status = status || 'Success';
  }

  printTransaction(): string {
    return `${this.type}: ${formatINR(this.amount)}`;
  }
}

const STORAGE_KEY = 'bankflow_prototype_v1';

interface PersistedAccount {
  type: AccountType;
  accountNumber: string;
  holderName: string;
  balance: number;
  extra: number;
}

interface PersistedTransaction {
  type: string;
  amount: number;
  accountNumber: string;
  timestamp: string;
  status: string;
}

export class BankingSystem {
  readonly MAX_ACCOUNTS = 100;
  readonly MAX_TX_PER_ACCOUNT = 50;
  accounts: Account[] = [];
  transactions: Transaction[][] = [];

  findAccount(accNo: string): Account | null {
    const target = String(accNo).trim();
    for (let i = 0; i < this.accounts.length; i++) {
      if (this.accounts[i].getAccountNumber() === target) {
        return this.accounts[i];
      }
    }
    return null;
  }

  getAccountIndex(accNo: string): number {
    const target = String(accNo).trim();
    for (let i = 0; i < this.accounts.length; i++) {
      if (this.accounts[i].getAccountNumber() === target) {
        return i;
      }
    }
    return -1;
  }

  createAccount(
    type: AccountType,
    accNo: string,
    name: string,
    initialDeposit: number,
    extraParam: number
  ): OperationResult {
    if (this.accounts.length >= this.MAX_ACCOUNTS) {
      return { ok: false, message: 'Account capacity reached (max 100 accounts).' };
    }
    const cleanNo = String(accNo).trim();
    const cleanName = String(name).trim();
    if (!cleanNo || !cleanName) {
      return { ok: false, message: 'Account number and holder name are required.' };
    }
    if (this.findAccount(cleanNo)) {
      return { ok: false, message: `Account number ${cleanNo} already exists.` };
    }
    if (Number.isNaN(initialDeposit) || initialDeposit < 0) {
      return { ok: false, message: 'Initial deposit cannot be negative.' };
    }
    if (Number.isNaN(extraParam) || extraParam < 0) {
      return {
        ok: false,
        message: `${type === 'savings' ? 'Interest rate' : 'Overdraft limit'} cannot be negative.`,
      };
    }

    let acc: Account;
    if (type === 'savings') {
      acc = new SavingsAccount(cleanNo, cleanName, initialDeposit, extraParam);
    } else if (type === 'checking') {
      acc = new CheckingAccount(cleanNo, cleanName, initialDeposit, extraParam);
    } else {
      return { ok: false, message: 'Invalid account type!' };
    }

    this.accounts.push(acc);
    const idx = this.accounts.length - 1;
    this.transactions[idx] = [];
    if (initialDeposit > 0) {
      this.transactions[idx].push(new Transaction('Initial Deposit', initialDeposit, cleanNo));
    }
    this.save();
    return { ok: true, account: acc, message: `Account ${cleanNo} created successfully!` };
  }

  depositMoney(accNo: string, amount: number): OperationResult {
    const acc = this.findAccount(accNo);
    if (!acc) return { ok: false, message: 'Account not found!' };
    const amt = Number(amount);
    if (Number.isNaN(amt)) return { ok: false, message: 'Invalid deposit amount.' };
    const res = acc.deposit(amt);
    if (!res.ok) return res;

    const idx = this.getAccountIndex(accNo);
    if (this.transactions[idx].length < this.MAX_TX_PER_ACCOUNT) {
      this.transactions[idx].push(new Transaction('Deposit', amt, acc.getAccountNumber()));
    }
    this.save();
    return { ok: true, account: acc, message: res.message };
  }

  withdrawMoney(accNo: string, amount: number): OperationResult {
    const acc = this.findAccount(accNo);
    if (!acc) return { ok: false, message: 'Account not found!' };
    const amt = Number(amount);
    if (Number.isNaN(amt)) return { ok: false, message: 'Invalid withdrawal amount.' };
    const res = acc.withdraw(amt);
    if (!res.ok) return res;

    const idx = this.getAccountIndex(accNo);
    if (this.transactions[idx].length < this.MAX_TX_PER_ACCOUNT) {
      this.transactions[idx].push(new Transaction('Withdraw', amt, acc.getAccountNumber()));
    }
    this.save();
    return { ok: true, account: acc, message: res.message };
  }

  transferFunds(srcAcc: string, destAcc: string, amount: number): OperationResult {
    const from = this.findAccount(srcAcc);
    const to = this.findAccount(destAcc);
    if (!from || !to) return { ok: false, message: 'One or both accounts not found!' };
    if (from.getAccountNumber() === to.getAccountNumber()) {
      return { ok: false, message: 'Source and destination accounts must be different.' };
    }
    const amt = Number(amount);
    if (Number.isNaN(amt) || amt <= 0) {
      return { ok: false, message: 'Transfer amount must be greater than ₹0.' };
    }
    if (from.getBalance() >= amt) {
      from.withdraw(amt);
      to.deposit(amt);
      const srcIdx = this.getAccountIndex(srcAcc);
      const destIdx = this.getAccountIndex(destAcc);
      if (this.transactions[srcIdx].length < this.MAX_TX_PER_ACCOUNT) {
        this.transactions[srcIdx].push(
          new Transaction('Transfer Out', amt, from.getAccountNumber())
        );
      }
      if (this.transactions[destIdx].length < this.MAX_TX_PER_ACCOUNT) {
        this.transactions[destIdx].push(
          new Transaction('Transfer In', amt, to.getAccountNumber())
        );
      }
      this.save();
      return { ok: true, from, to, message: 'Funds transferred successfully!' };
    }
    return { ok: false, message: 'Insufficient funds in source account!' };
  }

  applyInterest(accNo: string): OperationResult {
    const acc = this.findAccount(accNo);
    if (!acc || !(acc instanceof SavingsAccount)) {
      return { ok: false, message: 'Invalid account or not a savings account!' };
    }
    const res = acc.applyInterest();
    const idx = this.getAccountIndex(accNo);
    if (res.interest > 0 && this.transactions[idx].length < this.MAX_TX_PER_ACCOUNT) {
      this.transactions[idx].push(
        new Transaction('Interest Applied', res.interest, acc.getAccountNumber())
      );
    }
    this.save();
    return { ok: true, account: acc, interest: res.interest, message: res.message };
  }

  getAllTransactions(): Transaction[] {
    const all: Transaction[] = [];
    for (let i = 0; i < this.transactions.length; i++) {
      const list = this.transactions[i] || [];
      for (let j = 0; j < list.length; j++) {
        all.push(list[j]);
      }
    }
    return all.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  getTransactionsForAccount(accNo: string): Transaction[] {
    const idx = this.getAccountIndex(accNo);
    if (idx === -1) return [];
    return [...(this.transactions[idx] || [])].reverse();
  }

  generateNextAccountNumber(): string {
    const next = 1001 + this.accounts.length;
    let candidate = `BF${next}`;
    while (this.findAccount(candidate)) {
      candidate = `BF${Math.floor(1000 + Math.random() * 9000)}`;
    }
    return candidate;
  }

  save(): void {
    try {
      const payload = {
        accounts: this.accounts.map((a): PersistedAccount => ({
          type: a instanceof SavingsAccount ? 'savings' : 'checking',
          accountNumber: a.getAccountNumber(),
          holderName: a.getHolderName(),
          balance: a.getBalance(),
          extra:
            a instanceof SavingsAccount
              ? a.getInterestRate()
              : a instanceof CheckingAccount
                ? a.getOverdraftLimit()
                : 0,
        })),
        transactions: this.transactions,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  load(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          accounts?: PersistedAccount[];
          transactions?: PersistedTransaction[][];
        };
        if (Array.isArray(parsed.accounts) && parsed.accounts.length > 0) {
          this.accounts = parsed.accounts.map((a) =>
            a.type === 'savings'
              ? new SavingsAccount(a.accountNumber, a.holderName, a.balance, a.extra)
              : new CheckingAccount(a.accountNumber, a.holderName, a.balance, a.extra)
          );
          this.transactions = (parsed.transactions || []).map((list) =>
            (list || []).map(
              (t) => new Transaction(t.type, t.amount, t.accountNumber, t.timestamp, t.status)
            )
          );
          return;
        }
      }
    } catch {
      // Fall back to demo seed
    }
    this.seedDemoData();
  }

  seedDemoData(): void {
    this.accounts = [
      new SavingsAccount('BF1001', 'Anuj Tiwari', 54200.0, 4.5),
      new CheckingAccount('BF1002', 'Priya Sharma', 32800.0, 15000.0),
      new SavingsAccount('BF1003', 'Aarav Verma', 78500.0, 5.25),
      new CheckingAccount('BF1004', 'Neha Patel', 19000.0, 10000.0),
    ];
    const now = Date.now();
    this.transactions = [
      [
        new Transaction('Initial Deposit', 45000, 'BF1001', new Date(now - 86400000 * 3).toISOString()),
        new Transaction('Deposit', 12200, 'BF1001', new Date(now - 86400000 * 2).toISOString()),
        new Transaction('Transfer Out', 3000, 'BF1001', new Date(now - 3600000 * 5).toISOString()),
      ],
      [
        new Transaction('Initial Deposit', 30000, 'BF1002', new Date(now - 86400000 * 4).toISOString()),
        new Transaction('Transfer In', 3000, 'BF1002', new Date(now - 3600000 * 5).toISOString()),
        new Transaction('Withdraw', 200, 'BF1002', new Date(now - 3600000 * 2).toISOString()),
      ],
      [
        new Transaction('Initial Deposit', 78500, 'BF1003', new Date(now - 86400000 * 5).toISOString()),
      ],
      [
        new Transaction('Initial Deposit', 25000, 'BF1004', new Date(now - 86400000 * 2).toISOString()),
        new Transaction('Withdraw', 6000, 'BF1004', new Date(now - 3600000 * 8).toISOString()),
      ],
    ];
    this.save();
  }
}
