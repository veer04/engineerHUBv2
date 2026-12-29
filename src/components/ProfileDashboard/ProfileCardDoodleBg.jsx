import React from "react";
import "./ProfileCardDoodleBg.css";

const DOODLE_ICONS = {
  cap: (
    <>
      <path d="M22 10L12 5 2 10l10 5 10-5z" />
      <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
      <path d="M22 10v5" />
    </>
  ),
  code: (
    <>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
      <line x1="14" y1="4" x2="10" y2="20" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      <path d="M2 12h20" />
    </>
  ),
  rocket: (
    <>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </>
  ),
  terminal: (
    <>
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </>
  ),
  laptop: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="2" />
      <line x1="2" y1="19" x2="22" y2="19" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="8" r="5" />
      <path d="M8.5 12.5 7 21l5-3 5 3-1.5-8.5" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v2m0 16v2m10-10h-2M4 12H2m17.07-7.07-1.41 1.41M6.34 17.66l-1.41 1.41m14.14 0-1.41-1.41M6.34 6.34 4.93 4.93" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </>
  ),
  gitBranch: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="8" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <path d="M6 8.5v7" />
      <path d="M18 10.5c0 4.5-12 2-12 5" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
      <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
    </>
  ),
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4" />
    </>
  ),
  cloud: (
    <path d="M17.5 19H7a4.5 4.5 0 0 1-.4-8.98A5.5 5.5 0 0 1 17.2 8.6 4.2 4.2 0 0 1 17.5 19z" />
  ),
  bug: (
    <>
      <rect x="8" y="8" width="8" height="10" rx="4" />
      <path d="M10 8V6a2 2 0 1 1 4 0v2M4 12h4m8 0h4M5 17l3-2m11 2-3-2M5 7l3 2m11-2-3 2" />
    </>
  ),
  braces: (
    <>
      <path d="M8 3H6a2 2 0 0 0-2 2v5c0 1.1-.9 2-2 2 1.1 0 2 .9 2 2v5a2 2 0 0 0 2 2h2" />
      <path d="M16 3h2a2 2 0 0 1 2 2v5c0 1.1.9 2 2 2-1.1 0-2 .9-2 2v5a2 2 0 0 1-2 2h-2" />
    </>
  ),
  book: (
    <>
      <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
      <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
    </>
  ),
  certificate: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M7 9h10M7 13h5" />
      <circle cx="16.5" cy="17.5" r="2.5" />
      <path d="M15.5 19.8v2.2l1-.7 1 .7v-2.2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </>
  ),
  chart: (
    <>
      <line x1="4" y1="20" x2="20" y2="20" />
      <rect x="6" y="13" width="3" height="7" rx="0.5" />
      <rect x="11" y="9" width="3" height="11" rx="0.5" />
      <rect x="16" y="5" width="3" height="15" rx="0.5" />
    </>
  ),
  wrench: (
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.1-2.1 2.3-2.3z" />
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.5 8.5 13.8 13.8 8.5 15.5 10.2 10.2 15.5 8.5" />
    </>
  ),
  layers: (
    <>
      <polygon points="12 3 2 8 12 13 22 8 12 3" />
      <polyline points="2 12 12 17 22 12" />
      <polyline points="2 16 12 21 22 16" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </>
  ),
  server: (
    <>
      <rect x="3" y="4" width="18" height="7" rx="2" />
      <rect x="3" y="13" width="18" height="7" rx="2" />
      <circle cx="7" cy="7.5" r="0.8" fill="currentColor" />
      <circle cx="7" cy="16.5" r="0.8" fill="currentColor" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" />
    </>
  ),
  smartphone: (
    <>
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <line x1="11" y1="18" x2="13" y2="18" />
    </>
  ),
  wifi: (
    <>
      <path d="M5 12.5a10 10 0 0 1 14 0" />
      <path d="M8.5 16a5 5 0 0 1 7 0" />
      <circle cx="12" cy="19.5" r="0.8" fill="currentColor" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 18v-5a8 8 0 0 1 16 0v5" />
      <rect x="3" y="14" width="3.5" height="6" rx="1.5" />
      <rect x="17.5" y="14" width="3.5" height="6" rx="1.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="8" y1="3" x2="8" y2="7" />
      <line x1="16" y1="3" x2="16" y2="7" />
    </>
  ),
  send: (
    <>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </>
  ),
  link: (
    <>
      <path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7.07-7.07l-1.1 1.1" />
      <path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7.07 7.07l1.1-1.1" />
    </>
  ),
  atom: (
    <>
      <circle cx="12" cy="12" r="1.5" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(35 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-35 12 12)" />
    </>
  ),
  fileCode: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <polyline points="10 13 8 15 10 17" />
      <polyline points="14 13 16 15 14 17" />
    </>
  ),
  sliders: (
    <>
      <line x1="4" y1="7" x2="20" y2="7" />
      <circle cx="9" cy="7" r="2" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <circle cx="15" cy="12" r="2" />
      <line x1="4" y1="17" x2="20" y2="17" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </>
  ),
  zap: (
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  ),
};

// 36 distinct engineering, tech, software, student & career icons distributed evenly across 6x6 staggered regions
const DOODLE_ITEMS = [
  // Row 1 (top ~5%-10%)
  { id: "cap", top: "5%", left: "6%", size: 17, anim: "driftA", dur: "11s", delay: "-1.5s", opacity: 0.14 },
  { id: "code", top: "8%", left: "23%", size: 16, anim: "driftB", dur: "13s", delay: "-4.2s", opacity: 0.12 },
  { id: "cloud", top: "4%", left: "41%", size: 18, anim: "float", dur: "15s", delay: "-2.1s", opacity: 0.13 },
  { id: "terminal", top: "9%", left: "58%", size: 15, anim: "driftA", dur: "12s", delay: "-6.4s", opacity: 0.14 },
  { id: "rocket", top: "6%", left: "76%", size: 17, anim: "float", dur: "14s", delay: "-3.0s", opacity: 0.15 },
  { id: "laptop", top: "9%", left: "90%", size: 17, anim: "driftB", dur: "16s", delay: "-7.5s", opacity: 0.13 },

  // Row 2 (~21%-26%)
  { id: "atom", top: "22%", left: "13%", size: 16, anim: "spin", dur: "22s", delay: "-2.8s", opacity: 0.12 },
  { id: "database", top: "25%", left: "30%", size: 15, anim: "driftA", dur: "14s", delay: "-5.1s", opacity: 0.11 },
  { id: "cpu", top: "21%", left: "48%", size: 16, anim: "driftB", dur: "12.5s", delay: "-1.9s", opacity: 0.13 },
  { id: "gitBranch", top: "26%", left: "65%", size: 15, anim: "float", dur: "13.5s", delay: "-8.2s", opacity: 0.12 },
  { id: "briefcase", top: "22%", left: "82%", size: 16, anim: "driftA", dur: "15.5s", delay: "-4.6s", opacity: 0.14 },
  { id: "braces", top: "27%", left: "91%", size: 15, anim: "driftB", dur: "11.5s", delay: "-0.7s", opacity: 0.13 },

  // Row 3 (~37%-43%)
  { id: "bug", top: "39%", left: "5%", size: 15, anim: "driftB", dur: "13.8s", delay: "-6.0s", opacity: 0.13 },
  { id: "book", top: "42%", left: "21%", size: 16, anim: "driftA", dur: "14.2s", delay: "-3.4s", opacity: 0.12 },
  { id: "layers", top: "38%", left: "38%", size: 16, anim: "float", dur: "16.5s", delay: "-9.1s", opacity: 0.11 },
  { id: "bulb", top: "41%", left: "56%", size: 16, anim: "driftA", dur: "12.2s", delay: "-2.5s", opacity: 0.13 },
  { id: "search", top: "37%", left: "74%", size: 15, anim: "driftB", dur: "14.8s", delay: "-7.0s", opacity: 0.13 },
  { id: "wrench", top: "43%", left: "89%", size: 16, anim: "float", dur: "13.2s", delay: "-4.9s", opacity: 0.14 },

  // Row 4 (~53%-59%)
  { id: "headphones", top: "55%", left: "12%", size: 16, anim: "driftA", dur: "15.2s", delay: "-8.4s", opacity: 0.12 },
  { id: "shield", top: "58%", left: "29%", size: 15, anim: "driftB", dur: "12.8s", delay: "-1.2s", opacity: 0.12 },
  { id: "chart", top: "54%", left: "46%", size: 16, anim: "float", dur: "14.5s", delay: "-5.7s", opacity: 0.13 },
  { id: "server", top: "59%", left: "63%", size: 15, anim: "driftA", dur: "13.4s", delay: "-3.8s", opacity: 0.12 },
  { id: "certificate", top: "54%", left: "80%", size: 16, anim: "driftB", dur: "16.0s", delay: "-10.2s", opacity: 0.14 },
  { id: "gear", top: "59%", left: "90%", size: 17, anim: "spin", dur: "20s", delay: "-6.3s", opacity: 0.14 },

  // Row 5 (~70%-76%)
  { id: "globe", top: "71%", left: "6%", size: 16, anim: "float", dur: "14.4s", delay: "-4.1s", opacity: 0.13 },
  { id: "fileCode", top: "74%", left: "24%", size: 15, anim: "driftA", dur: "12.6s", delay: "-9.5s", opacity: 0.12 },
  { id: "calendar", top: "70%", left: "41%", size: 15, anim: "driftB", dur: "15.0s", delay: "-2.3s", opacity: 0.12 },
  { id: "send", top: "75%", left: "58%", size: 15, anim: "float", dur: "11.8s", delay: "-7.2s", opacity: 0.13 },
  { id: "smartphone", top: "71%", left: "75%", size: 15, anim: "driftA", dur: "13.6s", delay: "-1.6s", opacity: 0.12 },
  { id: "compass", top: "75%", left: "90%", size: 16, anim: "driftB", dur: "15.8s", delay: "-8.8s", opacity: 0.14 },

  // Row 6 (bottom ~86%-92%)
  { id: "award", top: "87%", left: "13%", size: 16, anim: "driftB", dur: "13.0s", delay: "-5.3s", opacity: 0.14 },
  { id: "link", top: "90%", left: "31%", size: 15, anim: "float", dur: "14.6s", delay: "-3.1s", opacity: 0.13 },
  { id: "sliders", top: "86%", left: "48%", size: 15, anim: "driftA", dur: "12.4s", delay: "-6.9s", opacity: 0.13 },
  { id: "wifi", top: "91%", left: "66%", size: 15, anim: "driftB", dur: "11.4s", delay: "-2.0s", opacity: 0.12 },
  { id: "target", top: "87%", left: "82%", size: 16, anim: "float", dur: "16.2s", delay: "-11.0s", opacity: 0.14 },
  { id: "zap", top: "90%", left: "91%", size: 15, anim: "driftA", dur: "10.8s", delay: "-4.5s", opacity: 0.14 },
];

/**
 * Subtle flowing wallpaper of 36 student, engineering, software,
 * and career/placement outline doodles distributed evenly behind profile cards.
 */
export default function ProfileCardDoodleBg() {
  return (
    <div className="ehub-card-doodle-bg" aria-hidden="true">
      <div className="ehub-card-doodle-glow" />
      {DOODLE_ITEMS.map((item) => (
        <span
          key={item.id}
          className={`ehub-doodle-item ehub-doodle--${item.anim}`}
          style={{
            top: item.top,
            left: item.left,
            width: `${item.size}px`,
            height: `${item.size}px`,
            opacity: item.opacity,
            animationDuration: item.dur,
            animationDelay: item.delay,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {DOODLE_ICONS[item.id]}
          </svg>
        </span>
      ))}
    </div>
  );
}
