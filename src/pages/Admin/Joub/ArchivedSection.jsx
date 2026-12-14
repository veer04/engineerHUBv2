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
import { formatScrapedRelativeIst, formatIstTimestamp } from "./joubDateUtils";
import {
  FaEye,
  FaEdit,
  FaCheck,
  FaArchive,
  FaStar,
  FaRegStar,
  FaExternalLinkAlt,
  FaMapMarkerAlt,
  FaBriefcase,
  FaMoneyBillWave,
  FaSearch,
  FaTimes,
  FaRobot,
  FaCheckCircle,
  FaSpinner,
  FaGraduationCap,
  FaClock,
} from "react-icons/fa";

const PAGE_SIZE = 50;

const getSafeHostname = (url) => {
  try {
    return new URL(url || "https://example.com").hostname;
  } catch {
    return "direct-link";
  }
};

export default function ArchivedSection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // all | archived | favorites
  const [selectedType, setSelectedType] = useState("All"); // All | Job | Internship
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [archivedCount, setArchivedCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [inspectingItem, setInspectingItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchArchived = async (targetPage = page) => {
    setLoading(true);
    try {
      const token = getAccessToken();
      const params = {
        filter: filterMode,
        page: targetPage,
        limit: PAGE_SIZE,
      };
      if (selectedType !== "All") params.type = selectedType;
      if (debouncedSearch) params.search = debouncedSearch;

      const res = await axios.get(`${API_URL}api/v1/joub/archived`, {
        params,
        headers: {
          accessToken: token,
          authorization: `Bearer ${token}`,
        },
      });

      const payload = res.data?.data;
      if (res.data?.success && payload && Array.isArray(payload.items)) {
        setItems(payload.items);
        setTotalCount(payload.total ?? payload.items.length);
        setArchivedCount(payload.archivedCount ?? 0);
        setFavoritesCount(payload.favoritesCount ?? 0);
        setTotalPages(payload.totalPages ?? 1);
      } else {
        setItems([]);
        setTotalCount(0);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Failed to fetch archived opportunities:", err);
      setItems([]);
      setTotalCount(0);
      setTotalPages(1);
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to load archived opportunities."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArchived(page);
  }, [page, filterMode, selectedType, debouncedSearch]);

  const handlePublish = async (item) => {
    const toastId = startJoubLoadingToast(`Publishing "${item.opportunityName}" to live board...`);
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

      const remaining = items.filter((o) => o._id !== item._id);
      setItems(remaining);
      setTotalCount((prev) => Math.max(0, prev - 1));
      if (item.status === "archived") {
        setArchivedCount((prev) => Math.max(0, prev - 1));
      }
      if (item.isFavorite) {
        setFavoritesCount((prev) => Math.max(0, prev - 1));
      }
      if (inspectingItem?._id === item._id) setInspectingItem(null);

      if (remaining.length === 0) {
        if (page > 1) {
          setPage((p) => p - 1);
        } else {
          fetchArchived(1);
        }
      }

      resolveJoubToast(
        toastId,
        "success",
        `"${item.opportunityName}" published to Live opportunities!`,
        5000
      );
    } catch (err) {
      const status = err.response?.status;
      resolveJoubToast(
        toastId,
        status && status < 500 ? "warning" : "error",
        err.response?.data?.message || `Failed to publish "${item.opportunityName}".`,
        5500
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
      setFavoritesCount((prev) => Math.max(0, prev + (nextFav ? 1 : -1)));

      const stillBelongsHere =
        filterMode === "favorites"
          ? nextFav
          : filterMode === "archived"
          ? item.status === "archived"
          : item.status === "archived" || nextFav;

      if (!stillBelongsHere) {
        const remaining = items.filter((o) => o._id !== item._id);
        setItems(remaining);
        setTotalCount((prev) => Math.max(0, prev - 1));
        if (inspectingItem?._id === item._id) setInspectingItem(null);
        if (remaining.length === 0) {
          if (page > 1) setPage((p) => p - 1);
          else fetchArchived(1);
        }
      } else {
        setItems((prev) =>
          prev.map((o) => (o._id === item._id ? { ...o, isFavorite: nextFav } : o))
        );
        if (inspectingItem?._id === item._id) {
          setInspectingItem((prev) => (prev ? { ...prev, isFavorite: nextFav } : prev));
        }
      }

      showJoubToast(
        nextFav ? "success" : "info",
        nextFav
          ? `"${item.opportunityName}" marked as favorite.`
          : `"${item.opportunityName}" removed from favorites.`
      );
    } catch (err) {
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to update favorite status."
      );
    }
  };

  const handleSavedEdit = (updatedItem) => {
    setItems((prev) =>
      prev.map((o) => (o._id === updatedItem._id ? { ...o, ...updatedItem } : o))
    );
    if (inspectingItem?._id === updatedItem._id) {
      setInspectingItem((prev) => (prev ? { ...prev, ...updatedItem } : prev));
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
  const endItem = Math.min(totalCount, (page - 1) * PAGE_SIZE + items.length);

  return (
    <div className="joub-preview-section">
      {/* Header */}
      <div className="joub-section-header-row">
        <div>
          <h2>Archive & Favorites</h2>
          <p>
            Review archived or favorited opportunities and publish any of them directly to Live.
          </p>
        </div>
        <div className="joub-queue-badges-row">
          <div className="joub-archive-badge">
            <FaArchive /> <strong>{archivedCount}</strong> Archived
          </div>
          <div className="joub-favorite-badge">
            <FaStar /> <strong>{favoritesCount}</strong> Favorited
          </div>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="joub-filter-toolbar">
        <div className="joub-search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search archived or favorited listings..."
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

        <div className="joub-filter-controls-right">
          <div className="joub-type-switch" role="group" aria-label="Filter archive vs favorites">
            {[
              { id: "all", label: "All" },
              { id: "archived", label: "Archived" },
              { id: "favorites", label: "Favorites" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`type-switch-btn ${filterMode === tab.id ? "active" : ""}`}
                onClick={() => {
                  setFilterMode(tab.id);
                  setPage(1);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="joub-type-switch" role="group" aria-label="Filter opportunity type">
            {["All", "Job", "Internship"].map((type) => (
              <button
                key={type}
                type="button"
                className={`type-switch-btn ${selectedType === type ? "active" : ""}`}
                onClick={() => {
                  setSelectedType(type);
                  setPage(1);
                }}
              >
                {type === "All" ? "All Types" : `${type}s`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content List */}
      <div className="joub-preview-list">
        {loading ? (
          <div className="joub-loading-container">
            <FaSpinner className="spinner-icon" />
            <span>Loading archived & favorited listings...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="joub-empty-container">
            <FaArchive className="empty-icon" style={{ color: "#64748b" }} />
            <h3>No Archived or Favorited Listings</h3>
            <p>
              Listings you archive or star from Preview will appear here so you can publish them later.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item._id} className="joub-preview-compact-card">
              <div className="preview-card-header">
                <div className="preview-title-block">
                  <img
                    src={item.organisationLogo || "https://via.placeholder.com/32?text=CO"}
                    alt={item.organisationName}
                    className="company-thumb-sm"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://via.placeholder.com/32?text=CO";
                    }}
                  />
                  <div className="preview-title-info">
                    <div className="preview-pill-row">
                      <span
                        className={`opportunity-type-pill ${
                          item.opportunityType?.toLowerCase() || "job"
                        }`}
                      >
                        {item.opportunityType}
                      </span>
                      {item.status === "archived" && (
                        <span className="archived-status-tag">
                          <FaArchive /> Archived
                        </span>
                      )}
                      {item.isFavorite && (
                        <span className="favorite-status-tag">
                          <FaStar /> Favorited
                        </span>
                      )}
                      {item.jobId && (
                        <span className="job-id-pill" title={`Job ID: ${item.jobId}`}>
                          ID: {item.jobId}
                        </span>
                      )}
                      {isListingFresher(item) && (
                        <span
                          className="skill-tag"
                          style={{ color: "#059669", background: "#ecfdf5" }}
                        >
                          Fresher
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

                <div className="preview-actions-block">
                  <button
                    className={`compact-action-btn fav ${item.isFavorite ? "active" : ""}`}
                    onClick={() => handleToggleFavorite(item)}
                    title={item.isFavorite ? "Remove from Favorites" : "Save to Favorites"}
                  >
                    {item.isFavorite ? <FaStar /> : <FaRegStar />}
                  </button>
                  <button
                    className="compact-action-btn view"
                    onClick={() => setInspectingItem(item)}
                    title="View details"
                  >
                    <FaEye /> View
                  </button>
                  <button
                    className="compact-action-btn edit"
                    onClick={() => setEditingItem(item)}
                    title="Edit details"
                  >
                    <FaEdit /> Edit
                  </button>
                  <button
                    className="compact-action-btn publish"
                    onClick={() => handlePublish(item)}
                    title="Publish directly to Live"
                  >
                    <FaCheck /> Publish
                  </button>
                </div>
              </div>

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
                    <strong style={{ color: "#059669" }}>
                      {item.salaryDisclosure || "Not Disclosed"}
                    </strong>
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
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </button>
              {getPageNumbers().map((p, idx) =>
                p === "..." ? (
                  <span key={`ellipsis-${idx}`} className="joub-page-ellipsis">
                    ...
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    className={`joub-page-btn ${p === page ? "active" : ""}`}
                    onClick={() => handlePageChange(p)}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                type="button"
                className="joub-page-btn"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Inspect Details Modal */}
      {inspectingItem && (
        <div className="joub-modal-overlay" onClick={() => setInspectingItem(null)}>
          <div className="joub-modal inspect-modal" onClick={(e) => e.stopPropagation()}>
            <div className="joub-modal-header">
              <div className="inspect-header-info">
                {inspectingItem.organisationLogo && (
                  <img
                    src={inspectingItem.organisationLogo}
                    alt={inspectingItem.organisationName}
                    className="inspect-logo"
                  />
                )}
                <div>
                  <div className="badge-row">
                    <span
                      className={`opportunity-type-pill ${inspectingItem.opportunityType?.toLowerCase()}`}
                    >
                      {inspectingItem.opportunityType}
                    </span>
                    {inspectingItem.status === "archived" && (
                      <span className="archived-status-tag">
                        <FaArchive /> Archived
                      </span>
                    )}
                    {inspectingItem.isFavorite && (
                      <span className="favorite-status-tag">
                        <FaStar /> Favorited
                      </span>
                    )}
                    {inspectingItem.jobId && (
                      <span className="job-id-pill" title={`Job ID: ${inspectingItem.jobId}`}>
                        ID: {inspectingItem.jobId}
                      </span>
                    )}
                    <span className="source-domain-pill">
                      Source: {getSafeHostname(inspectingItem.applyLink)}
                    </span>
                  </div>
                  <h3>{inspectingItem.opportunityName}</h3>
                  <div className="inspect-company">{inspectingItem.organisationName}</div>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setInspectingItem(null)}>
                <FaTimes />
              </button>
            </div>

            <div className="joub-modal-body">
              {inspectingItem.aiRefined && (
                <div className="inspect-ai-box">
                  <FaRobot className="ai-box-icon" />
                  <div>
                    <strong>Vertex AI Processing Summary:</strong>
                    <p>
                      {inspectingItem.aiNotes || "Fields normalized and formatted for engineerHUB."}
                    </p>
                  </div>
                </div>
              )}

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
                  <div className="inspect-description-text">{inspectingItem.description}</div>
                )}
              </div>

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
                onClick={() => setEditingItem(inspectingItem)}
              >
                <FaEdit /> Edit Listing
              </button>
              <button
                className="submit-action-btn btn-primary"
                onClick={() => handlePublish(inspectingItem)}
              >
                <FaCheckCircle /> Publish to Live
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Listing Modal */}
      <OpportunityEditModal
        item={editingItem}
        endpointPrefix="preview"
        onClose={() => setEditingItem(null)}
        onSaved={handleSavedEdit}
      />
    </div>
  );
}
