"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Sparkles, X } from "lucide-react";

export const TOUR_STEPS = [
  {
    title: "Your savings at a glance",
    description: "Track your total, remaining balance, and progress here. Your challenge start date and latest deposit are close by.",
    target: ".stats-grid",
  },
  {
    title: "Pick any number",
    description: "Choose any of the 365 numbers to save that amount. Search, filter, or let the random picker choose for you.",
    target: "#challenge .number-grid .number-cell",
  },
  {
    title: "Look back at your progress",
    description: "Your deposits are listed by date. Open any entry to view its details, edit it, or remove it.",
    target: "#history .history-summary",
  },
  {
    title: "Make it yours",
    description: "Choose an accent color beside the light/dark toggle. Your progress is saved in this browser, and you can export a backup below.",
    target: ".top-actions",
  },
] as const;

interface GuidedTourProps {
  step: number;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
}

export default function GuidedTour({ step, onBack, onNext, onSkip }: GuidedTourProps) {
  const current = TOUR_STEPS[step];
  const isLastStep = step === TOUR_STEPS.length - 1;
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    width: number;
    placement: "above" | "below";
  } | null>(null);
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const target = document.querySelector<HTMLElement>(current.target);
    if (!target) return;

    target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    target.classList.add("tour-highlighted");
    const header = target.closest(".topbar");
    header?.classList.add("tour-highlight-parent");

    let frame = 0;
    const updatePosition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const card = cardRef.current;
        if (!card) return;
        const rect = target.getBoundingClientRect();
        const gap = 14;
        const margin = 12;
        const width = Math.min(320, window.innerWidth - margin * 2);
        const height = card.getBoundingClientRect().height;
        const fitsBelow = rect.bottom + gap + height <= window.innerHeight - margin;
        const placement = fitsBelow || rect.top < height + gap + margin ? "below" : "above";
        const maxTop = window.innerHeight - height - margin;
        const top = placement === "below"
          ? Math.min(maxTop, Math.max(margin, rect.bottom + gap))
          : Math.max(margin, rect.top - height - gap);
        const center = rect.left + rect.width / 2;
        const left = Math.max(margin, Math.min(window.innerWidth - width - margin, center - width / 2));
        card.style.setProperty("--tour-arrow-left", `${Math.max(20, Math.min(width - 28, center - left - 8))}px`);

        setPosition({
          top,
          left,
          width,
          placement,
        });
      });
    };
    const firstFrame = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      target.classList.remove("tour-highlighted");
      header?.classList.remove("tour-highlight-parent");
    };
  }, [current.target, mounted]);

  if (!mounted) return null;

  return createPortal(
    <>
      <div className="guided-tour-layer" aria-hidden="true">
        <div className="guided-tour-scrim" />
      </div>
      <section
        ref={cardRef}
        className={`guided-tour-card ${position ? `arrow-${position.placement}` : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-description"
        style={position ? {
          top: position.top,
          left: position.left,
          width: position.width,
        } : { visibility: "hidden" }}
      >
        <div className="guided-tour-heading">
          <span className="tour-icon"><Sparkles size={18} /></span>
          <span className="eyebrow">STEP {step + 1} OF {TOUR_STEPS.length}</span>
          <button className="icon-button" aria-label="Skip tour" onClick={onSkip}><X size={17} /></button>
        </div>
        <h2 id="tour-title">{current.title}</h2>
        <p id="tour-description">{current.description}</p>
        <div className="tour-progress" aria-hidden="true">
          <span style={{ width: `${((step + 1) / TOUR_STEPS.length) * 100}%` }} />
        </div>
        <div className="tour-actions">
          <button className="button button-quiet tour-skip" onClick={onSkip}>Skip tour</button>
          <div className="tour-navigation">
            {step > 0 && <button className="button button-secondary" onClick={onBack}><ArrowLeft size={15} /> Back</button>}
            <button className="button button-primary" onClick={onNext}>{isLastStep ? "Finish" : "Next"} {!isLastStep && <ArrowRight size={15} />}</button>
          </div>
        </div>
      </section>
    </>,
    document.body,
  );
}
