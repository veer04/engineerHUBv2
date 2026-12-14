import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/User/UserDetails";
import {
  showJoubToast,
  startJoubLoadingToast,
  resolveJoubToast,
} from "./joubToast";
import OpportunityEditModal, { isListingFresher } from "./OpportunityEditModal";
import {
  formatScrapedRelativeIst,
  getTodayIstIso,
  buildIstDateRangeParams,
  formatCustomChipLabelIst,
  formatIstTimestamp,
} from "./joubDateUtils";
import {
  FaEye,
  FaEdit,
  FaCheck,
  FaArchive,
  FaExternalLinkAlt,
  FaMapMarkerAlt,
  FaBriefcase,
  FaMoneyBillWave,
  FaCalendarAlt,
  FaSearch,
  FaFilter,
  FaTimes,
  FaRobot,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSpinner,
  FaBuilding,
  FaGraduationCap,
  FaClock,
  FaStar,
  FaRegStar,
} from "react-icons/fa";

const PAGE_SIZE = 50;

export default function PreviewOpportunitiesSection({ onNavigateTab }) {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All"); // All | Job | Internship
  const [dateFilter, setDateFilter] = useState("all"); // all | today | yesterday | custom
  const [customDate, setCustomDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [publishedCount, setPublishedCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // View More Modal State
  const [inspectingItem, setInspectingItem] = useState(null);

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);

  // Debounce search input and reset to page 1 on filter change
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch paginated preview opportunities from backend
  const fetchPreviewQueue = async (targetPage = page) => {
    setLoading(true);
    try {
      const token = getAccessToken();
      const params = {
        page: targetPage,
        limit: PAGE_SIZE,
      };
      if (selectedType !== "All") {
        params.type = selectedType;
      }
      if (debouncedSearch) {
        params.search = debouncedSearch;
      }
      const dateRange = buildIstDateRangeParams(dateFilter, customDate);
      if (dateRange.dateFrom) params.dateFrom = dateRange.dateFrom;
      if (dateRange.dateTo) params.dateTo = dateRange.dateTo;

      const res = await axios.get(`${API_URL}api/v1/joub/preview`, {
        params,
        headers: {
          accessToken: token,
          authorization: `Bearer ${token}`,
        },
      });

      const payload = res.data?.data;
      if (res.data?.success && payload && Array.isArray(payload.items)) {
        setOpportunities(payload.items);
        setTotalCount(payload.total ?? payload.items.length);
        setPublishedCount(payload.publishedCount ?? 0);
        setTotalPages(payload.totalPages ?? 1);
      } else if (res.data?.success && Array.isArray(payload)) {
        setOpportunities(payload);
        setTotalCount(payload.length);
        setPublishedCount(0);
        setTotalPages(1);
      } else {
        setOpportunities([]);
        setTotalCount(0);
        setPublishedCount(0);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Failed to fetch preview queue:", err);
      setOpportunities([]);
      setTotalCount(0);
      setPublishedCount(0);
      setTotalPages(1);
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to load preview queue from server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreviewQueue(page);
  }, [page, selectedType, debouncedSearch, dateFilter, customDate]);

  const handleOpenInspect = (item) => {
    setInspectingItem(item);
  };

  const handleCloseInspect = () => {
    setInspectingItem(null);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    // Close inspect if open
    setInspectingItem(null);
  };

  const handlePublish = async (item) => {
    const toastId = startJoubLoadingToast(
      `Publishing "${item.opportunityName}" to engineerHUB live job board...`
    );

    try {
      const token = getAccessToken();
      await axios.post(
        `${API_URL}api/v1/joub/publish/${item._id}`,
        {},
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );

      // Remove from preview queue upon approval and keep page count synced
      const remainingOnPage = opportunities.filter((o) => o._id !== item._id);
      setOpportunities(remainingOnPage);
      setTotalCount((prev) => Math.max(0, prev - 1));
      setPublishedCount((prev) => prev + 1);
      if (inspectingItem?._id === item._id) setInspectingItem(null);

      if (remainingOnPage.length === 0) {
        if (page > 1) {
          setPage((p) => p - 1);
        } else {
          fetchPreviewQueue(1);
        }
      }

      resolveJoubToast(
        toastId,
        "success",
        `"${item.opportunityName}" has been APPROVED & PUBLISHED!`,
        5000
      );
    } catch (err) {
      const status = err.response?.status;
      resolveJoubToast(
        toastId,
        status && status < 500 ? "warning" : "error",
        err.response?.data?.message ||
          `Failed to publish "${item.opportunityName}". Please try again.`,
        5500
      );
    }
  };

  const handleArchive = async (item) => {
    if (!window.confirm(`Archive "${item.opportunityName}"? It will be removed from the review queue.`)) {
      return;
    }

    const toastId = startJoubLoadingToast(`Archiving "${item.opportunityName}"...`);

    try {
      const token = getAccessToken();
      await axios.post(
        `${API_URL}api/v1/joub/archive/${item._id}`,
        {},
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );

      const remainingOnPage = opportunities.filter((o) => o._id !== item._id);
      setOpportunities(remainingOnPage);
      setTotalCount((prev) => Math.max(0, prev - 1));
      setPublishedCount((prev) => prev + 1);
      if (inspectingItem?._id === item._id) setInspectingItem(null);

      if (remainingOnPage.length === 0) {
        if (page > 1) {
          setPage((p) => p - 1);
        } else {
          fetchPreviewQueue(1);
        }
      }

      resolveJoubToast(toastId, "info", `"${item.opportunityName}" archived.`, 4000);
    } catch (err) {
      const status = err.response?.status;
      resolveJoubToast(
        toastId,
        status && status < 500 ? "warning" : "error",
        err.response?.data?.message || `Failed to archive "${item.opportunityName}".`,
        5000
      );
    }
  };

  const handleToggleFavorite = async (item) => {
    try {
      const token = getAccessToken();
      const res = await axios.post(
        `${API_URL}api/v1/joub/favorite/${item._id}`,
        {},
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );

      const nextFav = res.data?.data?.isFavorite ?? !item.isFavorite;
      setOpportunities((prev) =>
        prev.map((o) => (o._id === item._id ? { ...o, isFavorite: nextFav } : o))
      );
      if (inspectingItem?._id === item._id) {
        setInspectingItem((prev) => (prev ? { ...prev, isFavorite: nextFav } : prev));
      }

      showJoubToast(
        nextFav ? "success" : "info",
        nextFav
          ? `"${item.opportunityName}" saved to Archive / Favorites.`
          : `"${item.opportunityName}" removed from Favorites.`
      );
    } catch (err) {
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to update favorite status."
      );
    }
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    if (start > 2) pages.push("...");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  const startItem = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(totalCount, (page - 1) * PAGE_SIZE + opportunities.length);

  return (
    <div className="joub-preview-section">
      {/* Header */}
      <div className="joub-section-header-row">
        <div>
          <h2>Preview Queue</h2>
          <p>Review AI-refined scraped listings and approve for publishing.</p>
        </div>
        <div className="joub-queue-badges-row">
          <div className="joub-queue-badge">
            <strong>{totalCount}</strong> Pending
          </div>
          <div
            className="joub-live-filter-badge"
            title="Number of opportunities made live matching this filter"
          >
            <FaCheckCircle />
            <span>
              <strong>{publishedCount}</strong>{" "}
              {dateFilter === "today"
                ? "Live (Today)"
                : dateFilter === "yesterday"
                ? "Live (Yesterday)"
                : dateFilter === "custom" && customDate
                ? `Live (${formatCustomChipLabelIst(customDate)})`
                : "Made Live"}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="joub-filter-toolbar">
        <div className="joub-search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by job title, company, skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="clear-btn"
              onClick={() => {
                setSearchQuery("");
                setPage(1);
              }}
            >
              <FaTimes />
            </button>
          )}
        </div>

        {/* Date Filter & Opportunity Type Pills (Right Side of Search Box) */}
        <div className="joub-filter-controls-right">
          <div className="joub-date-switch" role="group" aria-label="Filter by scraped date">
            {[
              { id: "all", label: "All Dates" },
              { id: "today", label: "Today" },
              { id: "yesterday", label: "Yesterday" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`type-switch-btn ${dateFilter === opt.id ? "active" : ""}`}
                onClick={() => {
                  setDateFilter(opt.id);
                  if (opt.id !== "custom") setCustomDate("");
                  setPage(1);
                }}
              >
                {opt.label}
              </button>
            ))}

            <div className={`date-picker-chip-wrap ${dateFilter === "custom" ? "active" : ""}`}>
              <label
                className={`type-switch-btn date-picker-chip ${dateFilter === "custom" ? "active" : ""}`}
                title="Filter by specific scraped date"
              >
                <FaCalendarAlt className="date-chip-icon" />
                <span>{dateFilter === "custom" ? formatCustomChipLabelIst(customDate) : "Select Date"}</span>
                <input
                  type="date"
                  className="date-picker-native-overlay"
                  max={getTodayIstIso()}
                  value={customDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      setCustomDate(val);
                      setDateFilter("custom");
                    } else {
                      setCustomDate("");
                      setDateFilter("all");
                    }
                    setPage(1);
                  }}
                />
              </label>
              {dateFilter === "custom" && customDate && (
                <button
                  type="button"
                  className="date-chip-clear-btn"
                  title="Clear selected date"
                  onClick={() => {
                    setCustomDate("");
                    setDateFilter("all");
                    setPage(1);
                  }}
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          <div className="joub-type-switch">
            {["All", "Job", "Internship"].map((t) => (
              <button
                key={t}
                type="button"
                className={`type-switch-btn ${selectedType === t ? "active" : ""}`}
                onClick={() => {
                  setSelectedType(t);
                  setPage(1);
                }}
              >
                {t === "Job" ? "Jobs" : t === "Internship" ? "Internships" : "All"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Opportunities List - High-Density Compact Cards */}
      <div className="joub-preview-list">
        {loading ? (
          <div className="joub-loading-container">
            <FaSpinner className="spinner-icon" />
            <span>Loading preview listings...</span>
          </div>
        ) : opportunities.length === 0 ? (
          <div className="joub-empty-container">
            <FaCheckCircle className="empty-icon text-emerald" />
            <h3>All Caught Up!</h3>
            <p>
              {searchQuery || selectedType !== "All" || dateFilter !== "all"
                ? "No scraped opportunities match your current filters."
                : "No pending opportunities awaiting review. Run scraping in Employer Profiles to discover new listings."}
            </p>
            {onNavigateTab && (
              <button
                className="submit-action-btn btn-secondary btn-sm"
                onClick={() => onNavigateTab("employer-profiles")}
              >
                Go to Employer Profiles
              </button>
            )}
          </div>
        ) : (
          opportunities.map((item) => (
            <div key={item._id} className="joub-preview-compact-card">
              <div className="preview-card-header">
                <div className="preview-title-block">
                  <img
                    src={item.organisationLogo || "https://via.placeholder.com/32"}
                    alt={item.organisationName}
                    className="company-thumb-sm"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://via.placeholder.com/32?text=CO";
                    }}
                  />
                  <div className="preview-title-info">
                    <div className="preview-pill-row">
                      <span className={`opportunity-type-pill ${item.opportunityType?.toLowerCase()}`}>
                        {item.opportunityType}
                      </span>
                      {isListingFresher(item) && (
                        <span className="skill-tag" style={{ color: "#059669", background: "#ecfdf5" }}>
                          Fresher
                        </span>
                      )}
                      {item.jobId && (
                        <span className="job-id-pill" title={`Job ID: ${item.jobId}`}>
                          ID: {item.jobId}
                        </span>
                      )}
                      {item.aiRefined && (
                        <span className="ai-verified-pill" title={item.aiNotes || "Vertex AI refined"}>
                          <FaRobot /> AI Refined
                        </span>
                      )}
                      {(item.scrapedAt || item.createdAt) && (
                        <span
                          className="scraped-date-pill"
                          title={`Scraped on ${formatIstTimestamp(item.scrapedAt || item.createdAt)}`}
                        >
                          <FaClock /> {formatScrapedRelativeIst(item.scrapedAt || item.createdAt)}
                        </span>
                      )}
                    </div>
                    <h3 className="preview-heading">{item.opportunityName}</h3>
                    <span className="preview-company-name">{item.organisationName}</span>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="preview-actions-block">
                  <button
                    className={`compact-action-btn fav ${item.isFavorite ? "active" : ""}`}
                    onClick={() => handleToggleFavorite(item)}
                    title={item.isFavorite ? "Remove from Favorites" : "Save to Favorites (Archive)"}
                  >
                    {item.isFavorite ? <FaStar /> : <FaRegStar />}
                  </button>
                  <button
                    className="compact-action-btn view"
                    onClick={() => handleOpenInspect(item)}
                    title="View details"
                  >
                    <FaEye /> View
                  </button>
                  <button
                    className="compact-action-btn edit"
                    onClick={() => handleOpenEdit(item)}
                    title="Edit details"
                  >
                    <FaEdit /> Edit
                  </button>
                  <button
                    className="compact-action-btn archive"
                    onClick={() => handleArchive(item)}
                    title="Archive listing"
                  >
                    <FaArchive />
                  </button>
                  <button
                    className="compact-action-btn publish"
                    onClick={() => handlePublish(item)}
                    title="Approve & Publish to live"
                  >
                    <FaCheck /> Publish
                  </button>
                </div>
              </div>

              {/* Bottom Metadata & Skills Row */}
              <div className="preview-card-meta-row">
                <div className="meta-chips-group">
                  <span className="meta-chip">
                    <FaMapMarkerAlt className="chip-icon" />
                    {item.opportunityLocation === "WFH"
                      ? "Work From Home"
                      : item.city
                      ? `${item.opportunityLocation} (${item.city})`
                      : item.opportunityLocation}
                  </span>
                  <span className="meta-chip">
                    <FaBriefcase className="chip-icon" />
                    {item.opportunityMode || "Full Time"}
                  </span>
                  <span className="meta-chip">
                    <FaGraduationCap className="chip-icon" />
                    {isListingFresher(item)
                      ? "Freshers"
                      : `${item.minExperience}-${item.maxExperience} yrs`}
                  </span>
                  <span className="meta-chip">
                    <FaMoneyBillWave className="chip-icon" />
                    <strong style={{ color: "#059669" }}>{item.salaryDisclosure || "Not Disclosed"}</strong>
                  </span>
                </div>

                {Array.isArray(item.skillsRequired) && item.skillsRequired.length > 0 && (
                  <div className="preview-skills-strip">
                    {item.skillsRequired.slice(0, 3).map((skill, idx) => (
                      <span key={idx} className="skill-tag">
                        #{skill}
                      </span>
                    ))}
                    {item.skillsRequired.length > 3 && (
                      <span className="skill-tag-more">+{item.skillsRequired.length - 3}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination Bar */}
      {!loading && totalCount > 0 && (
        <div className="joub-pagination-bar">
          <span className="joub-page-info">
            Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{" "}
            <strong>{totalCount}</strong> opportunities (Page {page} of {totalPages})
          </span>

          {totalPages > 1 && (
            <div className="joub-page-controls">
              <button
                type="button"
                className="joub-page-btn"
                disabled={page === 1}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </button>

              {getPageNumbers().map((pNum, idx) =>
                pNum === "..." ? (
                  <span key={`ellipsis-${idx}`} className="joub-page-ellipsis">
                    ...
                  </span>
                ) : (
                  <button
                    key={pNum}
                    type="button"
                    className={`joub-page-btn ${page === pNum ? "active" : ""}`}
                    onClick={() => handlePageChange(pNum)}
                  >
                    {pNum}
                  </button>
                )
              )}

              <button
                type="button"
                className="joub-page-btn"
                disabled={page === totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* "View More" Full Details Inspection Modal */}
      {inspectingItem && (
        <div className="joub-modal-overlay">
          <div className="joub-modal inspect-modal">
            <div className="joub-modal-header">
              <div className="inspect-header-info">
                <img
                  src={inspectingItem.organisationLogo}
                  alt={inspectingItem.organisationName}
                  className="inspect-logo"
                />
                <div>
                  <div className="badge-row">
                    <span className={`opportunity-type-pill ${inspectingItem.opportunityType?.toLowerCase()}`}>
                      {inspectingItem.opportunityType}
                    </span>
                    {inspectingItem.jobId && (
                      <span className="job-id-pill" title={`Job ID: ${inspectingItem.jobId}`}>
                        ID: {inspectingItem.jobId}
                      </span>
                    )}
                    <span className="source-domain-pill">
                      Source: {new URL(inspectingItem.applyLink || "https://example.com").hostname}
                    </span>
                  </div>
                  <h3>{inspectingItem.opportunityName}</h3>
                  <div className="inspect-company">{inspectingItem.organisationName}</div>
                </div>
              </div>
              <button className="modal-close-btn" onClick={handleCloseInspect}>
                <FaTimes />
              </button>
            </div>

            <div className="joub-modal-body">
              {/* AI Processing Note */}
              {inspectingItem.aiRefined && (
                <div className="inspect-ai-box">
                  <FaRobot className="ai-box-icon" />
                  <div>
                    <strong>Vertex AI Processing Summary:</strong>
                    <p>{inspectingItem.aiNotes || "Fields normalized and formatted for engineerHUB."}</p>
                  </div>
                </div>
              )}

              {/* Key Specifications Grid */}
              <div className="inspect-specs-grid">
                <div className="spec-card">
                  <span className="spec-label">Location</span>
                  <span className="spec-val">
                    {inspectingItem.opportunityLocation}{" "}
                    {inspectingItem.city && `— ${inspectingItem.city}, ${inspectingItem.country}`}
                  </span>
                </div>
                <div className="spec-card">
                  <span className="spec-label">Work Type</span>
                  <span className="spec-val">{inspectingItem.opportunityMode}</span>
                </div>
                <div className="spec-card">
                  <span className="spec-label">Experience</span>
                  <span className="spec-val">
                    {isListingFresher(inspectingItem)
                      ? "Freshers Eligible"
                      : `${inspectingItem.minExperience} - ${inspectingItem.maxExperience} Years`}
                  </span>
                </div>
                <div className="spec-card">
                  <span className="spec-label">Compensation</span>
                  <span className="spec-val text-green">
                    {inspectingItem.salaryDisclosure || "Not Disclosed"}
                  </span>
                </div>
              </div>

              {/* Skills */}
              <div className="inspect-section-block">
                <h4>Skills Required</h4>
                <div className="skills-cloud">
                  {Array.isArray(inspectingItem.skillsRequired) &&
                    inspectingItem.skillsRequired.map((s, i) => (
                      <span key={i} className="skill-pill">
                        {s}
                      </span>
                    ))}
                </div>
              </div>

              {/* Complete Job Description */}
              <div className="inspect-section-block">
                <h4>Complete Job Description</h4>
                {/<\/?(?:p|br|ul|ol|li|h[1-6]|strong|b|em)\b/i.test(
                  inspectingItem.description || ""
                ) ? (
                  <div
                    className="inspect-description-text is-html"
                    dangerouslySetInnerHTML={{
                      __html: inspectingItem.description,
                    }}
                  />
                ) : (
                  <div className="inspect-description-text">
                    {inspectingItem.description}
                  </div>
                )}
              </div>

              {/* Application Redirect Link */}
              <div className="inspect-section-block">
                <h4>Original Application URL (Candidate Direct Apply Link)</h4>
                <a
                  href={inspectingItem.applyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inspect-apply-link"
                >
                  {inspectingItem.applyLink} <FaExternalLinkAlt />
                </a>
              </div>
            </div>

            <div className="joub-modal-footer">
              <button
                className="submit-action-btn btn-secondary"
                onClick={() => handleToggleFavorite(inspectingItem)}
              >
                {inspectingItem.isFavorite ? <FaStar color="#d97706" /> : <FaRegStar />}{" "}
                {inspectingItem.isFavorite ? "Favorited" : "Favorite"}
              </button>
              <button
                className="submit-action-btn btn-secondary"
                onClick={() => handleOpenEdit(inspectingItem)}
              >
                <FaEdit /> Edit Listing
              </button>
              <button
                className="joub-btn-archive"
                style={{ padding: "0.75rem 1.25rem", borderRadius: "8px" }}
                onClick={() => handleArchive(inspectingItem)}
              >
                <FaArchive /> Archive
              </button>
              <button
                className="submit-action-btn btn-primary"
                onClick={() => handlePublish(inspectingItem)}
              >
                <FaCheck /> Approve & Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Opportunity Modal */}
      <OpportunityEditModal
        item={editingItem}
        endpointPrefix="preview"
        modalTitle="Edit Opportunity Data"
        onClose={() => setEditingItem(null)}
        onSaved={(updated) => {
          setOpportunities((prev) =>
            prev.map((item) => (item._id === updated._id ? updated : item))
          );
          if (inspectingItem?._id === updated._id) {
            setInspectingItem(updated);
          }
        }}
      />
    </div>
  );
}
