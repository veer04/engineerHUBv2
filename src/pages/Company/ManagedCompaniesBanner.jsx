import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../../services/APIUtils";
import { FaChevronRight, FaCheckCircle } from "react-icons/fa";
import "./ManagedCompaniesBanner.css";

export default function ManagedCompaniesBanner() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await axios.get(`${API_URL}api/v1/joub/public/companies`);
        if (res.data?.success && Array.isArray(res.data.data)) {
          setCompanies(res.data.data);
        } else {
          setCompanies([]);
        }
      } catch (err) {
        setCompanies([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  if (!loading && companies.length === 0) {
    return null;
  }

  const sortedCompanies = [...companies].sort(
    (a, b) =>
      (b.liveOpportunitiesCount || 0) - (a.liveOpportunitiesCount || 0) ||
      (a.name || "").localeCompare(b.name || "")
  );

  const renderCompanyCard = (company, keyPrefix) => (
    <div
      key={`${keyPrefix}-${company._id}`}
      className="company-logo-card"
      onClick={() => navigate(`/companies/${company._id}`)}
      role="button"
      tabIndex={keyPrefix === "clone" ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          navigate(`/companies/${company._id}`);
        }
      }}
      title={`View ${company.name} profile & live opportunities`}
    >
      {company.isProfileVerified && (
        <span
          className="banner-verified-tick"
          title="Reviewed & Verified by engineerHUB"
          aria-label="Verified Company"
        >
          <FaCheckCircle />
        </span>
      )}
      <div className="company-logo-box">
        <img
          src={company.image || "https://via.placeholder.com/56"}
          alt={`${company.name} logo`}
          className="company-logo-img"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://via.placeholder.com/56?text=" +
              encodeURIComponent((company.name || "CO").slice(0, 2));
          }}
        />
      </div>
      <span className="company-card-name">{company.name}</span>
      {company.liveOpportunitiesCount > 0 && (
        <span className="openings-pill">
          {company.liveOpportunitiesCount} Openings
        </span>
      )}
    </div>
  );

  return (
    <section className="managed-companies-banner" aria-label="Selected Hiring Companies">
      <div className="managed-companies-container">
        {/* Banner Header */}
        <div className="managed-companies-header">
          <div className="header-text-group">
            <div className="banner-tag">
              <span className="pulse-dot" />
              <span>Direct Career Aggregations</span>
            </div>
            <h2>Explore Top Hiring Companies</h2>
            <p>
              Discover and apply for verified opportunities collected directly from official company career pages.
            </p>
          </div>
          <Link to="/companies" className="view-all-companies-btn">
            <span>View All Companies</span>
            <FaChevronRight className="arrow-icon" />
          </Link>
        </div>

        {/* 2-Row Infinite Looping Carousel (Web) / Horizontal Scroll (Mobile) */}
        <div className="companies-carousel-viewport">
          <div className="companies-marquee-track">
            <div className="companies-marquee-grid">
              {sortedCompanies.map((company) => renderCompanyCard(company, "primary"))}
            </div>
            {sortedCompanies.length > 0 && (
              <div className="companies-marquee-grid marquee-clone" aria-hidden="true">
                {sortedCompanies.map((company) => renderCompanyCard(company, "clone"))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
