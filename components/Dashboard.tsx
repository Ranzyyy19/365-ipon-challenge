"use client";

import { ArrowDownRight, ArrowUpRight, CalendarDays, Check, Target } from "lucide-react";
import { CHALLENGE_LENGTH, formatPeso, getMotivation, TARGET_AMOUNT } from "@/lib/savings";

interface DashboardProps {
  completedNumbers: number[];
  startedAt: string;
  latestDepositDate: string | null;
}

export default function Dashboard({ completedNumbers, startedAt, latestDepositDate }: DashboardProps) {
  const completedCount = completedNumbers.length;
  const totalSaved = completedNumbers.reduce((sum, number) => sum + number, 0);
  const remaining = TARGET_AMOUNT - totalSaved;
  const percent = Math.round((totalSaved / TARGET_AMOUNT) * 100);
  const startedDate = new Date(startedAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
  const latestDate = latestDepositDate
    ? new Date(`${latestDepositDate}T00:00:00`).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })
    : "No deposits yet";

  return (
    <section className="dashboard-section" id="overview">
      <div className="welcome-row">
        <div><span className="eyebrow">YOUR SAVINGS SNAPSHOT</span><h2>Small steps, <span>big dreams.</span></h2><p>{getMotivation(completedCount)}</p></div>
        <div className="status-pill"><span className="status-dot" /> {completedCount === CHALLENGE_LENGTH ? "Challenge complete" : "Challenge in progress"}</div>
      </div>
      <div className="stats-grid">
        <article className="stat-card stat-card-primary">
          <div className="stat-top"><span>Total amount saved</span><span className="stat-icon peso-icon" aria-hidden="true">₱</span></div>
          <strong>{formatPeso(totalSaved)}</strong><small>of {formatPeso(TARGET_AMOUNT)} target</small>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${percent}%` }} /></div>
          <div className="progress-caption"><span>{percent}% complete</span><span>{formatPeso(remaining)} to go</span></div>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>Numbers completed</span><span className="stat-icon green-icon"><Check size={18} /></span></div>
          <strong>{completedCount}<small className="stat-of"> / {CHALLENGE_LENGTH}</small></strong><small>{CHALLENGE_LENGTH - completedCount} numbers left to save</small>
          <div className="mini-progress"><div style={{ width: `${(completedCount / CHALLENGE_LENGTH) * 100}%` }} /></div>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>Remaining savings</span><span className="stat-icon amber-icon"><Target size={18} /></span></div>
          <strong>{formatPeso(remaining)}</strong><small>Keep going at your own pace</small>
          <div className="stat-foot"><ArrowDownRight size={15} /> Every deposit gets you closer</div>
        </article>
      </div>
      <div className="challenge-meta">
        <div><span className="meta-icon"><CalendarDays size={17} /></span><span><small>Challenge started</small><strong>{startedDate}</strong></span></div>
        <div><span className="meta-icon"><ArrowUpRight size={17} /></span><span><small>Latest deposit</small><strong>{latestDate}</strong></span></div>
        <div className="meta-amount"><span><small>Total target savings</small><strong>{formatPeso(TARGET_AMOUNT)}</strong></span></div>
      </div>
      {completedCount === CHALLENGE_LENGTH && (
        <div className="completion-banner" role="status"><span>🎉</span><div><strong>You completed the 365-Day Ipon Challenge!</strong><p>You saved {formatPeso(TARGET_AMOUNT)}. Celebrate this incredible milestone!</p></div></div>
      )}
    </section>
  );
}
