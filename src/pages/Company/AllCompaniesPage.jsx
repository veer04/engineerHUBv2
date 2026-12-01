import React, { useState, useEffect, useLayoutEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import axios from "axios";
import { API_URL } from "../../services/APIUtils";
import {
  FaBuilding,
  FaBriefcase,
  FaGraduationCap,
  FaSearch,
  FaTimes,
  FaChevronRight,
  FaExternalLinkAlt,
  FaArrowLeft,
  FaSpinner,
} from "react-icons/fa";
import "./AllCompaniesPage.css";

// Realistic fallback companies for initial rendering during Phase 2
const FALLBACK_ALL_COMPANIES = [
  {
    _id: "comp_001",
    name: "Google",
    image: "https://www.google.com/favicon.ico",
    liveJobsCount: 12,
    liveInternshipsCount: 2,
    liveOpportunitiesCount: 14,
    industry: "Cloud & Technology",
    headquarters: "Mountain View, CA / Bangalore",
  },
  {
    _id: "comp_002",
    name: "Microsoft",
    image: "https://c.s-microsoft.com/favicon.ico",
    liveJobsCount: 18,
    liveInternshipsCount: 4,
    liveOpportunitiesCount: 22,
    industry: "Enterprise Software & AI",
    headquarters: "Redmond, WA / Hyderabad",
  },
  {
    _id: "comp_003",
    name: "Stripe",
    image: "https://stripe.com/favicon.ico",
    liveJobsCount: 6,
    liveInternshipsCount: 2,
    liveOpportunitiesCount: 8,
    industry: "Financial Infrastructure",
    headquarters: "San Francisco, CA / Remote",
  },
  {
    _id: "comp_004",
    name: "Amazon",
    image: "https://www.amazon.com/favicon.ico",
    liveJobsCount: 25,
    liveInternshipsCount: 6,
    liveOpportunitiesCount: 31,
    industry: "E-Commerce & AWS Cloud",
    headquarters: "Seattle, WA / Bangalore",
  },
  {
    _id: "comp_005",
    name: "Meta",
    image: "https://static.xx.fbcdn.net/rsrc.php/yb/r/hLRfl1T9LQ2.ico",
    liveJobsCount: 15,
    liveInternshipsCount: 4,
    liveOpportunitiesCount: 19,
    industry: "Social Technology & AI",
    headquarters: "Menlo Park, CA",
  },
  {
    _id: "comp_006",
    name: "Uber",
    image: "https://www.uber.com/favicon.ico",
    liveJobsCount: 9,
    liveInternshipsCount: 2,
    liveOpportunitiesCount: 11,
    industry: "Mobility & Technology",
    headquarters: "San Francisco, CA / Bangalore",
  },
  {
    _id: "comp_007",
    name: "Netflix",
    image: "https://assets.nflxext.com/us/ffe/siteui/common/icons/nficon2016.ico",
    liveJobsCount: 5,
    liveInternshipsCount: 1,
    liveOpportunitiesCount: 6,
    industry: "Streaming & Media",
    headquarters: "Los Gatos, CA",
  },
  {
    _id: "comp_008",
    name: "Apple",
    image: "https://www.apple.com/favicon.ico",
    liveJobsCount: 14,
    liveInternshipsCount: 3,
    liveOpportunitiesCount: 17,
    industry: "Hardware & Consumer Tech",
    headquarters: "Cupertino, CA / Hyderabad",
  },
];

export default function AllCompaniesPage() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState(FALLBACK_ALL_COMPANIES);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "jobs" | "internships"

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}api/v1/joub/public/companies`);
        if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setCompanies(res.data.data);
        }
      } catch (err) {
        console.warn("Backend API endpoint will be mounted in Step 3.6, using frontend test data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter((comp) => {
    const matchesSearch =
      comp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comp.industry?.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (activeFilter === "jobs") {
      return (comp.liveJobsCount ?? comp.liveOpportunitiesCount) > 0;
    }
    if (activeFilter === "internships") {
      return (comp.liveInternshipsCount ?? 0) > 0;
    }
    return true;
  });

  const totalOpenings = companies.reduce(
    (sum, c) => sum + (c.liveOpportunitiesCount || 0),
    0
  );

  return (
    <div className="all-companies-page">
      <Helmet>
        <title>All Hiring Companies | engineerHUB Career Profiles</title>
        <meta
          name="description"
          content="Explore company profiles and browse active jobs & internships aggregated directly from top tech career pages on engineerHUB."
        />
      </Helmet>

      <div className="all-companies-container">
        {/* Navigation Breadcrumb / Back Link */}
        <div className="breadcrumb-nav">
          <Link to="/career" className="back-to-career-link">
            <FaArrowLeft /> Back to Careers
          </Link>
        </div>

        {/* Hero Section */}
        <header className="all-companies-hero">
          <div className="hero-pill">
            <FaBuilding /> Verified Company Directories
          </div>
          <h1>Top Hiring Companies on engineerHUB</h1>
          <p>
            Explore selected companies managed through our automated career aggregation system. Discover verified full-time roles, internships, and apply directly through each company's official career portal.
          </p>

          {/* Stats Bar */}
          <div className="companies-stats-strip">
            <div className="stat-box">
              <span className="stat-number">{companies.length}</span>
              <span className="stat-label">Hiring Companies</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-box">
              <span className="stat-number">{totalOpenings}+</span>
              <span className="stat-label">Live Openings</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-box">
              <span className="stat-number">100%</span>
              <span className="stat-label">Direct Application Links</span>
            </div>
          </div>
        </header>

        {/* Search & Filter Controls */}
        <div className="companies-controls-row">
          <div className="search-input-wrap">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search companies by name or industry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search companies"
            />
            {searchQuery && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <FaTimes />
              </button>
            )}
          </div>

          <div className="filter-chips-row">
            <button
              className={`filter-chip ${activeFilter === "all" ? "active" : ""}`}
              onClick={() => setActiveFilter("all")}
            >
              All Companies ({companies.length})
            </button>
            <button
              className={`filter-chip ${activeFilter === "jobs" ? "active" : ""}`}
              onClick={() => setActiveFilter("jobs")}
            >
              <FaBriefcase /> With Live Jobs
            </button>
            <button
              className={`filter-chip ${activeFilter === "internships" ? "active" : ""}`}
              onClick={() => setActiveFilter("internships")}
            >
              <FaGraduationCap /> With Internships
            </button>
          </div>
        </div>

        {/* Card Grid */}
        <main className="companies-grid-layout">
          {loading ? (
            <div className="companies-loading-state">
              <FaSpinner className="spinner-icon" />
              <span>Loading company profiles...</span>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="companies-empty-state">
              <FaBuilding className="empty-icon" />
              <h3>No Companies Found</h3>
              <p>No company profiles matched "{searchQuery}". Try searching another name or reset filters.</p>
              <button
                className="reset-search-btn"
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilter("all");
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            filteredCompanies.map((comp) => (
              <div
                key={comp._id}
                className="company-directory-card"
                onClick={() => navigate(`/companies/${comp._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    navigate(`/companies/${comp._id}`);
                  }
                }}
              >
                {/* Logo & Header */}
                <div className="card-top-header">
                  <div className="company-logo-frame">
                    <img
                      src={comp.image || "https://via.placeholder.com/64"}
                      alt={`${comp.name} logo`}
                      className="company-logo-image"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          "https://via.placeholder.com/64?text=" +
                          encodeURIComponent(comp.name.slice(0, 2));
                      }}
                    />
                  </div>
                  <div className="company-badge-total">
                    {(comp.liveOpportunitiesCount || 0) > 0 ? (
                      <span className="hiring-active-badge">
                        {comp.liveOpportunitiesCount} Openings
                      </span>
                    ) : (
                      <span className="hiring-inactive-badge">Checking Openings</span>
                    )}
                  </div>
                </div>

                {/* Company Name & Industry */}
                <div className="card-body-info">
                  <h3 className="company-title">{comp.name}</h3>
                  {comp.industry && (
                    <span className="company-industry-tag">{comp.industry}</span>
                  )}
                </div>

                {/* Opportunity Breakdown Pills */}
                <div className="opportunity-counts-row">
                  <div className="count-tile jobs">
                    <FaBriefcase className="count-icon" />
                    <div className="count-content">
                      <span className="count-num">
                        {comp.liveJobsCount ?? comp.liveOpportunitiesCount ?? 0}
                      </span>
                      <span className="count-txt">Live Jobs</span>
                    </div>
                  </div>

                  <div className="count-tile internships">
                    <FaGraduationCap className="count-icon" />
                    <div className="count-content">
                      <span className="count-num">
                        {comp.liveInternshipsCount ?? 0}
                      </span>
                      <span className="count-txt">Internships</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Link */}
                <div className="card-footer-cta">
                  <span>View Company & Jobs</span>
                  <FaChevronRight className="chevron-icon" />
                </div>
              </div>
            ))
          )}
        </main>
      </div>
    </div>
  );
}
