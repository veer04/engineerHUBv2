import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBriefcase, FaCheckCircle, FaChevronRight, FaMapMarkerAlt } from "react-icons/fa";
import "./CompanyDirectoryCard.css";

export const getOpportunitiesCount = (comp) =>
  comp.liveOpportunitiesCount ??
  (comp.liveJobsCount || 0) + (comp.liveInternshipsCount || 0);

/**
 * Structured company directory card showing logo, status, metadata,
 * unified Opportunities count (jobs + internships), and CTA.
 */
export function CompanyDirectoryCard({ company, isClone = false }) {
  const navigate = useNavigate();
  const [logoFailed, setLogoFailed] = useState(false);

  const opportunitiesCount = getOpportunitiesCount(company);
  const showFallbackInitials = !company.image || logoFailed;

  return (
    <div
      className="company-directory-card"
      onClick={() => navigate(`/companies/${company._id}`)}
      role="button"
      tabIndex={isClone ? -1 : 0}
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
        <div className="company-title-verified-row">
          <h3 className="company-title">{company.name}</h3>
          {company.isProfileVerified && (
            <FaCheckCircle
              className="company-verified-tick"
              title="Reviewed & Verified by engineerHUB"
              aria-label="Verified Company"
            />
          )}
        </div>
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
 * Smooth infinite-loop horizontal carousel displaying all companies on desktop and mobile.
 */
export function CompanyDirectoryFeed({ companies = [] }) {
  if (!Array.isArray(companies) || companies.length === 0) {
    return null;
  }

  // Ensure enough cards in the base track when only a few companies exist so the loop stays seamless
  const baseCompanies =
    companies.length >= 6
      ? companies
      : Array.from(
          { length: Math.ceil(6 / companies.length) },
          () => companies
        ).flat();

  // ~5s per card keeps scroll speed steady regardless of total company count
  const durationSeconds = Math.max(25, baseCompanies.length * 5);

  return (
    <div
      className="directory-carousel-viewport"
      style={{ "--directory-carousel-duration": `${durationSeconds}s` }}
    >
      <div className="directory-marquee-track">
        <div className="directory-marquee-group">
          {baseCompanies.map((comp, idx) => (
            <CompanyDirectoryCard
              key={`primary-${comp._id}-${idx}`}
              company={comp}
            />
          ))}
        </div>
        <div className="directory-marquee-group marquee-clone" aria-hidden="true">
          {baseCompanies.map((comp, idx) => (
            <CompanyDirectoryCard
              key={`clone-${comp._id}-${idx}`}
              company={comp}
              isClone
            />
          ))}
        </div>
      </div>
    </div>
  );
}
