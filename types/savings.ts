export interface Deposit {
  number: number;
  amount: number;
  date: string;
  notes: string;
}

export interface RemovedDeposit extends Deposit {
  removedAt: string;
  reason: string;
}

export interface SavingsData {
  version: 1;
  startedAt: string;
  deposits: Record<number, Deposit>;
  removalHistory: RemovedDeposit[];
}

export type NumberFilter = "all" | "completed" | "uncompleted";
export type AccentColor = "emerald" | "blue" | "violet" | "rose" | "amber";
