import React, { useEffect, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaFire, FaTrophy, FaRocket } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { API_URL } from "../../services/APIUtils";
import {
  getAccessToken,
  getUserId,
  getUserRole,
  isUserLoggedIn,
} from "../../features/User/UserDetails";
import "./StreakCelebrationModal.css";

const CELEBRATION_COLORS = [
  "#138382",
  "#22c55e",
  "#f59e0b",
  "#38bdf8",
  "#ec4899",
  "#a855f7",
  "#fde047",
  "#fb7185",
];

const FLOWER_GLYPHS = ["🌸", "🌺", "🌼", "🌻", "💐", "✨"];

function isExcludedRoute(pathname = "") {
  const p = String(pathname || "").toLowerCase();
  if (!p) return false;
  return (
    p.startsWith("/employer") ||
    p.startsWith("/host") ||
    p.startsWith("/pricing") ||
    p.startsWith("/plans") ||
    p.startsWith("/login") ||
    p.startsWith("/signup") ||
    p.startsWith("/select-role") ||
    p.startsWith("/club-signup") ||
    p.startsWith("/organization-signup") ||
    p.startsWith("/forgot-password") ||
    p.startsWith("/change-password") ||
    p.startsWith("/otp-verification") ||
    p.startsWith("/admin") ||
    p.startsWith("/assessment") ||
    p.startsWith("/ai-interview") ||
    p.startsWith("/assessment-proctor") ||
    p.startsWith("/ai-interview-proctor") ||
    p.includes("/jobs/board")
  );
}

export default function StreakCelebrationModal() {
  const location = useLocation();
  const navigate = useNavigate();

  const [notification, setNotification] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(false);

  const canvasRef = useRef(null);
  const rocketsRef = useRef([]);
  const sparksRef = useRef([]);
  const confettiRef = useRef([]);
  const flowersRef = useRef([]);
  const rafRef = useRef(0);

  const checkedUserIdRef = useRef("");
  const presentedKeyRef = useRef("");
  const waitTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const finaleTimersRef = useRef([]);

  const acknowledgeOnServer = useCallback((item) => {
    const token = getAccessToken();
    if (!token || !item?.streakRunStart || !item?.milestoneKey) return;
    axios
      .post(
        `${API_URL}api/v1/streak/acknowledge-milestone`,
        {
          streakRunStart: item.streakRunStart,
          milestoneKey: item.milestoneKey,
        },
        { headers: { accesstoken: token } }
      )
      .catch(() => {});
  }, []);

  const openNotification = useCallback(
    (item) => {
      if (!item || !item.milestoneKey || !item.streakRunStart) return;
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      const userId = getUserId() || "user";
      const instanceKey = `${userId}_${item.streakRunStart}_${item.milestoneKey}`;
      if (presentedKeyRef.current === instanceKey) return;

      presentedKeyRef.current = instanceKey;
      setIsClosing(false);
      setIsCelebrating(false);
      setNotification(item);
      // Persist immediately in MongoDB so switching devices/browsers or reloading never shows it again
      acknowledgeOnServer(item);
    },
    [acknowledgeOnServer]
  );

  // Also accept direct event from StreakCard without requiring a manual page reload
  useEffect(() => {
    const handleMilestoneEvent = (event) => {
      if (!isUserLoggedIn()) return;
      const role = getUserRole();
      if (role !== "User" && role !== "Alumni") return;
      const item = event?.detail?.notification;
      if (item) openNotification(item);
    };

    window.addEventListener("ehub:streak-milestone", handleMilestoneEvent);
    return () =>
      window.removeEventListener("ehub:streak-milestone", handleMilestoneEvent);
  }, [openNotification]);

  // Automatic check for logged-in Student/Alumni (works seamlessly across devices without manual refresh)
  useEffect(() => {
    if (!isUserLoggedIn()) {
      checkedUserIdRef.current = "";
      presentedKeyRef.current = "";
      return undefined;
    }

    const role = getUserRole();
    if (role !== "User" && role !== "Alumni") return undefined;
    if (isExcludedRoute(location.pathname)) return undefined;

    const userId = getUserId();
    const token = getAccessToken();
    if (!userId || !token) return undefined;

    if (checkedUserIdRef.current === String(userId)) return undefined;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(`${API_URL}api/v1/streak/milestone-status`, {
          headers: { accesstoken: token },
        });
        if (cancelled) return;
        checkedUserIdRef.current = String(userId);
        const item = res.data?.data?.milestoneNotification;
        if (!item) return;

        const tryPresent = () => {
          if (cancelled) return;
          if (document.querySelector(".ehub-ny-overlay")) {
            waitTimerRef.current = setTimeout(tryPresent, 1200);
            return;
          }
          openNotification(item);
        };
        tryPresent();
      } catch (_err) {
        checkedUserIdRef.current = String(userId);
      }
    }, 1400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (waitTimerRef.current) clearTimeout(waitTimerRef.current);
    };
  }, [location.pathname, openNotification]);

  // Canvas sky rockets, crackers, flowers & confetti emitters
  const launchSkyRocket = useCallback((xRatio, targetYRatio) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const color =
      CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)];
    rocketsRef.current.push({
      x: w * (xRatio ?? 0.14 + Math.random() * 0.72),
      y: h + 10,
      vx: (Math.random() - 0.5) * 2.8,
      vy: -(10 + Math.random() * 4.5),
      targetY: h * (targetYRatio ?? 0.14 + Math.random() * 0.34),
      color,
      trail: [],
    });
  }, []);

  const explodeCracker = useCallback((cx, cy, baseColor, count = 48) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const petalMod = 0.65 + 0.45 * Math.sin(angle * 6);
      const speed = (2.4 + Math.random() * 5) * petalMod;
      sparksRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color:
          i % 3 === 0
            ? CELEBRATION_COLORS[(i + 2) % CELEBRATION_COLORS.length]
            : baseColor,
        radius: 1.9 + Math.random() * 2.4,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.009,
      });
    }
  }, []);

  const spawnConfettiAndFlowers = useCallback(
    (xRatio = 0.5, yRatio = 0.48, confettiCount = 60, flowerCount = 12) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const cx = canvas.width * xRatio;
      const cy = canvas.height * yRatio;

      for (let i = 0; i < confettiCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 9.5;
        confettiRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.6,
          size: 5 + Math.random() * 6,
          color: CELEBRATION_COLORS[i % CELEBRATION_COLORS.length],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          alpha: 1,
          circle: i % 3 === 0,
        });
      }

      for (let j = 0; j < flowerCount; j++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 6.5;
        flowersRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.8,
          glyph: FLOWER_GLYPHS[j % FLOWER_GLYPHS.length],
          size: 16 + Math.random() * 12,
          rot: (Math.random() - 0.5) * 0.6,
          vRot: (Math.random() - 0.5) * 0.06,
          alpha: 1,
        });
      }
    },
    []
  );

  // Fullscreen Canvas animation loop
  useEffect(() => {
    if (!notification || notification.kind !== "milestone") return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Subtle welcoming salvo when modal opens
    spawnConfettiAndFlowers(0.28, 0.48, 36, 6);
    spawnConfettiAndFlowers(0.72, 0.48, 36, 6);
    launchSkyRocket(0.2, 0.22);
    launchSkyRocket(0.8, 0.22);

    const frame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.14;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.save();
          ctx.globalAlpha = ((t + 1) / r.trail.length) * 0.72;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= -1) {
          explodeCracker(r.x, r.y, r.color, 52);
          rockets.splice(i, 1);
        }
      }

      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.vx *= 0.975;
        s.vy *= 0.975;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const confetti = confettiRef.current;
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.2;
        c.vx *= 0.985;
        c.rot += c.vRot;
        c.alpha -= 0.0075;
        if (c.alpha <= 0 || c.y > canvas.height + 30) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        if (c.circle) {
          ctx.beginPath();
          ctx.arc(0, 0, c.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-c.size / 2, -c.size * 0.28, c.size, c.size * 0.56);
        }
        ctx.restore();
      }

      const flowers = flowersRef.current;
      for (let i = flowers.length - 1; i >= 0; i--) {
        const f = flowers[i];
        f.x += f.vx;
        f.y += f.vy;
        f.vy += 0.14;
        f.vx *= 0.985;
        f.rot += f.vRot;
        f.alpha -= 0.007;
        if (f.alpha <= 0 || f.y > canvas.height + 40) {
          flowers.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, f.alpha);
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.font = `${Math.round(f.size)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(f.glyph, 0, 0);
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      rocketsRef.current = [];
      sparksRef.current = [];
      confettiRef.current = [];
      flowersRef.current = [];
    };
  }, [notification, launchSkyRocket, explodeCracker, spawnConfettiAndFlowers]);

  const handleClose = useCallback(() => {
    finaleTimersRef.current.forEach(clearTimeout);
    finaleTimersRef.current = [];
    setIsClosing(true);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setNotification(null);
      setIsClosing(false);
      setIsCelebrating(false);
      closeTimerRef.current = null;
    }, 220);
  }, []);

  const handleHugeCelebrate = () => {
    if (isCelebrating) return;
    setIsCelebrating(true);

    // Massive full-screen celebration wave 1: rockets, crackers, flowers & confetti
    spawnConfettiAndFlowers(0.5, 0.5, 95, 22);
    launchSkyRocket(0.14, 0.2);
    launchSkyRocket(0.36, 0.15);
    launchSkyRocket(0.64, 0.15);
    launchSkyRocket(0.86, 0.2);

    const t1 = setTimeout(() => {
      spawnConfettiAndFlowers(0.24, 0.42, 70, 18);
      spawnConfettiAndFlowers(0.76, 0.42, 70, 18);
      launchSkyRocket(0.24, 0.22);
      launchSkyRocket(0.5, 0.16);
      launchSkyRocket(0.76, 0.22);
    }, 360);

    const t2 = setTimeout(() => {
      spawnConfettiAndFlowers(0.5, 0.36, 80, 20);
      launchSkyRocket(0.18, 0.24);
      launchSkyRocket(0.45, 0.18);
      launchSkyRocket(0.82, 0.24);
    }, 760);

    const t3 = setTimeout(() => {
      handleClose();
    }, 2200);

    finaleTimersRef.current.push(t1, t2, t3);
  };

  useEffect(() => {
    if (!notification) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      finaleTimersRef.current.forEach(clearTimeout);
    };
  }, [notification, handleClose]);

  if (!notification || typeof document === "undefined") return null;

  const isMilestone = notification.kind === "milestone";
  const greetingName = notification.firstName
    ? notification.firstName.charAt(0).toUpperCase() +
      notification.firstName.slice(1)
    : "";

  return createPortal(
    <div
      className={`ehub-streak-modal-overlay ${isClosing ? "is-closing" : ""}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ehub-streak-modal-title"
    >
      {isMilestone && (
        <canvas
          ref={canvasRef}
          className="ehub-streak-confetti-canvas"
          aria-hidden="true"
        />
      )}

      <div
        className={`ehub-streak-modal-card ${
          isMilestone ? "is-milestone" : "is-nudge"
        } ${isCelebrating ? "is-celebrating" : ""} ${
          isClosing ? "is-closing" : ""
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {isMilestone && (
          <div className="ehub-streak-bg-scene" aria-hidden="true">
            <span className="st-bg-flower st-bg-flower--1">🌸</span>
            <span className="st-bg-flower st-bg-flower--2">🌺</span>
            <span className="st-bg-flower st-bg-flower--3">🌼</span>
            <span className="st-bg-cracker st-bg-cracker--1">🎆</span>
            <span className="st-bg-cracker st-bg-cracker--2">🎇</span>
            <span className="st-bg-rocket">🚀</span>
          </div>
        )}

        <button
          type="button"
          className="ehub-streak-modal-close"
          onClick={handleClose}
          aria-label="Close streak dialog"
        >
          <IoClose size={18} />
        </button>

        <div className="ehub-streak-modal-body">
          <div
            className="ehub-streak-emblem"
            onClick={() => isMilestone && spawnConfettiAndFlowers(0.5, 0.42, 55, 14)}
          >
            {isMilestone ? (
              <FaTrophy className="ehub-streak-emblem-icon" />
            ) : (
              <FaFire className="ehub-streak-emblem-icon" />
            )}
            <span className="ehub-streak-day-chip">{notification.streakDays}d</span>
          </div>

          <span className="ehub-streak-badge">{notification.badge}</span>

          <h2 id="ehub-streak-modal-title" className="ehub-streak-headline">
            {greetingName ? `Congrats, ${greetingName}! ` : ""}
            {notification.headline}
          </h2>

          <p className="ehub-streak-message">{notification.message}</p>

          {!isMilestone && (
            <div
              className="ehub-streak-week-progress"
              aria-label={`${notification.streakDays} of 7 days complete`}
            >
              <div className="ehub-streak-week-steps">
                {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                  <span
                    key={step}
                    className={`ehub-week-step ${
                      step <= notification.streakDays ? "is-done" : ""
                    }`}
                  >
                    {step}
                  </span>
                ))}
              </div>
              <span className="ehub-week-progress-caption">
                {notification.streakDays} / 7 days toward 1 week streak
              </span>
            </div>
          )}

          <div className="ehub-streak-modal-actions">
            <button
              type="button"
              className="ehub-streak-btn ehub-streak-btn--primary"
              onClick={() => {
                handleClose();
                navigate("/career/jobs");
              }}
            >
              <FaRocket size={13} />
              <span>Explore Jobs</span>
            </button>

            {isMilestone ? (
              <button
                type="button"
                className={`ehub-streak-btn ehub-streak-btn--celebrate ${
                  isCelebrating ? "is-active" : ""
                }`}
                onClick={handleHugeCelebrate}
                disabled={isCelebrating}
              >
                {isCelebrating ? "Celebrating! 🎆🌸" : "Celebrate 🎉"}
              </button>
            ) : (
              <button
                type="button"
                className="ehub-streak-btn ehub-streak-btn--secondary"
                onClick={handleClose}
              >
                Keep Pushing 💪
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
