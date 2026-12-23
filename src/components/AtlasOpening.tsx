import { useEffect } from "react";
import { AtlasWash } from "./AtlasWash";

export const OPENING_AUTO_ADVANCE_MS = 3200;
export const OPENING_EXIT_MS = 1050;

interface AtlasOpeningProps {
  isLeaving: boolean;
  onEnter: () => void;
  onSkip: () => void;
}

export function AtlasOpening({
  isLeaving,
  onEnter,
  onSkip,
}: AtlasOpeningProps) {
  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let enterTimer = 0;

    const armAutoAdvance = () => {
      window.clearTimeout(enterTimer);
      enterTimer = window.setTimeout(
        onEnter,
        motionPreference.matches ? 600 : OPENING_AUTO_ADVANCE_MS,
      );
    };

    armAutoAdvance();
    motionPreference.addEventListener("change", armAutoAdvance);

    return () => {
      window.clearTimeout(enterTimer);
      motionPreference.removeEventListener("change", armAutoAdvance);
    };
  }, [onEnter]);

  useEffect(() => {
    const exitOnKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSkip();
      }
    };
    window.addEventListener("keydown", exitOnKey);
    return () => window.removeEventListener("keydown", exitOnKey);
  }, [onSkip]);

  return (
    <section
      className={`atlas-opening${isLeaving ? " is-leaving" : ""}`}
      aria-labelledby="opening-atlas-title"
      aria-describedby="opening-atlas-subtitle"
      onClick={onSkip}
    >
      {/* Original WebGL2 watercolor parchment map bloom */}
      <div className="opening-parchment-paper" aria-hidden="true" />
      <AtlasWash theme="light" startDelayMs={220} durationMs={2650} />
      <div className="opening-parchment-veil" aria-hidden="true" />

      <div className="opening-stage">
        <p className="opening-kicker">PRIVATE TRAVEL ATLAS · HGH</p>
        <h1 className="opening-wordmark" id="opening-atlas-title">
          <span>未</span>
          <span>至</span>
        </h1>
        <div className="opening-divider" aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
        <p className="opening-subtitle" id="opening-atlas-subtitle">
          世界，在抵达以前。
        </p>
        <p className="opening-en">THE WORLD, UNTIL YOU ARRIVE.</p>
      </div>

      <div className="opening-cue" aria-hidden="true">
        <span className="opening-cue__line" />
        <span>点击任意处立即启程</span>
      </div>
    </section>
  );
}
