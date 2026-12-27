"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine, Check, ChevronDown, CircleHelp, FileDown, Heart, History,
  Moon, Palette, PartyPopper, Search, Shuffle, Sun, Upload, Wallet, X,
} from "lucide-react";
import Dashboard from "@/components/Dashboard";
import DepositModal from "@/components/DepositModal";
import GuidedTour, { TOUR_STEPS } from "@/components/GuidedTour";
import Modal from "@/components/Modal";
import type { AccentColor, Deposit, NumberFilter, RemovedDeposit, SavingsData } from "@/types/savings";
import {
  CHALLENGE_LENGTH, createInitialData, formatPeso, parseSavingsData,
  STORAGE_KEY, TARGET_AMOUNT, toCsv,
} from "@/lib/savings";

const ACCENT_STORAGE_KEY = "ipon-challenge-accent";
const ACCENT_COLORS: { id: AccentColor; label: string; swatch: string }[] = [
  { id: "emerald", label: "Emerald", swatch: "#17834e" },
  { id: "blue", label: "Blue", swatch: "#2878c8" },
  { id: "violet", label: "Violet", swatch: "#7856c5" },
  { id: "rose", label: "Rose", swatch: "#d64c75" },
  { id: "amber", label: "Amber", swatch: "#b87916" },
];

export default function SavingsTracker() {
  const [data, setData] = useState<SavingsData>(() => createInitialData());
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<NumberFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showCongratulations, setShowCongratulations] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [showTourAfterCredits, setShowTourAfterCredits] = useState(true);
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [accentColor, setAccentColor] = useState<AccentColor>("emerald");
  const [showAccentPicker, setShowAccentPicker] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseSavingsData(JSON.parse(saved));
        if (parsed) setData(parsed);
        else {
          window.localStorage.removeItem(STORAGE_KEY);
          setToast("Saved data was invalid, so a fresh challenge was started.");
        }
      }
      const hasSeenWelcome = window.localStorage.getItem("ipon-challenge-credits-dismissed") === "true";
      if (window.localStorage.getItem("ipon-challenge-theme") === "dark") setDarkMode(true);
      const savedAccent = window.localStorage.getItem(ACCENT_STORAGE_KEY);
      const validAccent = ACCENT_COLORS.find((color) => color.id === savedAccent);
      if (validAccent) setAccentColor(validAccent.id);
      if (!hasSeenWelcome) {
        setShowCredits(true);
      } else {
        setShowTour(true);
      }
    } catch (error) {
      console.error("Could not load saved challenge data.", error);
      setToast("We couldn't read saved data. You can restore a backup from Settings.");
      setShowCredits(true);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Could not save challenge data.", error);
      setToast("Your browser couldn't save this change. Check available storage space.");
    }
  }, [data, hydrated]);

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3800);
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [toast]);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    document.documentElement.dataset.accent = accentColor;
    if (hydrated) {
      try {
        window.localStorage.setItem("ipon-challenge-theme", darkMode ? "dark" : "light");
        window.localStorage.setItem(ACCENT_STORAGE_KEY, accentColor);
      } catch (error) {
        console.error("Could not save appearance preferences.", error);
      }
    }
  }, [accentColor, darkMode, hydrated]);

  const deposits = useMemo(
    () => Object.values(data.deposits).sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number),
    [data.deposits],
  );
  const completedNumbers = useMemo(() => Object.keys(data.deposits).map(Number), [data.deposits]);
  const selectedDeposit = selectedNumber === null ? undefined : data.deposits[selectedNumber];
  const filteredNumbers = useMemo(() => {
    const term = search.trim();
    return Array.from({ length: CHALLENGE_LENGTH }, (_, index) => index + 1).filter((number) => {
      if (term && String(number) !== term) return false;
      const completed = Boolean(data.deposits[number]);
      return filter === "all" || (filter === "completed" ? completed : !completed);
    });
  }, [data.deposits, filter, search]);
  const totalSaved = completedNumbers.reduce((sum, number) => sum + number, 0);
  const latestDepositDate = deposits[0]?.date ?? null;
  const progress = Math.round((totalSaved / TARGET_AMOUNT) * 100);

  useEffect(() => {
    if (hydrated && completedNumbers.length === CHALLENGE_LENGTH) {
      setShowCongratulations(true);
    }
  }, [completedNumbers.length, hydrated]);

  const notify = (message: string) => setToast(message);
  const finishTour = () => setShowTour(false);
  const nextTourStep = () => {
    if (tourStep === TOUR_STEPS.length - 1) {
      finishTour();
      return;
    }
    setTourStep((step) => step + 1);
  };
  const previousTourStep = () => setTourStep((step) => Math.max(0, step - 1));
  const replayTour = () => {
    setFilter("all");
    setSearch("");
    setTourStep(0);
    setShowTour(true);
  };
  const dismissCredits = () => {
    setShowCredits(false);
    try {
      window.localStorage.setItem("ipon-challenge-credits-dismissed", "true");
    } catch (error) {
      console.error("Could not save the credits dialog preference.", error);
      notify("The credits dialog may appear again next time because this preference couldn't be saved.");
    }
    if (showTourAfterCredits) setShowTour(true);
  };
  const openCreatorCredits = () => {
    setShowTourAfterCredits(false);
    setShowCredits(true);
  };
  const saveDeposit = (deposit: Deposit) => {
    setData((current) => ({ ...current, deposits: { ...current.deposits, [deposit.number]: deposit } }));
    setSelectedNumber(null);
    notify(`Number ${deposit.number} added to your savings!`);
  };
  const removeDeposit = (number: number, reason: string) => {
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      notify("Enter a reason before removing this deposit.");
      return;
    }
    if (!data.deposits[number]) {
      notify("This deposit is no longer available to remove.");
      return;
    }
    const removedAt = new Date().toISOString();
    setData((current) => {
      const removed = current.deposits[number];
      if (!removed) return current;
      const nextDeposits = { ...current.deposits };
      delete nextDeposits[number];
      const removal: RemovedDeposit = { ...removed, reason: trimmedReason, removedAt };
      return {
        ...current,
        deposits: nextDeposits,
        removalHistory: [removal, ...current.removalHistory],
      };
    });
    setSelectedNumber(null);
    notify(`Number ${number} is available again. Reason saved.`);
  };
  const exportJson = () => {
    downloadFile(`ipon-challenge-backup-${dateStamp()}.json`, JSON.stringify(data, null, 2), "application/json");
    notify("Your backup file is ready to save.");
  };
  const exportCsv = () => {
    downloadFile(`ipon-challenge-history-${dateStamp()}.csv`, toCsv(deposits), "text/csv;charset=utf-8");
    notify("Your savings history was exported.");
  };
  const importJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed = parseSavingsData(JSON.parse(await file.text()));
      if (!parsed) throw new Error("The backup file format is not valid.");
      setData(parsed);
      notify("Backup restored successfully.");
    } catch (error) {
      console.error("Could not import savings backup.", error);
      notify(error instanceof Error ? error.message : "Could not read that backup file.");
    }
  };
  const resetChallenge = () => {
    setData(createInitialData());
    setShowResetConfirm(false);
    notify("Your challenge has been reset.");
  };
  const pickRandomNumber = () => {
    const available = Array.from({ length: CHALLENGE_LENGTH }, (_, index) => index + 1)
      .filter((number) => !data.deposits[number]);
    if (available.length === 0) {
      notify("You’ve completed every number. Congratulations!");
      return;
    }
    const number = available[Math.floor(Math.random() * available.length)];
    setFilter("all");
    setSearch("");
    setSelectedNumber(number);
  };
  const sectionNav = (section: string) => document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="365-Day Ipon Challenge home"><span className="brand-mark"><Wallet size={21} strokeWidth={2.2} /></span><span>365-Day <b>Ipon</b> Challenge</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <button className="nav-link active" onClick={() => sectionNav("overview")}>Overview</button>
          <button className="nav-link" onClick={() => sectionNav("challenge")}>Challenge</button>
          <button className="nav-link" onClick={() => sectionNav("history")}>History</button>
        </nav>
        <div className="top-actions">
          <button className="icon-button theme-toggle" aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setDarkMode(!darkMode)}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
          <div className="accent-picker">
            <button className="icon-button accent-toggle" aria-label="Choose accent color" aria-expanded={showAccentPicker} onClick={() => setShowAccentPicker(!showAccentPicker)}><Palette size={18} /></button>
            {showAccentPicker && (
              <div className="accent-popover" role="group" aria-label="Choose accent color">
                <strong>Accent color</strong>
                <div className="accent-options">
                  {ACCENT_COLORS.map((color) => (
                    <button
                      key={color.id}
                      className={`accent-swatch ${accentColor === color.id ? "selected" : ""}`}
                      style={{ backgroundColor: color.swatch }}
                      aria-label={`${color.label} accent`}
                      aria-pressed={accentColor === color.id}
                      title={color.label}
                      onClick={() => {
                        setAccentColor(color.id);
                        setShowAccentPicker(false);
                      }}
                    >
                      {accentColor === color.id && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button className="button button-outline settings-export" aria-label="Export backup" title="Export backup" onClick={exportJson}><ArrowDownToLine size={16} /><span>Backup</span></button>
        </div>
      </header>

      <div className="page-content" id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="kicker-star">✳</span> YOUR YEAR, YOUR PACE</div>
            <h1>Make saving<br />a <span>daily win.</span></h1>
            <p>Pick a number, save that amount, and watch your little wins grow into something wonderful.</p>
            <div className="hero-buttons">
              <button className="button button-primary hero-cta" onClick={() => sectionNav("challenge")}>Go to my challenge <ChevronDown size={16} /></button>
              <button className="button button-outline hero-random" onClick={pickRandomNumber}><Shuffle size={15} /> Pick a random number</button>
            </div>
          </div>
          <div className="hero-art" aria-label="Savings goal illustration">
            <div className="art-sun" /><div className="art-card art-card-back"><span>ONE DAY AT A TIME</span><i>✦</i></div>
            <div className="art-card art-card-front">
              <span className="art-label"><Heart size={13} fill="currentColor" /> SAVINGS GOAL</span><strong>{formatPeso(TARGET_AMOUNT)}</strong>
              <div className="art-progress"><span style={{ width: `${progress}%` }} /></div><small>{formatPeso(totalSaved)} saved so far</small>
            </div>
            <div className="coin coin-one">₱</div><div className="coin coin-two">₱</div><div className="art-sparkle sparkle-one">✦</div><div className="art-sparkle sparkle-two">✳</div>
          </div>
          <div className="hero-bottom-note"><span className="note-line" /> A little today. A lot tomorrow.</div>
        </section>

        <Dashboard completedNumbers={completedNumbers} startedAt={data.startedAt} latestDepositDate={latestDepositDate} />

        <section className="challenge-section" id="challenge">
          <div className="section-heading">
            <div><span className="eyebrow">THE FUN PART</span><h2>Your challenge board</h2><p>Choose any number to save that amount. No order, no pressure.</p></div>
            <div className="board-count"><strong>{completedNumbers.length}</strong><span>of {CHALLENGE_LENGTH} done</span></div>
          </div>
          <div className="board-toolbar">
            <div className="filter-tabs" role="group" aria-label="Filter numbers">
              {(["all", "completed", "uncompleted"] as NumberFilter[]).map((value) => (
                <button key={value} className={`filter-tab ${filter === value ? "selected" : ""}`} onClick={() => setFilter(value)}>
                  {value === "all" ? "All numbers" : value === "completed" ? "Completed" : "Uncompleted"}
                  <span>{value === "all" ? CHALLENGE_LENGTH : value === "completed" ? completedNumbers.length : CHALLENGE_LENGTH - completedNumbers.length}</span>
                </button>
              ))}
            </div>
            <label className="search-box"><Search size={16} /><input aria-label="Search a challenge number" type="number" min="1" max="365" placeholder="Find a number" value={search} onChange={(event) => setSearch(event.target.value)} />{search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={15} /></button>}</label>
          </div>
          <div className="legend">
            <span><i className="legend-dot done-dot"><Check size={10} /></i> Saved</span><span><i className="legend-dot todo-dot" /> Still to save</span>
            <span className="legend-hint"><CircleHelp size={13} /> Tap a number to add or view a deposit</span>
          </div>
          {filteredNumbers.length ? (
            <div className="number-grid">
              {filteredNumbers.map((number) => {
                const isDone = Boolean(data.deposits[number]);
                return <button key={number} className={`number-cell ${isDone ? "number-done" : ""}`} onClick={() => setSelectedNumber(number)} aria-label={`Number ${number}, ${isDone ? `saved ${formatPeso(number)}` : `save ${formatPeso(number)}`}`} aria-pressed={isDone} title={`${number} — ${formatPeso(number)}`}>{isDone ? <><Check size={12} strokeWidth={3} /><span>{number}</span></> : number}</button>;
              })}
            </div>
          ) : <div className="no-results"><Search size={22} /><strong>No numbers found</strong><span>Try another number or change your filters.</span></div>}
        </section>

        <section className="history-section" id="history">
          <div className="section-heading history-heading">
            <div><span className="eyebrow">YOUR PROGRESS, PRESERVED</span><h2>Savings history</h2><p>Every deposit is a promise you kept to yourself.</p></div>
            <button className="button button-outline csv-button" onClick={exportCsv}><FileDown size={16} /> Export CSV</button>
          </div>
          <div className="history-card">
            <div className="history-summary"><div><History size={17} /><strong>{deposits.length} {deposits.length === 1 ? "deposit" : "deposits"}</strong></div><strong className="history-total">{formatPeso(totalSaved)} <small>total saved</small></strong></div>
            {deposits.length ? (
              <>
                <div className="history-table-wrap"><table className="history-table"><thead><tr><th>NUMBER</th><th>AMOUNT</th><th>DATE DEPOSITED</th><th>NOTES</th><th><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>{deposits.map((deposit) => <tr key={deposit.number}><td><span className="history-number"><Check size={12} /> #{deposit.number}</span></td><td className="history-amount">{formatPeso(deposit.amount)}</td><td>{new Date(`${deposit.date}T00:00:00`).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}</td><td className="notes-cell">{deposit.notes || <span className="muted-dash">—</span>}</td><td><button className="text-action" onClick={() => setSelectedNumber(deposit.number)}>View / edit</button></td></tr>)}</tbody>
                </table></div>
                <div className="history-mobile-list">{deposits.map((deposit) => <button className="history-mobile-row" key={deposit.number} onClick={() => setSelectedNumber(deposit.number)}><span className="history-mobile-icon"><Check size={14} /></span><span className="mobile-deposit-info"><strong>Number {deposit.number}</strong><small>{new Date(`${deposit.date}T00:00:00`).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}{deposit.notes ? ` · ${deposit.notes}` : ""}</small></span><strong>{formatPeso(deposit.amount)}</strong></button>)}</div>
              </>
            ) : <div className="empty-history"><div className="empty-icon"><Wallet size={23} /></div><strong>Your savings story starts here</strong><p>Save your first number to see your progress show up here.</p><button className="button button-primary" onClick={() => sectionNav("challenge")}>Pick your first number</button></div>}
          </div>
          {data.removalHistory.length > 0 && (
            <details className="removal-history">
              <summary>Removal history <span>{data.removalHistory.length}</span></summary>
              <ul>
                {data.removalHistory.map((removal, index) => (
                  <li key={`${removal.number}-${removal.removedAt}-${index}`}>
                    <div><strong>Number {removal.number} · {formatPeso(removal.amount)}</strong><time dateTime={removal.removedAt}>{new Date(removal.removedAt).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}</time></div>
                    <p>{removal.reason}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>

        <section className="tools-section" id="tools" aria-label="Backup and restore tools">
          <div className="tools-copy"><span className="eyebrow">YOUR DATA, YOURS</span><h3>Keep your progress safe.</h3><p>Your savings stay in this browser. Export a backup if you want to move or preserve them.</p></div>
          <div className="tools-actions"><button className="button button-outline" onClick={exportJson}><ArrowDownToLine size={16} /> Export backup</button><button className="button button-outline" onClick={() => fileInput.current?.click()}><Upload size={16} /> Restore backup</button><input ref={fileInput} className="sr-only" type="file" accept=".json,application/json" onChange={importJson} /><button className="button button-outline replay-tour" onClick={replayTour}><CircleHelp size={15} /> Replay tour</button><button className="button button-quiet" onClick={() => setShowResetConfirm(true)}>Reset challenge</button></div>
        </section>
        <footer className="footer"><span className="footer-brand"><Wallet size={16} /> 365-Day Ipon Challenge</span><div className="footer-links"><span>Made for your future self <Heart size={13} fill="currentColor" /></span><button className="footer-about" onClick={openCreatorCredits}>About S’Ranz</button></div></footer>
      </div>

      {showCredits && (
        <Modal title="A note from the creator" onClose={dismissCredits}>
          <div className="credits-content">
            <div className="credits-icon"><Heart size={25} fill="currentColor" /></div>
            <span className="eyebrow">WELCOME TO YOUR CHALLENGE</span>
            <h3>This website is made by S’Ranz</h3>
            <p>Thanks for stopping by. Here’s to making your savings goals happen, one little win at a time.</p>
            <button className="button button-primary" onClick={dismissCredits}>Let’s get started</button>
            <small>You won’t see this welcome message again in this browser.</small>
          </div>
        </Modal>
      )}
      {showTour && <GuidedTour step={tourStep} onBack={previousTourStep} onNext={nextTourStep} onSkip={finishTour} />}
      {selectedNumber !== null && <DepositModal number={selectedNumber} deposit={selectedDeposit} onClose={() => setSelectedNumber(null)} onSave={saveDeposit} onRemove={removeDeposit} notify={notify} />}
      {showCongratulations && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-card celebration-modal" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
            <button className="icon-button celebration-close" aria-label="Close celebration" onClick={() => setShowCongratulations(false)}><X size={19} /></button>
            <div className="celebration-icon"><PartyPopper size={30} /></div>
            <span className="eyebrow">A YEAR OF LITTLE WINS</span>
            <h2 id="celebration-title">You did it!</h2>
            <p>You completed all 365 numbers and saved <strong>{formatPeso(TARGET_AMOUNT)}</strong>. What an incredible achievement.</p>
            <button className="button button-primary" onClick={() => setShowCongratulations(false)}>Celebrate my savings</button>
          </section>
        </div>
      )}
      {showResetConfirm && <div className="modal-backdrop" role="presentation"><section className="modal-card small-modal" role="alertdialog" aria-modal="true" aria-labelledby="reset-title"><div className="modal-heading"><h2 id="reset-title">Start fresh?</h2><button className="icon-button" aria-label="Close dialog" onClick={() => setShowResetConfirm(false)}><X size={19} /></button></div><p className="confirm-copy">This will remove all {deposits.length} deposits and reset your challenge start date. This action can’t be undone.</p><div className="modal-actions"><button className="button button-secondary" onClick={() => setShowResetConfirm(false)}>Keep my progress</button><button className="button button-danger" onClick={resetChallenge}>Reset challenge</button></div></section></div>}
      {toast && <div className="toast" role="status"><span className="toast-check"><Check size={14} /></span>{toast}<button aria-label="Dismiss notification" onClick={() => setToast("")}><X size={15} /></button></div>}
    </main>
  );
}

function dateStamp() {
  return new Date().toISOString().slice(0, 10);
}

function downloadFile(filename: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
