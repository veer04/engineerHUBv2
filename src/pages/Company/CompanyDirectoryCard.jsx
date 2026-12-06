import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBriefcase, FaChevronRight, FaMapMarkerAlt } from "react-icons/fa";
import "./CompanyDirectoryCard.css";

export const getOpportunitiesCount = (comp) =>
  comp.liveOpportunitiesCount ??
  (comp.liveJobsCount || 0) + (comp.liveInternshipsCount || 0);

/**
 * Structured company directory card showing logo, status, metadata,
 * unified Opportunities count (jobs + internships), and CTA.
 */
export function CompanyDirectoryCard({ company }) {
  const navigate = useNavigate();
  const [logoFailed, setLogoFailed] = useState(false);

  const opportunitiesCount = getOpportunitiesCount(company);
  const showFallbackInitials = !company.image || logoFailed;

  return (
    <div
      className="company-directory-card"
      onClick={() => navigate(`/companies/${company._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(`/companies/${company._id}`);
        }
      }}
    >
      {/* Top Row: Logo & Hiring Status */}
      <div className="card-top-header">
        <div className="company-logo-frame">
          {showFallbackInitials ? (
            <span className="company-logo-fallback">
              {(company.name || "CO").slice(0, 2).toUpperCase()}
            </span>
          ) : (
            <img
              src={company.image}
              alt={`${company.name} logo`}
              className="company-logo-image"
              onError={() => setLogoFailed(true)}
            />
          )}
        </div>
        <div className="company-badge-total">
          {opportunitiesCount > 0 ? (
            <span className="hiring-active-badge">
              <span className="status-dot" />
              Hiring Now
            </span>
          ) : (
            <span className="hiring-inactive-badge">Upcoming</span>
          )}
        </div>
      </div>

      {/* Company Identity & Metadata */}
      <div className="card-body-info">
        <h3 className="company-title">{company.name}</h3>
        {company.industry && (
          <span className="company-industry-tag">{company.industry}</span>
        )}
        {company.headquarters && (
          <div className="company-location-row" title={company.headquarters}>
            <FaMapMarkerAlt className="location-icon" />
            <span>{company.headquarters}</span>
          </div>
        )}
      </div>

      {/* Unified Opportunities Metric */}
      <div className="opportunities-summary-box">
        <div className="opportunities-meta">
          <span className="opportunities-icon-badge">
            <FaBriefcase />
          </span>
          <div className="opportunities-labels">
            <span className="opportunities-title">Opportunities</span>
            <span className="opportunities-subtitle">Jobs &amp; Internships</span>
          </div>
        </div>
        <span className="opportunities-count">{opportunitiesCount}</span>
      </div>

      {/* Card Footer Link */}
      <div className="card-footer-cta">
        <span>View Opportunities</span>
        <FaChevronRight className="chevron-icon" />
      </div>
    </div>
  );
}

/**
 * 4-column desktop grid that switches to a vertical progressive-loading list on mobile.
 */
export function CompanyDirectoryFeed({ companies = [], batchSize = 4 }) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 640px)").matches
      : false
  );
  const [visibleCount, setVisibleCount] = useState(batchSize);
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(max-width: 640px)");
    const handleChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    setVisibleCount(batchSize);
  }, [companies, batchSize]);

  const hasMoreOnMobile = isMobile && visibleCount < companies.length;

  useEffect(() => {
    if (!hasMoreOnMobile || !sentinelRef.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount((prev) => Math.min(companies.length, prev + batchSize));
        }
      },
      { rootMargin: "220px 0px" }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMoreOnMobile, companies.length, batchSize]);

  const displayedCompanies = isMobile
    ? companies.slice(0, visibleCount)
    : companies.slice(0, batchSize);

  return (
    <div className="directory-feed-wrap">
      <div className="directory-feed-grid">
        {displayedCompanies.map((comp) => (
          <CompanyDirectoryCard key={comp._id} company={comp} />
        ))}
      </div>
      {hasMoreOnMobile && (
        <div
          ref={sentinelRef}
          className="directory-scroll-sentinel"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
