import React, { useState, useCallback, useEffect, useRef } from "react";
import "./LogoCelebration.css";

const BURST_PARTICLES = [
  { id: 1, dx: "-24px", dy: "-18px", color: "#f59e0b", delay: "0ms" },
  { id: 2, dx: "26px", dy: "-20px", color: "#138382", delay: "30ms" },
  { id: 3, dx: "-28px", dy: "14px", color: "#ec4899", delay: "50ms" },
  { id: 4, dx: "28px", dy: "15px", color: "#22c55e", delay: "20ms" },
  { id: 5, dx: "0px", dy: "-26px", color: "#38bdf8", delay: "40ms" },
  { id: 6, dx: "16px", dy: "22px", color: "#f97316", delay: "60ms" },
];

/**
 * Wraps the navbar logo with smooth, interactive New Year celebration charms
 * (moving rocket, blooming flower, floating graduation cap, and hover/tap bursts).
 */
export default function LogoCelebration({ children }) {
  const [burstKey, setBurstKey] = useState(0);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const timerRef = useRef(null);

  const triggerCelebration = useCallback(() => {
    setBurstKey((prev) => prev + 1);
    setIsCelebrating(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsCelebrating(false);
    }, 950);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <span
      className={`ehub-logo-celebration ${isCelebrating ? "is-bursting" : ""}`}
      onMouseEnter={triggerCelebration}
      onClick={triggerCelebration}
    >
      {children}

      {/* Moving Graduate Cap (top-left) */}
      <span className="logo-charm logo-charm--cap" aria-hidden="true">
        <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M14 4L2 10L14 16L26 10L14 4Z"
            fill="#0F172A"
            stroke="#138382"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M7 13V19.2C7 20.9 10.1 22.5 14 22.5C17.9 22.5 21 20.9 21 19.2V13"
            fill="#1E293B"
            stroke="#138382"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 11V18.5"
            stroke="#F59E0B"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="24" cy="19.5" r="1.7" fill="#F59E0B" />
        </svg>
      </span>

      {/* Moving Rocket with Flame (top-right) */}
      <span className="logo-charm logo-charm--rocket" aria-hidden="true">
        <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g transform="rotate(32 14 14)">
            {/* Exhaust flame */}
            <path
              className="rocket-flame"
              d="M14 20.5C12.3 22.5 12.6 25.5 14 26.8C15.4 25.5 15.7 22.5 14 20.5Z"
              fill="#F97316"
            />
            <path
              d="M14 20.5C13.1 21.8 13.3 23.6 14 24.4C14.7 23.6 14.9 21.8 14 20.5Z"
              fill="#FACC15"
            />
            {/* Fins */}
            <path d="M10.2 15.5L7.4 18.8L10.6 19.2Z" fill="#0D9488" />
            <path d="M17.8 15.5L20.6 18.8L17.4 19.2Z" fill="#0D9488" />
            {/* Body */}
            <path
              d="M14 2.5C16.8 6 18 10.6 17.6 17.5C17.5 18.8 16.5 19.8 15.2 19.8H12.8C11.5 19.8 10.5 18.8 10.4 17.5C10 10.6 11.2 6 14 2.5Z"
              fill="#FFFFFF"
              stroke="#138382"
              strokeWidth="1.3"
            />
            {/* Nose cone */}
            <path
              d="M14 2.5C15.4 4.3 16.3 6.2 16.8 8H11.2C11.7 6.2 12.6 4.3 14 2.5Z"
              fill="#EF4444"
            />
            {/* Window */}
            <circle cx="14" cy="12" r="2.1" fill="#38BDF8" stroke="#0F172A" strokeWidth="0.9" />
          </g>
        </svg>
      </span>

      {/* Blooming Flower (bottom-right) */}
      <span className="logo-charm logo-charm--flower" aria-hidden="true">
        <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="14" cy="6.8" rx="3.4" ry="4.6" fill="#F472B6" />
          <ellipse cx="14" cy="21.2" rx="3.4" ry="4.6" fill="#F472B6" />
          <ellipse cx="6.8" cy="14" rx="4.6" ry="3.4" fill="#FB7185" />
          <ellipse cx="21.2" cy="14" rx="4.6" ry="3.4" fill="#FB7185" />
          <ellipse
            cx="9"
            cy="9"
            rx="3.2"
            ry="4.3"
            transform="rotate(-45 9 9)"
            fill="#F9A8D4"
          />
          <ellipse
            cx="19"
            cy="19"
            rx="3.2"
            ry="4.3"
            transform="rotate(-45 19 19)"
            fill="#F9A8D4"
          />
          <ellipse
            cx="19"
            cy="9"
            rx="3.2"
            ry="4.3"
            transform="rotate(45 19 9)"
            fill="#F9A8D4"
          />
          <ellipse
            cx="9"
            cy="19"
            rx="3.2"
            ry="4.3"
            transform="rotate(45 9 19)"
            fill="#F9A8D4"
          />
          <circle cx="14" cy="14" r="3.6" fill="#FACC15" stroke="#F59E0B" strokeWidth="1" />
        </svg>
      </span>

      {/* Subtle twinkling sparkles */}
      <span className="logo-sparkle logo-sparkle--one" aria-hidden="true">✦</span>
      <span className="logo-sparkle logo-sparkle--two" aria-hidden="true">✦</span>

      {/* Interactive sparkle burst on hover/click */}
      {burstKey > 0 && (
        <span key={burstKey} className="logo-burst-layer" aria-hidden="true">
          {BURST_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="logo-burst-dot"
              style={{
                "--burst-x": p.dx,
                "--burst-y": p.dy,
                "--burst-color": p.color,
                animationDelay: p.delay,
              }}
            />
          ))}
        </span>
      )}
    </span>
  );
}
