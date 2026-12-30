import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import "./streakcard.css";
import StreakDayBox from "./StreakDayBox";
import axios from "axios";
import { FiRefreshCw } from "react-icons/fi";
import { FaFire, FaTrophy } from "react-icons/fa";
import { API_URL } from "../../../../services/APIUtils";
import { getAccessToken } from "../../../../features/getCookieValues";
import { getUserRole, isUserLoggedIn } from "../../../../features/User/UserDetails";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const StreakCard = ({ userId = null, isOwnProfile = false }) => {
  const [contributionData, setContributionData] = useState({});
  const [statistics, setStatistics] = useState({});
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1024
  );

  const graphScrollRef = useRef(null);
  const isMountedRef = useRef(true);

  const fetchStreakData = useCallback(
    async ({ manualRefresh = false } = {}) => {
      try {
        setIsRefreshing(true);
        setError(null);

        const token = getAccessToken();
        const viewerRole = isUserLoggedIn() ? getUserRole() : "";
        const canUsePrivateApi =
          !userId &&
          isOwnProfile &&
          Boolean(token) &&
          (viewerRole === "User" || viewerRole === "Alumni");

        let response;
        if (canUsePrivateApi) {
          response = manualRefresh
            ? await axios.post(
                `${API_URL}api/v1/streak/refresh`,
                {},
                { headers: { accesstoken: token } }
              )
            : await axios.get(`${API_URL}api/v1/streak/data`, {
                headers: { accesstoken: token },
              });
        } else if (userId) {
          response = await axios.get(
            `${API_URL}api/v1/streak/public/${userId}${
              manualRefresh ? "?refresh=1" : ""
            }`,
            token ? { headers: { accesstoken: token } } : undefined
          );
        } else {
          setHasLoaded(true);
          setIsRefreshing(false);
          return;
        }

        if (!isMountedRef.current) return;

        if (response.data?.success && response.data?.data) {
          const payload = response.data.data;
          setContributionData(payload.contributionData || {});
          setStatistics(payload.statistics || {});
          setHasLoaded(true);

          if (
            canUsePrivateApi &&
            payload.milestoneNotification &&
            typeof window !== "undefined"
          ) {
            window.dispatchEvent(
              new CustomEvent("ehub:streak-milestone", {
                detail: {
                  notification: payload.milestoneNotification,
                  source: manualRefresh ? "refresh" : "load",
                },
              })
            );
          }
        } else {
          setError("Could not load streak data.");
        }
      } catch (err) {
        if (!isMountedRef.current) return;
        console.error("Error fetching streak data:", err);
        setError("Unable to refresh streak right now.");
      } finally {
        if (isMountedRef.current) {
          setHasLoaded(true);
          setIsRefreshing(false);
        }
      }
    },
    [userId, isOwnProfile]
  );

  useEffect(() => {
    isMountedRef.current = true;
    setHasLoaded(false);
    setContributionData({});
    setStatistics({});
    fetchStreakData({ manualRefresh: false });
    return () => {
      isMountedRef.current = false;
    };
  }, [fetchStreakData]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { boxSize, gap, colWidth, dayLabelWidth } = useMemo(() => {
    if (windowWidth <= 480) {
      return { boxSize: 10, gap: 3, colWidth: 13, dayLabelWidth: 26 };
    }
    if (windowWidth <= 768) {
      return { boxSize: 11, gap: 3, colWidth: 14, dayLabelWidth: 28 };
    }
    return { boxSize: 11, gap: 2.5, colWidth: 13.5, dayLabelWidth: 28 };
  }, [windowWidth]);

  const { grid, monthLabels, totalContributions } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yearDates = [];
    for (let i = 0; i < 365; i++) {
      const raw = contributionData[i];
      let tokens = 0;
      let activityLevel = 0;

      if (typeof raw === "number") {
        activityLevel = raw;
        tokens = raw === 0 ? 0 : raw === 1 ? 1 : raw === 2 ? 4 : raw === 3 ? 7 : 10;
      } else if (raw && typeof raw === "object") {
        tokens = Number(raw.tokens) || 0;
        activityLevel = Number(raw.activityLevel) || 0;
      }

      const date = new Date(today);
      date.setDate(date.getDate() - (364 - i));
      date.setHours(0, 0, 0, 0);

      yearDates.push({
        date,
        isToday: date.getTime() === today.getTime(),
        isPast: date < today,
        isFuture: date > today,
        hasActivity: tokens > 0,
        tokens,
        activityLevel,
      });
    }

    // Pad leading cells so row 0 is always Monday
    const leadingEmpty = yearDates.length
      ? (yearDates[0].date.getDay() + 6) % 7
      : 0;
    const padded = [
      ...Array.from({ length: leadingEmpty }, () => null),
      ...yearDates,
    ];

    const weeks = [];
    for (let i = 0; i < padded.length; i += 7) {
      const week = padded.slice(i, i + 7);
      while (week.length < 7) week.push(null);
      weeks.push(week);
    }

    const builtGrid = WEEK_DAYS.map((_, dow) =>
      weeks.map((week) => week[dow] || null)
    );

    const labels = [];
    for (let m = 0; m < 12; m++) {
      let idx = padded.findIndex(
        (d) => d && d.date.getMonth() === m && d.date.getDate() === 1
      );
      if (idx === -1) {
        idx = padded.findIndex((d) => d && d.date.getMonth() === m);
      }
      if (idx !== -1) {
        const weekIndex = Math.floor(idx / 7);
        const alreadyPlacedNear = labels.some(
          (prev) => Math.abs(prev.weekIndex - weekIndex) < 2
        );
        if (!alreadyPlacedNear) {
          labels.push({ month: MONTH_NAMES[m], weekIndex });
        }
      }
    }
    labels.sort((a, b) => a.weekIndex - b.weekIndex);

    const computedTotal =
      typeof statistics.totalTokens === "number"
        ? statistics.totalTokens
        : yearDates.reduce((sum, d) => sum + (d?.tokens || 0), 0);

    return {
      grid: builtGrid,
      monthLabels: labels,
      totalContributions: computedTotal,
    };
  }, [contributionData, statistics.totalTokens]);

  // Default scroll to the latest month (rightmost side) when horizontally scrollable
  const scrollToLatestMonth = useCallback(() => {
    const el = graphScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll > 4) {
      el.scrollLeft = maxScroll;
    }
  }, []);

  useEffect(() => {
    if (!hasLoaded) return undefined;
    const rafId = requestAnimationFrame(scrollToLatestMonth);
    window.addEventListener("resize", scrollToLatestMonth);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", scrollToLatestMonth);
    };
  }, [hasLoaded, windowWidth, scrollToLatestMonth]);

  const currentStreak = Number(statistics.currentStreak || 0);
  const longestStreak = Number(statistics.longestStreak || 0);
  const hasContributionEntries = Object.keys(contributionData || {}).length > 0;

  if (!hasLoaded && isRefreshing && !hasContributionEntries) {
    return (
      <div className="github-streak-container">
        <div className="streak-skeleton-surface" aria-busy="true">
          <div className="streak-skeleton-header">
            <div className="streak-skeleton-line streak-skeleton-line--title" />
            <div className="streak-skeleton-line streak-skeleton-line--btn" />
          </div>
          <div className="streak-skeleton-grid" />
        </div>
      </div>
    );
  }

  return (
    <div className="github-streak-container">
      {/* Top row above streak box: Current streak pill + compact transparent Refresh button */}
      <div className="streak-header">
        <div className="streak-top-left">
          <span
            className={`streak-stat-pill ${
              currentStreak > 0 ? "streak-stat-pill--active" : ""
            }`}
          >
            <FaFire className="streak-pill-icon streak-pill-icon--fire" />
            <span>
              Current streak: <strong>{currentStreak}</strong>{" "}
              {currentStreak === 1 ? "day" : "days"}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => fetchStreakData({ manualRefresh: true })}
          disabled={isRefreshing}
          className={`streak-refresh-pill ${isRefreshing ? "is-refreshing" : ""}`}
          aria-label="Refresh streak data"
        >
          <FiRefreshCw
            className={`streak-refresh-icon ${isRefreshing ? "is-spinning" : ""}`}
          />
          <span>{isRefreshing ? "Syncing..." : "Refresh"}</span>
        </button>
      </div>

      {error && (
        <div className="streak-inline-error" role="status">
          <span>{error}</span>
          <button
            type="button"
            className="streak-retry-link"
            onClick={() => fetchStreakData({ manualRefresh: true })}
          >
            Retry
          </button>
        </div>
      )}

      {/* Streak calendar card — stays intact during refresh with frosted loader overlay */}
      <div className="streak-graph-surface">
        {isRefreshing && (
          <div className="streak-refresh-overlay" role="status" aria-live="polite">
            <div className="streak-refresh-loader-pill">
              <span className="streak-overlay-spinner" aria-hidden="true" />
              <span>Refreshing streak...</span>
            </div>
          </div>
        )}

        <div className="streak-calendar-frame">
          <div className="day-labels" style={{ width: `${dayLabelWidth}px` }}>
            {WEEK_DAYS.map((dayName) => (
              <div
                key={dayName}
                className="day-label"
                style={{
                  height: `${boxSize}px`,
                  lineHeight: `${boxSize}px`,
                  marginBottom: `${gap}px`,
                }}
              >
                {dayName}
              </div>
            ))}
          </div>

          <div className="contribution-graph" ref={graphScrollRef}>
            <div
              className="month-labels"
              style={{
                height: 18,
                width: `${(grid[0]?.length || 53) * colWidth + 16}px`,
              }}
            >
              {monthLabels.map((lbl, idx) => {
                const left = lbl.weekIndex * colWidth + 2;
                return (
                  <div
                    key={`${lbl.month}-${idx}`}
                    className="month-label"
                    style={{ left: `${left}px` }}
                  >
                    {lbl.month}
                  </div>
                );
              })}
            </div>

            <div className="contribution-grid" style={{ gap: `${gap}px` }}>
              {grid.map((weekRow, dayOfWeek) => (
                <div
                  key={dayOfWeek}
                  className="week-row"
                  style={{ gap: `${gap}px` }}
                >
                  {weekRow.map((dateObj, weekIndex) => (
                    <StreakDayBox
                      key={`${dayOfWeek}-${weekIndex}`}
                      dateObj={dateObj}
                      boxSize={boxSize}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer directly below streak box: actions in last year + best streak + legend */}
      <div className="streak-footer-row">
        <div className="streak-footer-stats">
          <span className="contribution-count">
            {totalContributions}{" "}
            {totalContributions === 1 ? "action" : "actions"} in the last year
          </span>

          {longestStreak > 0 && (
            <span className="streak-stat-pill streak-stat-pill--subtle">
              <FaTrophy className="streak-pill-icon streak-pill-icon--gold" />
              <span>
                Best: <strong>{longestStreak}</strong>{" "}
                {longestStreak === 1 ? "day" : "days"}
              </span>
            </span>
          )}
        </div>

        <div className="contribution-legend">
          <span className="legend-text">Less</span>
          <div className="legend-squares">
            {[0, 1, 2, 3, 4].map((lvl) => (
              <div
                key={lvl}
                className={`legend-square level-${lvl}`}
                style={{ width: `${boxSize}px`, height: `${boxSize}px` }}
              />
            ))}
          </div>
          <span className="legend-text">More</span>
        </div>
      </div>

      <div className="streak-info-note">
        <div className="note-item">
          <span className="note-bullet">•</span>
          <span className="note-text">
            Login/signup, active cookie sessions, profile updates, opportunity
            applications, referral session selection, and digital product purchases
            are counted as actions.
          </span>
        </div>
        <div className="note-item">
          <span className="note-bullet">•</span>
          <span className="note-text">
            Maintaining a streak of 30+ days earns eligibility for resume
            guidance from our mentor and free referrals to leading MNCs, top
            startups, and MAANG companies.
          </span>
        </div>
        <div className="note-item">
          <span className="note-bullet">•</span>
          <span className="note-text">
            Profiles of top streak holders are featured on the home page and
            celebrated across our official channels.
          </span>
        </div>
      </div>
    </div>
  );
};

export default StreakCard;
