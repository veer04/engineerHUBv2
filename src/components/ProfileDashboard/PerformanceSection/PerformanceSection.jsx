import React, { useEffect, useState, useCallback } from "react";
import "./performancesection.css";
import { useNavigate } from "react-router-dom";
import { HiOutlineBriefcase } from "react-icons/hi2";
import { FiChevronDown, FiChevronUp, FiExternalLink } from "react-icons/fi";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/getCookieValues";
import PaginationCompNewSaif from "../PaginationNewCompSaif/PaginationCompNewSaif";

const PREVIEW_LIMIT = 3;
const PAGE_LIMIT = 6;

const STATUS_STYLE_MAP = {
  grey: {
    bg: "#f1f5f9",
    border: "#cbd5e1",
    color: "#475569",
    dot: "#64748b",
  },
  green: {
    bg: "#ecfdf5",
    border: "#a7f3d0",
    color: "#047857",
    dot: "#10b981",
  },
  "green-selected": {
    bg: "#dcfce7",
    border: "#86efac",
    color: "#15803d",
    dot: "#16a34a",
  },
  "yellow-shortlisting": {
    bg: "#fffef2",
    border: "#fef08a",
    color: "#422006",
    dot: "#eab308",
  },
  "yellow-shortlisted": {
    bg: "#fefce8",
    border: "#fde047",
    color: "#422006",
    dot: "#eab308",
  },
  "yellow-assessment": {
    bg: "#fefae0",
    border: "#facc15",
    color: "#3f2c06",
    dot: "#ca8a04",
  },
  "yellow-interview": {
    bg: "#fef9c3",
    border: "#facc15",
    color: "#3b2704",
    dot: "#ca8a04",
  },
  red: {
    bg: "#fef2f2",
    border: "#fecaca",
    color: "#dc2626",
    dot: "#ef4444",
  },
};

function getStatusAppearance(app) {
  if (app?.statusTone && STATUS_STYLE_MAP[app.statusTone]) {
    return STATUS_STYLE_MAP[app.statusTone];
  }
  const label = String(app?.displayStatus || app?.status || "").toLowerCase();
  if (label.includes("view")) return STATUS_STYLE_MAP.grey;
  if (label.includes("not selected") || label.includes("reject") || label.includes("removed")) {
    return STATUS_STYLE_MAP.red;
  }
  if (label.includes("interview")) return STATUS_STYLE_MAP["yellow-interview"];
  if (label.includes("assessment")) return STATUS_STYLE_MAP["yellow-assessment"];
  if (label.includes("shortlisted")) return STATUS_STYLE_MAP["yellow-shortlisted"];
  if (label.includes("shortlisting") || label.includes("process") || label.includes("sort")) {
    return STATUS_STYLE_MAP["yellow-shortlisting"];
  }
  return STATUS_STYLE_MAP.green;
}

function formatActivityMeta(app) {
  const dateRaw = app?.createdAt || app?.activityDate;
  const dateLabel = dateRaw
    ? new Date(dateRaw).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  const verb =
    app?.sourceType === "viewed"
      ? "Viewed"
      : app?.sourceType === "redirected"
      ? "Redirected"
      : "Applied";

  return dateLabel ? `${verb} · ${dateLabel}` : verb;
}

function CompanyAvatar({ logo, name }) {
  const [broken, setBroken] = useState(false);
  const cleanName = String(name || "E").trim();
  const initial = cleanName.charAt(0).toUpperCase();

  if (logo && !broken) {
    return (
      <img
        src={logo}
        alt={cleanName}
        className="app-company-logo"
        onError={() => setBroken(true)}
      />
    );
  }
  return <span className="app-company-initials">{initial}</span>;
}

const PerformanceSection = () => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [applicationsData, setApplicationsData] = useState({
    applications: [],
    summary: null,
  });

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_URL}api/v1/userDashboard/applicationResult?page=${currentPage}&limit=${PAGE_LIMIT}`,
        {
          method: "GET",
          headers: {
            accesstoken: getAccessToken(),
          },
        }
      );

      const json = await response.json();
      if (json?.data) {
        setApplicationsData(json.data);
        setTotalPages(Number(json.data.totalPage || 1));
        setCurrentPage(Number(json.data.currentPage || 1));
        setTotalItems(Number(json.data.totalItems ?? (json.data.applications?.length || 0)));
      }
    } catch (error) {
      console.error("Error getting applications data:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleToggleAnalysis = () => {
    if (isExpanded) {
      setIsExpanded(false);
      if (currentPage !== 1) setCurrentPage(1);
    } else {
      setIsExpanded(true);
    }
  };

  const handleOpenOpportunity = (hiring) => {
    if (!hiring?._id) return;
    const isInternship = hiring.opportunityType === "Internship";
    navigate(
      isInternship
        ? `/career/internships/${hiring._id}`
        : `/career/jobs/${hiring._id}`
    );
  };

  const allRows = Array.isArray(applicationsData?.applications)
    ? applicationsData.applications
    : [];
  const visibleRows = isExpanded ? allRows : allRows.slice(0, PREVIEW_LIMIT);
  const summary = applicationsData?.summary || {};
  const hasAnyItems = allRows.length > 0;
  const shouldShowAnalysisToggle = allRows.length > 1 || totalItems > PREVIEW_LIMIT;

  return (
    <section className="performance-section-main-div">
      <div className="apps-header-row">
        <div className="apps-title-group">
          <span className="apps-title-icon" aria-hidden="true">
            <HiOutlineBriefcase size={17} />
          </span>
          <h3 className="apps-heading">Your Applications</h3>
        </div>

        {totalItems > 0 && (
          <span className="apps-total-pill">{totalItems} tracked</span>
        )}
      </div>

      {/* Summary stats shown on Desktop only (hidden on Mobile per design spec; never shows job profile score) */}
      {!isMobile && (
        <div className="apps-summary-grid">
          <div className="apps-summary-card apps-summary-card--green">
            <span className="apps-summary-value">
              {summary.appliedOrRedirected ?? 0}
            </span>
            <span className="apps-summary-label">Applied &amp; Redirected</span>
          </div>

          <div className="apps-summary-card apps-summary-card--yellow">
            <span className="apps-summary-value">
              {summary.inProgress ?? 0}
            </span>
            <span className="apps-summary-label">Shortlisted &amp; Rounds</span>
          </div>

          <div className="apps-summary-card apps-summary-card--grey">
            <span className="apps-summary-value">{summary.viewed ?? 0}</span>
            <span className="apps-summary-label">Viewed Opportunities</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      {loading && allRows.length === 0 ? (
        <div className="apps-loading-box" aria-busy="true">
          <div className="apps-skeleton-row" />
          <div className="apps-skeleton-row" />
          <div className="apps-skeleton-row" />
        </div>
      ) : !hasAnyItems ? (
        <div className="apps-empty-state">
          <p className="apps-empty-text">
            You haven&apos;t viewed or applied to any jobs yet.
          </p>
          <button
            type="button"
            className="apps-browse-capsule"
            onClick={() => navigate("/career/jobs")}
          >
            Browse Opportunities <FiExternalLink size={13} />
          </button>
        </div>
      ) : (
        <div className="apps-content-wrap">
          <div
            className={`apps-list-viewport ${
              !isExpanded && shouldShowAnalysisToggle ? "is-collapsed-fade" : ""
            }`}
          >
            {loading && (
              <div className="apps-refreshing-overlay">
                <span className="apps-mini-spinner" />
              </div>
            )}

            {!isMobile ? (
              <div className="apps-table-scroll">
                <table className="apps-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Company</th>
                      <th>Role</th>
                      <th>Activity</th>
                      <th className="apps-col-status">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((app, index) => {
                      const hiring = app?.hiringId || {};
                      const organisationName = hiring.organisationName || "Company";
                      const opportunityName = hiring.opportunityName || "Role";
                      const statusLabel = app.displayStatus || app.status || "Applied";
                      const pillStyle = getStatusAppearance(app);
                      const rowNum =
                        (isExpanded ? (currentPage - 1) * PAGE_LIMIT : 0) + index + 1;

                      return (
                        <tr
                          key={`${app._id || index}-${hiring._id || index}`}
                          className="apps-table-row"
                          onClick={() => handleOpenOpportunity(hiring)}
                        >
                          <td className="apps-cell-index">{rowNum}</td>
                          <td>
                            <div className="apps-company-cell">
                              <CompanyAvatar
                                logo={hiring.organisationLogo}
                                name={organisationName}
                              />
                              <span className="apps-company-name">
                                {organisationName}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className="apps-role-name">{opportunityName}</span>
                          </td>
                          <td className="apps-cell-date">
                            {formatActivityMeta(app)}
                          </td>
                          <td className="apps-col-status">
                            <span
                              className="apps-status-badge"
                              style={{
                                backgroundColor: pillStyle.bg,
                                borderColor: pillStyle.border,
                                color: pillStyle.color,
                              }}
                            >
                              <span
                                className="apps-status-dot"
                                style={{ backgroundColor: pillStyle.dot }}
                              />
                              <span>{statusLabel}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="apps-mobile-list">
                {visibleRows.map((app, index) => {
                  const hiring = app?.hiringId || {};
                  const organisationName = hiring.organisationName || "Company";
                  const opportunityName = hiring.opportunityName || "Role";
                  const statusLabel = app.displayStatus || app.status || "Applied";
                  const pillStyle = getStatusAppearance(app);

                  return (
                    <div
                      key={`${app._id || index}-${hiring._id || index}`}
                      className="apps-mobile-card"
                      onClick={() => handleOpenOpportunity(hiring)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleOpenOpportunity(hiring);
                        }
                      }}
                    >
                      <div className="apps-mobile-card-top">
                        <div className="apps-mobile-card-left">
                          <CompanyAvatar
                            logo={hiring.organisationLogo}
                            name={organisationName}
                          />
                          <div className="apps-mobile-titles">
                            <div className="apps-mobile-role">{opportunityName}</div>
                            <div className="apps-mobile-company">
                              {organisationName}
                            </div>
                          </div>
                        </div>

                        <span
                          className="apps-status-badge"
                          style={{
                            backgroundColor: pillStyle.bg,
                            borderColor: pillStyle.border,
                            color: pillStyle.color,
                          }}
                        >
                          <span
                            className="apps-status-dot"
                            style={{ backgroundColor: pillStyle.dot }}
                          />
                          <span>{statusLabel}</span>
                        </span>
                      </div>

                      <div className="apps-mobile-card-meta">
                        {formatActivityMeta(app)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!isExpanded && shouldShowAnalysisToggle && (
              <div className="apps-fade-overlay" aria-hidden="true" />
            )}
          </div>

          {shouldShowAnalysisToggle && (
            <div
              className={`apps-analysis-footer ${
                !isExpanded ? "is-floating-over-fade" : ""
              }`}
            >
              <button
                type="button"
                className={`apps-analysis-capsule-btn ${
                  isExpanded ? "is-open" : ""
                }`}
                onClick={handleToggleAnalysis}
              >
                <span>{isExpanded ? "Close Analysis" : "View Analysis"}</span>
                {isExpanded ? (
                  <FiChevronUp size={15} />
                ) : (
                  <FiChevronDown size={15} />
                )}
              </button>
            </div>
          )}

          {isExpanded && totalPages > 1 && (
            <div className="apps-pagination-wrap">
              <PaginationCompNewSaif
                pages={totalPages}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default PerformanceSection;
