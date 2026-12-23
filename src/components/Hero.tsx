import { useEffect, useRef, useState } from "react";
import { HeroWash } from "./HeroWash";

const titleGlyphs = ["沿", "路", "有", "信"];

export function Hero() {
  const [isLeaving, setIsLeaving] = useState(false);
  const transitionTimer = useRef<number | null>(null);
  const resetTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (transitionTimer.current !== null) {
        window.clearTimeout(transitionTimer.current);
      }
      if (resetTimer.current !== null) {
        window.clearTimeout(resetTimer.current);
      }
    },
    [],
  );

  const enterSection = (href: string) => {
    const target = document.querySelector(href);
    if (!target) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      window.history.pushState(null, "", href);
      target.scrollIntoView();
      return;
    }

    setIsLeaving(true);
    transitionTimer.current = window.setTimeout(() => {
      window.history.pushState(null, "", href);
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 1470);

    resetTimer.current = window.setTimeout(() => setIsLeaving(false), 2380);
  };

  return (
    <section
      className={`splash${isLeaving ? " dive" : ""}`}
      id="top"
      aria-labelledby="opening-title"
    >
      <div className="splash-art">
        <div className="splash-paper" aria-hidden="true" />
        <div className="splash-atmosphere" aria-hidden="true">
          <span className="splash-mist splash-mist--near" />
          <span className="splash-mist splash-mist--far" />
        </div>
        <HeroWash />
        <div className="splash-col">
          <h1 className="splash-title" id="opening-title" aria-label="沿路有信">
            <svg
              viewBox="0 0 680 205"
              role="presentation"
              aria-hidden="true"
              focusable="false"
            >
              <text x="340" y="164" textAnchor="middle">
                {titleGlyphs.map((character) => (
                  <tspan key={character}>{character}</tspan>
                ))}
              </text>
            </svg>
          </h1>

          <p className="splash-quote">四站，从河西走廊到林芝。</p>

          <div className="splash-choice">
            <button
              className="splash-enter"
              type="button"
              onClick={() => enterSection("#journal")}
            >
              <svg
                width="25"
                height="25"
                viewBox="0 0 25 25"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.8 12.5h16.4M14.1 6.4l6.1 6.1-6.1 6.1"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>进入四站路书</span>
            </button>
            <button
              className="splash-moments"
              type="button"
              onClick={() => enterSection("#moments")}
            >
              或先看途中片刻
            </button>
          </div>
        </div>
        <p className="splash-foot">
          <span>第 1–4 站 · 路线意境图，非节目实拍</span>
        </p>
      </div>
    </section>
  );
}
