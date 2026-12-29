import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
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
import { CompanyDirectoryCard } from "./CompanyDirectoryCard";
import "./AllCompaniesPage.css";

const PAGE_SIZE = 40;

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
  const [stats, setStats] = useState({
    totalCompanies: 0,
    totalOpportunities: 0,
    companiesWithOpportunities: 0,
  });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalMatching, setTotalMatching] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "opportunities"

  const sentinelRef = useRef(null);
  const requestSeqRef = useRef(0);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchCompaniesPage = useCallback(
    async ({ pageToLoad, reset }) => {
      const reqId = ++requestSeqRef.current;
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      try {
        const params = {
          page: pageToLoad,
          limit: PAGE_SIZE,
        };
        if (debouncedSearch) {
          params.search = debouncedSearch;
        }
        if (activeFilter === "opportunities") {
          params.filter = "opportunities";
        }

        const res = await axios.get(`${API_URL}api/v1/joub/public/companies`, {
          params,
        });

        if (reqId !== requestSeqRef.current) return;

        if (res.data?.success && Array.isArray(res.data.data)) {
          const incoming = res.data.data;
          const pagination = res.data.pagination;
          const serverStats = res.data.stats;

          if (serverStats) {
            setStats(serverStats);
          }

          if (reset) {
            setCompanies(incoming);
          } else {
            setCompanies((prev) => {
              const seenIds = new Set(prev.map((c) => c._id));
              const nextUnique = incoming.filter((c) => !seenIds.has(c._id));
              return [...prev, ...nextUnique];
            });
          }

          if (pagination) {
            setPage(pagination.page);
            setHasMore(Boolean(pagination.hasMore));
            setTotalMatching(pagination.total ?? incoming.length);
          } else {
            setPage(pageToLoad);
            setHasMore(false);
            setTotalMatching(incoming.length);
          }
        } else if (reset) {
          setCompanies([]);
          setHasMore(false);
          setTotalMatching(0);
        }
      } catch (err) {
        if (reqId !== requestSeqRef.current) return;
        console.error("Failed to fetch companies:", err);
        if (reset) {
          setCompanies([]);
          setHasMore(false);
          setTotalMatching(0);
        }
      } finally {
        if (reqId === requestSeqRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [debouncedSearch, activeFilter]
  );

  // Initial load & reset whenever search or filter changes
  useEffect(() => {
    setPage(1);
    setHasMore(false);
    fetchCompaniesPage({ pageToLoad: 1, reset: true });
  }, [fetchCompaniesPage]);

  // Infinite scroll trigger (works identically for desktop & mobile viewports)
  useEffect(() => {
    if (loading || loadingMore || !hasMore) return undefined;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          fetchCompaniesPage({ pageToLoad: page + 1, reset: false });
        }
      },
      { root: null, rootMargin: "320px 0px", threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loading, loadingMore, hasMore, page, fetchCompaniesPage]);

  const animatedStats = useSequentialStatsCount(
    stats.totalCompanies,
    stats.totalOpportunities,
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
              All Companies ({stats.totalCompanies})
            </button>
            <button
              className={`filter-chip ${activeFilter === "opportunities" ? "active" : ""}`}
              onClick={() => setActiveFilter("opportunities")}
            >
              <FaBriefcase /> With Opportunities ({stats.companiesWithOpportunities})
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
          ) : companies.length === 0 ? (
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
            <>
              {companies.map((comp) => (
                <CompanyDirectoryCard key={comp._id} company={comp} />
              ))}
              {hasMore && (
                <div ref={sentinelRef} className="companies-lazy-sentinel">
                  {loadingMore ? (
                    <>
                      <FaSpinner className="spinner-icon" />
                      <span>
                        Loading more companies... ({companies.length} of{" "}
                        {totalMatching || stats.totalCompanies})
                      </span>
                    </>
                  ) : (
                    <span>
                      Scroll for more ({companies.length} of{" "}
                      {totalMatching || stats.totalCompanies})
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
