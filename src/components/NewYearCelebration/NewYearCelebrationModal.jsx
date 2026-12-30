import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import jwtDecode from "jwt-decode";
import { API_URL } from "../../services/APIUtils";
import {
  isUserLoggedIn,
  getAccessToken,
  getUserFullName,
  getUserId,
} from "../../features/User/UserDetails";
import engineerhubMascot from "./engineerhub-mascot.webp";
import "./NewYearCelebrationModal.css";

const POPUP_DELAY_MS = 7000; // 7s active browsing (within 5–10s window)
const DAILY_STORAGE_KEY = "ehub_newyear_popup_seen_date_v2";
const DAILY_COOKIE_KEY = "ehub_ny_seen_date";

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function readSeenCookie(todayKey) {
  if (typeof document === "undefined") return false;
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${DAILY_COOKIE_KEY}=([^;]*)`)
    );
    return match ? decodeURIComponent(match[1]) === todayKey : false;
  } catch (_e) {
    return false;
  }
}

function hasSeenPopupToday(todayKey, userId = "") {
  try {
    if (typeof localStorage !== "undefined") {
      if (localStorage.getItem(DAILY_STORAGE_KEY) === todayKey) return true;
      if (
        userId &&
        localStorage.getItem(`${DAILY_STORAGE_KEY}_${userId}`) === todayKey
      ) {
        return true;
      }
    }
  } catch (_e) {}
  return readSeenCookie(todayKey);
}

function markPopupSeenToday(todayKey, userId = "") {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(DAILY_STORAGE_KEY, todayKey);
      if (userId) {
        localStorage.setItem(`${DAILY_STORAGE_KEY}_${userId}`, todayKey);
      }
    }
  } catch (_e) {}
  if (typeof document !== "undefined") {
    try {
      document.cookie = `${DAILY_COOKIE_KEY}=${encodeURIComponent(
        todayKey
      )}; path=/; max-age=172800; SameSite=Lax`;
    } catch (_e) {}
  }
}

function syncPopupSeenToServer(todayKey) {
  const token = getAccessToken();
  if (!token) return;
  axios
    .post(
      `${API_URL}api/v1/new-year-popup-seen`,
      { date: todayKey },
      { headers: { accesstoken: token }, timeout: 2500 }
    )
    .catch(() => {});
}

const FIREWORK_COLORS = [
  "#138382",
  "#22c55e",
  "#f59e0b",
  "#ec4899",
  "#38bdf8",
  "#f97316",
  "#a855f7",
  "#fde047",
];

function isExcludedRoute(pathname = "") {
  const p = String(pathname || "").toLowerCase();
  if (!p) return false;

  if (
    p.startsWith("/employer") ||
    p.startsWith("/host") ||
    p.startsWith("/pricing") ||
    p.startsWith("/plans") ||
    p.startsWith("/connect") ||
    p.includes("/pricing") ||
    p.includes("/plans")
  ) {
    return true;
  }

  if (
    p.startsWith("/login") ||
    p.startsWith("/signup") ||
    p.startsWith("/select-role") ||
    p.startsWith("/club-signup") ||
    p.startsWith("/organization-signup") ||
    p.startsWith("/forgot-password") ||
    p.startsWith("/change-password") ||
    p.startsWith("/otp-verification")
  ) {
    return true;
  }

  if (
    p.startsWith("/admin") ||
    p.startsWith("/assessment") ||
    p.startsWith("/ai-interview") ||
    p.startsWith("/assessment-proctor") ||
    p.startsWith("/ai-interview-proctor") ||
    p.startsWith("/ai-interview-feedback") ||
    p.includes("/jobs/board") ||
    p.startsWith("/referrals/book-now") ||
    p.startsWith("/referrals/product-book-now")
  ) {
    return true;
  }

  return false;
}

function formatFirstName(raw = "") {
  const clean = String(raw || "").trim();
  if (!clean) return "";
  const first = clean.split(/\s+/)[0];
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export default function NewYearCelebrationModal() {
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [userName, setUserName] = useState("");
  const [hasWished, setHasWished] = useState(false);
  const [mascotPopped, setMascotPopped] = useState(false);
  const [serverCheck, setServerCheck] = useState({
    status: "idle",
    userId: "",
    date: "",
  });

  const accumulatedMsRef = useRef(0);
  const tickStartRef = useRef(null);
  const timeoutRef = useRef(null);
  const closeAfterWishRef = useRef(null);
  const finaleTimersRef = useRef([]);
  const lastCheckKeyRef = useRef("");
  const mountedRef = useRef(true);

  const canvasRef = useRef(null);
  const rocketsRef = useRef([]);
  const sparksRef = useRef([]);
  const confettiRef = useRef([]);
  const rafRef = useRef(0);

  const excluded = isExcludedRoute(location.pathname);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Resolve logged-in user's name and daily popup status directly from DB
  useEffect(() => {
    if (!isUserLoggedIn()) {
      lastCheckKeyRef.current = "";
      setUserName("");
      setServerCheck({ status: "idle", userId: "", date: "" });
      return undefined;
    }

    const currentUserId = String(getUserId() || "");
    const todayKey = getLocalDateKey();

    let fallbackName = getUserFullName();
    if (!fallbackName) {
      try {
        const token = getAccessToken();
        if (token) {
          const decoded = jwtDecode(token);
          fallbackName = decoded?.firstName || decoded?.name || "";
        }
      } catch (_e) {}
    }
    if (fallbackName) {
      setUserName(formatFirstName(fallbackName));
    }

    const fetchKey = `${currentUserId}_${todayKey}`;
    if (lastCheckKeyRef.current === fetchKey) {
      return undefined;
    }

    const token = getAccessToken();
    if (!token) {
      lastCheckKeyRef.current = fetchKey;
      setServerCheck({
        status: "unseen",
        userId: currentUserId,
        date: todayKey,
      });
      return undefined;
    }

    lastCheckKeyRef.current = fetchKey;
    setServerCheck({
      status: "pending",
      userId: currentUserId,
      date: todayKey,
    });

    axios
      .get(`${API_URL}api/v1/user-display-name`, {
        params: { date: todayKey },
        headers: { accesstoken: token },
        timeout: 2500,
      })
      .then((res) => {
        if (!mountedRef.current || lastCheckKeyRef.current !== fetchKey) return;
        const payload = res.data?.data || {};
        const dbName = payload.firstName || payload.name || "";
        if (dbName) {
          setUserName(formatFirstName(dbName));
        }

        if (payload.newYearPopupSeenToday) {
          markPopupSeenToday(todayKey, currentUserId);
          setServerCheck({
            status: "seen",
            userId: currentUserId,
            date: todayKey,
          });
          setIsOpen(false);
        } else if (hasSeenPopupToday(todayKey, currentUserId)) {
          // User already viewed it on this browser: sync account state in DB
          syncPopupSeenToServer(todayKey);
          setServerCheck({
            status: "seen",
            userId: currentUserId,
            date: todayKey,
          });
        } else {
          setServerCheck({
            status: "unseen",
            userId: currentUserId,
            date: todayKey,
          });
        }
      })
      .catch(() => {
        if (!mountedRef.current || lastCheckKeyRef.current !== fetchKey) return;
        setServerCheck({
          status: hasSeenPopupToday(todayKey, currentUserId)
            ? "seen"
            : "unseen",
          userId: currentUserId,
          date: todayKey,
        });
      });

    return undefined;
  }, [location.pathname]);

  // 7s cumulative active browsing timer on eligible routes (at most once per day)
  useEffect(() => {
    const loggedIn = isUserLoggedIn();
    const currentUserId = loggedIn ? String(getUserId() || "") : "";
    const todayKey = getLocalDateKey();

    const seenLocally = hasSeenPopupToday(todayKey, currentUserId);
    const seenOnServer =
      loggedIn &&
      serverCheck.status === "seen" &&
      serverCheck.userId === currentUserId &&
      serverCheck.date === todayKey;

    if (seenLocally || seenOnServer || isOpen || excluded) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (tickStartRef.current !== null) {
        accumulatedMsRef.current += Date.now() - tickStartRef.current;
        tickStartRef.current = null;
      }
      return undefined;
    }

    const triggerOpen = () => {
      const activeLoggedIn = isUserLoggedIn();
      const activeUserId = activeLoggedIn ? String(getUserId() || "") : "";
      const openDate = getLocalDateKey();

      if (hasSeenPopupToday(openDate, activeUserId)) return;

      // Wait briefly if the logged-in server status check is still pending
      if (
        activeLoggedIn &&
        serverCheck.userId === activeUserId &&
        serverCheck.date === openDate &&
        serverCheck.status === "pending"
      ) {
        return;
      }

      markPopupSeenToday(openDate, activeUserId);
      if (activeLoggedIn) {
        syncPopupSeenToServer(openDate);
        setServerCheck({
          status: "seen",
          userId: activeUserId,
          date: openDate,
        });
      }
      setIsOpen(true);
    };

    const scheduleRemaining = () => {
      if (document.visibilityState === "hidden") return;
      const remaining = Math.max(0, POPUP_DELAY_MS - accumulatedMsRef.current);
      if (remaining === 0) {
        triggerOpen();
        return;
      }
      tickStartRef.current = Date.now();
      timeoutRef.current = setTimeout(() => {
        accumulatedMsRef.current = POPUP_DELAY_MS;
        tickStartRef.current = null;
        triggerOpen();
      }, remaining);
    };

    const pauseTimer = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (tickStartRef.current !== null) {
        accumulatedMsRef.current += Date.now() - tickStartRef.current;
        tickStartRef.current = null;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") pauseTimer();
      else scheduleRemaining();
    };

    scheduleRemaining();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      pauseTimer();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [
    excluded,
    isOpen,
    serverCheck.status,
    serverCheck.userId,
    serverCheck.date,
  ]);

  // Launch ascending rocket that explodes into firework cracker petals
  const launchSkyRocket = useCallback((xRatio, targetYRatio) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const color =
      FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    rocketsRef.current.push({
      x: w * (xRatio ?? 0.15 + Math.random() * 0.7),
      y: h + 10,
      vx: (Math.random() - 0.5) * 2.4,
      vy: -(9.5 + Math.random() * 4),
      targetY: h * (targetYRatio ?? 0.14 + Math.random() * 0.34),
      color,
      trail: [],
    });
  }, []);

  const explodeCracker = useCallback((cx, cy, baseColor, count = 44) => {
    const isFlowerBurst = Math.random() > 0.35;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const petalMod = isFlowerBurst ? 0.65 + 0.45 * Math.sin(angle * 6) : 1;
      const speed = (2.2 + Math.random() * 4.5) * petalMod;
      sparksRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color:
          i % 3 === 0
            ? FIREWORK_COLORS[(i + 2) % FIREWORK_COLORS.length]
            : baseColor,
        radius: 1.8 + Math.random() * 2.2,
        alpha: 1,
        decay: 0.013 + Math.random() * 0.01,
      });
    }
  }, []);

  const spawnConfettiBurst = useCallback((xRatio = 0.5, yRatio = 0.5, count = 50) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width * xRatio;
    const cy = canvas.height * yRatio;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.2 + Math.random() * 9;
      confettiRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 5.5,
        color: FIREWORK_COLORS[i % FIREWORK_COLORS.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        alpha: 1,
        circle: i % 3 === 0,
      });
    }
  }, []);

  // Full-screen Canvas fireworks + confetti animation loop
  useEffect(() => {
    if (!isOpen) return undefined;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const syncSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    syncSize();
    window.addEventListener("resize", syncSize);

    // Opening salvo of rockets & confetti
    spawnConfettiBurst(0.24, 0.52, 48);
    spawnConfettiBurst(0.76, 0.52, 48);
    launchSkyRocket(0.18, 0.22);
    launchSkyRocket(0.82, 0.24);

    // Ambient background fireworks every 1.4s while modal is open
    const ambientInterval = setInterval(() => {
      const sideX = Math.random() > 0.5 ? 0.12 + Math.random() * 0.2 : 0.68 + Math.random() * 0.2;
      launchSkyRocket(sideX, 0.16 + Math.random() * 0.28);
    }, 1350);

    const frame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update & draw ascending rockets
      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.14;

        // Draw rocket glow trail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.save();
          ctx.globalAlpha = (t + 1) / r.trail.length * 0.7;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= -1) {
          explodeCracker(r.x, r.y, r.color, 44);
          rockets.splice(i, 1);
        }
      }

      // Update & draw firework cracker sparks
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

      // Update & draw confetti pieces
      const confetti = confettiRef.current;
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.21;
        c.vx *= 0.985;
        c.rot += c.vRot;
        c.alpha -= 0.008;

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

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);

    return () => {
      clearInterval(ambientInterval);
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", syncSize);
      rocketsRef.current = [];
      sparksRef.current = [];
      confettiRef.current = [];
    };
  }, [isOpen, launchSkyRocket, explodeCracker, spawnConfettiBurst]);

  const handleClose = useCallback(() => {
    if (closeAfterWishRef.current) {
      clearTimeout(closeAfterWishRef.current);
      closeAfterWishRef.current = null;
    }
    finaleTimersRef.current.forEach(clearTimeout);
    finaleTimersRef.current = [];

    setIsClosing(true);
    const activeLoggedIn = isUserLoggedIn();
    const activeUserId = activeLoggedIn ? String(getUserId() || "") : "";
    const todayKey = getLocalDateKey();
    markPopupSeenToday(todayKey, activeUserId);
    if (activeLoggedIn) {
      syncPopupSeenToServer(todayKey);
    }
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
      setHasWished(false);
    }, 260);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  const handleWishEngineerHub = () => {
    if (hasWished) return;
    setHasWished(true);

    // Grand finale cracker & rocket barrage before closing
    spawnConfettiBurst(0.5, 0.52, 85);
    launchSkyRocket(0.16, 0.2);
    launchSkyRocket(0.5, 0.16);
    launchSkyRocket(0.84, 0.2);

    const t1 = setTimeout(() => {
      launchSkyRocket(0.28, 0.25);
      launchSkyRocket(0.72, 0.24);
      spawnConfettiBurst(0.32, 0.45, 50);
      spawnConfettiBurst(0.68, 0.45, 50);
    }, 320);

    const t2 = setTimeout(() => {
      launchSkyRocket(0.42, 0.18);
      launchSkyRocket(0.6, 0.22);
    }, 680);

    finaleTimersRef.current.push(t1, t2);
    closeAfterWishRef.current = setTimeout(() => {
      handleClose();
    }, 1650);
  };

  const handleMascotTap = () => {
    setMascotPopped(true);
    spawnConfettiBurst(0.5, 0.36, 40);
    launchSkyRocket(0.22 + Math.random() * 0.56, 0.18 + Math.random() * 0.18);
    setTimeout(() => setMascotPopped(false), 650);
  };

  if (!isOpen || excluded) return null;

  return (
    <div
      className={`ehub-ny-overlay ${isClosing ? "is-closing" : ""}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ehub-ny-title"
    >
      <canvas
        ref={canvasRef}
        className="ehub-ny-fireworks-canvas"
        aria-hidden="true"
      />

      <div
        className={`ehub-ny-card ${isClosing ? "is-closing" : ""} ${
          hasWished ? "is-finale" : ""
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Moving background celebration layer inside card */}
        <div className="ehub-ny-bg-scene" aria-hidden="true">
          <span className="ny-bg-rocket ny-bg-rocket--1">🚀</span>
          <span className="ny-bg-rocket ny-bg-rocket--2">🚀</span>
          <span className="ny-bg-flower ny-bg-flower--1">🌸</span>
          <span className="ny-bg-flower ny-bg-flower--2">🌺</span>
          <span className="ny-bg-flower ny-bg-flower--3">🌼</span>
          <span className="ny-bg-cracker ny-bg-cracker--1">🎆</span>
          <span className="ny-bg-cracker ny-bg-cracker--2">🎇</span>
          <span className="ny-bg-cracker ny-bg-cracker--3">✨</span>
          <span className="ny-bg-cap">🎓</span>
        </div>

        <button
          type="button"
          className="ehub-ny-close-btn"
          onClick={handleClose}
          aria-label="Close New Year celebration"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M18 6L6 18M6 6L18 18"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="ehub-ny-content">
          <button
            type="button"
            className={`ehub-ny-mascot-wrap ${
              mascotPopped || hasWished ? "is-cheering" : ""
            }`}
            onClick={handleMascotTap}
            title="Tap to celebrate with engineerHUB!"
            aria-label="engineerHUB celebratory mascot"
          >
            <img
              src={engineerhubMascot}
              alt="engineerHUB mascot celebrating New Year"
              className="ehub-ny-mascot-img"
            />
            <span className="ehub-ny-mascot-spark" aria-hidden="true">✨</span>
          </button>

          <h2 id="ehub-ny-title" className="ehub-ny-title">
            {userName ? (
              <>
                Happy New Year, <span className="ehub-ny-user">{userName}</span>! ✨
              </>
            ) : (
              "Happy New Year! ✨"
            )}
          </h2>

          <p className="ehub-ny-message">
            I hope you get the right job you truly deserve, with zero ghosting and great wins ahead. All the best!
          </p>

          <button
            type="button"
            className={`ehub-ny-wish-btn ${hasWished ? "is-wished" : ""}`}
            onClick={handleWishEngineerHub}
            disabled={hasWished}
          >
            {hasWished
              ? "Happy New Year from engineerHUB! 🎆✨"
              : "Wish Happy New Year to engineerHUB 🎉"}
          </button>
        </div>
      </div>
    </div>
  );
}
