import React, { useState, useEffect, useLayoutEffect } from "react";
import { Helmet } from "react-helmet";
import axios from "axios";
import { API_URL } from "../../services/APIUtils";
import {
  FaBuilding,
  FaBriefcase,
  FaSearch,
  FaTimes,
  FaSpinner,
} from "react-icons/fa";
import {
  CompanyDirectoryCard,
  getOpportunitiesCount,
} from "./CompanyDirectoryCard";
import "./AllCompaniesPage.css";

function useSequentialStatsCount(companiesTarget, opportunitiesTarget, directLinksTarget = 100) {
  const [counts, setCounts] = useState({
    companies: companiesTarget,
    opportunities: opportunitiesTarget,
    directLinks: directLinksTarget,
  });

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReducedMotion) {
      setCounts({
        companies: companiesTarget,
        opportunities: opportunitiesTarget,
        directLinks: directLinksTarget,
      });
      return undefined;
    }

    const phase1Ms = Math.min(900, Math.max(450, companiesTarget * 85));
    const phase2Ms = 1100;
    const phase3Ms = 800;
    const holdMs = 2600;
    const totalCycleMs = phase1Ms + phase2Ms + phase3Ms + holdMs;

    let rafId = 0;
    const cycleStart = performance.now();

    const tick = (now) => {
      const elapsed = (now - cycleStart) % totalCycleMs;

      if (elapsed < phase1Ms) {
        const progress = elapsed / phase1Ms;
        setCounts({
          companies: Math.round(companiesTarget * progress),
          opportunities: 0,
          directLinks: 0,
        });
      } else if (elapsed < phase1Ms + phase2Ms) {
        const progress = (elapsed - phase1Ms) / phase2Ms;
        setCounts({
          companies: companiesTarget,
          opportunities: Math.round(opportunitiesTarget * progress),
          directLinks: 0,
        });
      } else if (elapsed < phase1Ms + phase2Ms + phase3Ms) {
        const progress = (elapsed - phase1Ms - phase2Ms) / phase3Ms;
        setCounts({
          companies: companiesTarget,
          opportunities: opportunitiesTarget,
          directLinks: Math.round(directLinksTarget * progress),
        });
      } else {
        setCounts({
          companies: companiesTarget,
          opportunities: opportunitiesTarget,
          directLinks: directLinksTarget,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [companiesTarget, opportunitiesTarget, directLinksTarget]);

  return counts;
}

export default function AllCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "opportunities"

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}api/v1/joub/public/companies`);
        if (res.data?.success && Array.isArray(res.data.data)) {
          setCompanies(res.data.data);
        } else {
          setCompanies([]);
        }
      } catch (err) {
        console.error("Failed to fetch companies:", err);
        setCompanies([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter((comp) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      comp.name?.toLowerCase().includes(query) ||
      comp.industry?.toLowerCase().includes(query) ||
      comp.headquarters?.toLowerCase().includes(query);
    if (!matchesSearch) return false;

    if (activeFilter === "opportunities") {
      return getOpportunitiesCount(comp) > 0;
    }
    return true;
  });

  const totalOpportunities = companies.reduce(
    (sum, c) => sum + getOpportunitiesCount(c),
    0
  );

  const companiesWithOpportunitiesCount = companies.filter(
    (c) => getOpportunitiesCount(c) > 0
  ).length;

  const animatedStats = useSequentialStatsCount(
    companies.length,
    totalOpportunities,
    100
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
        {/* Hero Section */}
        <header className="all-companies-hero">
          <h1>Top Hiring Companies on engineerHUB</h1>
          <p>
            Explore selected companies managed through our automated career aggregation system. Discover verified full-time roles, internships, and apply directly through each company's official career portal.
          </p>

          {/* Stats Bar */}
          <div className="companies-stats-strip">
            <div className="stat-box">
              <span className="stat-number">{animatedStats.companies}+</span>
              <span className="stat-label">Hiring Companies</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-box">
              <span className="stat-number">{animatedStats.opportunities}+</span>
              <span className="stat-label">Live Opportunities</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-box">
              <span className="stat-number">{animatedStats.directLinks}%</span>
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
              className={`filter-chip ${activeFilter === "opportunities" ? "active" : ""}`}
              onClick={() => setActiveFilter("opportunities")}
            >
              <FaBriefcase /> With Opportunities ({companiesWithOpportunitiesCount})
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
              <p>
                {searchQuery
                  ? `No company profiles matched "${searchQuery}". Try searching another name or reset filters.`
                  : activeFilter === "opportunities"
                  ? "No companies currently have live opportunities listed."
                  : "No company profiles are available right now."}
              </p>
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
              <CompanyDirectoryCard key={comp._id} company={comp} />
            ))
          )}
        </main>
      </div>
    </div>
  );
}
