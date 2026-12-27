import type { Deposit, RemovedDeposit, SavingsData } from "@/types/savings";

export const CHALLENGE_LENGTH = 365;
export const TARGET_AMOUNT = (CHALLENGE_LENGTH * (CHALLENGE_LENGTH + 1)) / 2;
export const STORAGE_KEY = "ipon-challenge-data-v1";

export function createInitialData(now = new Date()): SavingsData {
  return { version: 1, startedAt: now.toISOString(), deposits: {}, removalHistory: [] };
}

export function formatPeso(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isValidDeposit(value: unknown, key?: string): value is Deposit {
  if (!value || typeof value !== "object") return false;
  const deposit = value as Partial<Deposit>;
  const number = Number(deposit.number);
  return Number.isInteger(number)
    && number >= 1
    && number <= CHALLENGE_LENGTH
    && (key === undefined || String(number) === key)
    && deposit.amount === number
    && typeof deposit.date === "string"
    && !Number.isNaN(Date.parse(deposit.date))
    && typeof deposit.notes === "string";
}

function isValidRemovedDeposit(value: unknown): value is RemovedDeposit {
  if (!value || typeof value !== "object") return false;
  const removed = value as Partial<RemovedDeposit>;
  return isValidDeposit(value)
    && typeof removed.removedAt === "string"
    && !Number.isNaN(Date.parse(removed.removedAt))
    && typeof removed.reason === "string"
    && removed.reason.trim().length > 0
    && removed.reason.length <= 240;
}

export function parseSavingsData(value: unknown): SavingsData | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Partial<SavingsData>;
  if (
    data.version !== 1
    || typeof data.startedAt !== "string"
    || Number.isNaN(Date.parse(data.startedAt))
    || !data.deposits
    || typeof data.deposits !== "object"
    || Array.isArray(data.deposits)
  ) return null;

  const deposits: Record<number, Deposit> = {};
  for (const [key, deposit] of Object.entries(data.deposits)) {
    if (!isValidDeposit(deposit, key)) return null;
    deposits[deposit.number] = deposit;
  }
  const savedRemovalHistory = data.removalHistory ?? [];
  if (!Array.isArray(savedRemovalHistory)) return null;
  const removalHistory: RemovedDeposit[] = [];
  for (const removed of savedRemovalHistory) {
    if (!isValidRemovedDeposit(removed)) return null;
    removalHistory.push(removed);
  }
  return { version: 1, startedAt: data.startedAt, deposits, removalHistory };
}

export function getMotivation(completedCount: number): string {
  if (completedCount === 0) return "Every great goal starts with your first peso.";
  if (completedCount === CHALLENGE_LENGTH) return "You did it! Your 365-day challenge is complete.";
  const progress = (completedCount / CHALLENGE_LENGTH) * 100;
  if (progress < 10) return "A little progress each day adds up to something big.";
  if (progress < 35) return "You’re building a brilliant savings habit. Keep going!";
  if (progress < 70) return "Look how far you’ve come. Your future self says thanks.";
  return "The finish line is in sight. You’ve got this!";
}

export function toCsv(deposits: Deposit[]): string {
  const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  return [
    ["Challenge number", "Amount (PHP)", "Date deposited", "Notes"].map(escape).join(","),
    ...deposits.map((deposit) =>
      [deposit.number, deposit.amount, deposit.date, deposit.notes].map(escape).join(","),
    ),
  ].join("\r\n");
}
