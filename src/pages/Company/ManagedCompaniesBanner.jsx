import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../../services/APIUtils";
import { FaChevronRight, FaBuilding, FaBriefcase } from "react-icons/fa";
import "./ManagedCompaniesBanner.css";

// Realistic fallback companies for initial render before backend endpoint is active
const FALLBACK_COMPANIES = [
  {
    _id: "comp_001",
    name: "Google",
    image: "https://www.google.com/favicon.ico",
    liveOpportunitiesCount: 14,
  },
  {
    _id: "comp_002",
    name: "Microsoft",
    image: "https://c.s-microsoft.com/favicon.ico",
    liveOpportunitiesCount: 22,
  },
  {
    _id: "comp_003",
    name: "Stripe",
    image: "https://stripe.com/favicon.ico",
    liveOpportunitiesCount: 8,
  },
  {
    _id: "comp_004",
    name: "Amazon",
    image: "https://www.amazon.com/favicon.ico",
    liveOpportunitiesCount: 31,
  },
  {
    _id: "comp_005",
    name: "Meta",
    image: "https://static.xx.fbcdn.net/rsrc.php/yb/r/hLRfl1T9LQ2.ico",
    liveOpportunitiesCount: 19,
  },
  {
    _id: "comp_006",
    name: "Uber",
    image: "https://www.uber.com/favicon.ico",
    liveOpportunitiesCount: 11,
  },
  {
    _id: "comp_007",
    name: "Netflix",
    image: "https://assets.nflxext.com/us/ffe/siteui/common/icons/nficon2016.ico",
    liveOpportunitiesCount: 6,
  },
];

export default function ManagedCompaniesBanner() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState(FALLBACK_COMPANIES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await axios.get(`${API_URL}api/v1/joub/public/companies`);
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setCompanies(res.data.data);
        }
      } catch (err) {
        // Quiet fallback during frontend phase
      }
    };
    fetchCompanies();
  }, []);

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

        {/* Logos Carousel / Grid */}
        <div className="companies-logo-track">
          {companies.map((company) => (
            <div
              key={company._id}
              className="company-logo-card"
              onClick={() => navigate(`/companies/${company._id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  navigate(`/companies/${company._id}`);
                }
              }}
              title={`View ${company.name} profile & live opportunities`}
            >
              <div className="company-logo-box">
                <img
                  src={company.image || "https://via.placeholder.com/56"}
                  alt={`${company.name} logo`}
                  className="company-logo-img"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/56?text=" + encodeURIComponent(company.name.slice(0, 2));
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
          ))}
        </div>
      </div>
    </section>
  );
}
