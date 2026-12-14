import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/User/UserDetails";
import {
  showJoubToast,
  startJoubLoadingToast,
  resolveJoubToast,
} from "./joubToast";
import {
  FaCheckCircle,
  FaExternalLinkAlt,
  FaBuilding,
  FaSearch,
  FaTimes,
  FaBan,
  FaEdit,
  FaEye,
  FaSpinner,
  FaMapMarkerAlt,
  FaBriefcase,
  FaMoneyBillWave,
  FaCalendarAlt,
} from "react-icons/fa";
import OpportunityEditModal, { isListingFresher } from "./OpportunityEditModal";

export default function LiveOpportunitiesSection({ onNavigateTab }) {
  const [liveListings, setLiveListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedCompany, setSelectedCompany] = useState("All");

  // Modals
  const [unpublishingItem, setUnpublishingItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  // Fetch live opportunities from backend
  const fetchLiveListings = async () => {
    setLoading(true);
    try {
      const token = getAccessToken();
      const res = await axios.get(`${API_URL}api/v1/joub/live`, {
        headers: {
          accessToken: token,
          authorization: `Bearer ${token}`,
        },
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setLiveListings(res.data.data);
      } else {
        setLiveListings([]);
      }
    } catch (err) {
      console.error("Failed to fetch live opportunities:", err);
      setLiveListings([]);
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to load live opportunities from server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveListings();
  }, []);

  const handleUnpublishConfirm = async () => {
    if (!unpublishingItem) return;
    const targetItem = unpublishingItem;
    const toastId = startJoubLoadingToast(
      `Unpublishing "${targetItem.opportunityName}"...`
    );

    try {
      const token = getAccessToken();
      await axios.post(
        `${API_URL}api/v1/joub/unpublish/${targetItem._id}`,
        {},
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );

      setLiveListings((prev) => prev.filter((item) => item._id !== targetItem._id));
      setUnpublishingItem(null);
      resolveJoubToast(
        toastId,
        "info",
        `"${targetItem.opportunityName}" unpublished and archived safely.`,
        5000
      );
    } catch (err) {
      const status = err.response?.status;
      setUnpublishingItem(null);
      resolveJoubToast(
        toastId,
        status && status < 500 ? "warning" : "error",
        err.response?.data?.message ||
          `Failed to unpublish "${targetItem.opportunityName}".`,
        5000
      );
    }
  };

  const companyOptions = Array.from(
    new Set(liveListings.map((item) => item.organisationName).filter(Boolean))
  );

  const filteredListings = liveListings.filter((item) => {
    const matchesSearch =
      item.opportunityName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.organisationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.jobId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (Array.isArray(item.skillsRequired) &&
        item.skillsRequired.some((sk) =>
          sk.toLowerCase().includes(searchQuery.toLowerCase())
        ));
    const matchesType =
      selectedType === "All" || item.opportunityType === selectedType;
    const matchesCompany =
      selectedCompany === "All" || item.organisationName === selectedCompany;
    return matchesSearch && matchesType && matchesCompany;
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return "Recently";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="joub-live-section">
      {/* Header */}
      <div className="joub-section-header-row">
        <div>
          <h2>Live Opportunities</h2>
          <p>Opportunities published and searchable on engineerHUB.</p>
        </div>
        <div className="joub-live-badge">
          <FaCheckCircle />
          <span>
            <strong>{liveListings.length}</strong> Live
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="joub-filter-toolbar">
        <div className="joub-search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search live jobs by title, company, skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-btn" onClick={() => setSearchQuery("")}>
              <FaTimes />
            </button>
          )}
        </div>

        <div className="joub-filter-actions">
          {/* Company Filter Dropdown */}
          <select
            className="joub-select-filter"
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
          >
            <option value="All">All Companies</option>
            {companyOptions.map((co) => (
              <option key={co} value={co}>
                {co}
              </option>
            ))}
          </select>

          {/* Type Switcher */}
          <div className="joub-type-switch">
            {["All", "Job", "Internship"].map((t) => (
              <button
                key={t}
                className={`type-switch-btn ${selectedType === t ? "active" : ""}`}
                onClick={() => setSelectedType(t)}
              >
                {t === "Job" ? "Jobs" : t === "Internship" ? "Internships" : "All"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Opportunities Table */}
      <div className="joub-table-container">
        {loading ? (
          <div className="joub-loading-container">
            <FaSpinner className="spinner-icon" />
            <span>Loading live opportunities...</span>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="joub-empty-container">
            <FaBriefcase className="empty-icon" />
            <h3>No Live Opportunities Found</h3>
            <p>
              {searchQuery || selectedType !== "All" || selectedCompany !== "All"
                ? "No published listings match the current filters."
                : "No opportunities have been approved and published yet."}
            </p>
            {onNavigateTab && (
              <button
                className="submit-action-btn btn-primary btn-sm"
                onClick={() => onNavigateTab("preview-opportunities")}
              >
                Go to Preview Queue
              </button>
            )}
          </div>
        ) : (
          <table className="joub-table compact-table">
            <thead>
              <tr>
                <th>Opportunity</th>
                <th>Company</th>
                <th>Location & Mode</th>
                <th>Compensation</th>
                <th>Published</th>
                <th>Candidate Link</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredListings.map((item) => (
                <tr key={item._id}>
                  {/* Opportunity Title & Type */}
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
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
                      </div>
                      <strong
                        className="joub-cell-truncate live-title-text"
                        title={item.opportunityName}
                      >
                        {item.opportunityName}
                      </strong>
                    </div>
                  </td>

                  {/* Company */}
                  <td>
                    <div className="company-logo-cell">
                      <img
                        src={item.organisationLogo}
                        alt={item.organisationName}
                        className="company-thumb-sm"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://via.placeholder.com/32?text=CO";
                        }}
                      />
                      <div>
                        <strong title={item.organisationName}>{item.organisationName}</strong>
                        <Link
                          to={`/companies/${item.companyId || item.organisationName.toLowerCase()}`}
                          target="_blank"
                          className="company-public-link"
                        >
                          View Profile <FaExternalLinkAlt className="ext-icon" />
                        </Link>
                      </div>
                    </div>
                  </td>

                  {/* Location & Mode */}
                  <td>
                    {(() => {
                      const locText =
                        item.opportunityLocation === "WFH"
                          ? "Work From Home"
                          : item.city
                          ? `${item.opportunityLocation} (${item.city})`
                          : item.opportunityLocation;
                      return (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem", fontSize: "0.82rem" }}>
                          <span className="joub-cell-truncate live-location-text" title={locText}>
                            {locText}
                          </span>
                          <span style={{ color: "#64748b", whiteSpace: "nowrap" }}>
                            {item.opportunityMode || "Full Time"}
                          </span>
                        </div>
                      );
                    })()}
                  </td>

                  {/* Compensation */}
                  <td>
                    <span
                      className="meta-salary joub-cell-truncate live-salary-text"
                      title={item.salaryDisclosure || "Not Disclosed"}
                    >
                      {item.salaryDisclosure || "Not Disclosed"}
                    </span>
                  </td>

                  {/* Date Published & Expiry */}
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                      <div className="live-date-cell">
                        <FaCalendarAlt style={{ flexShrink: 0 }} />
                        <span>{formatDate(item.publishedAt)}</span>
                      </div>
                      {item.applicationEndTime && (
                        <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                          Expires: {formatDate(item.applicationEndTime)}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Apply Link */}
                  <td>
                    <a
                      href={item.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="compact-link-chip"
                      title={item.applyLink}
                    >
                      Apply Link <FaExternalLinkAlt className="ext-icon" />
                    </a>
                  </td>

                  {/* Actions */}
                  <td style={{ textAlign: "right" }}>
                    <div className="table-row-actions" style={{ justifyContent: "flex-end" }}>
                      {/* View live opportunity on engineerHUB */}
                      <a
                        href={
                          item.opportunityType === "Internship"
                            ? `/career/internships/${item._id}`
                            : `/career/jobs/${item._id}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="compact-action-btn view"
                        title="View Public Page"
                      >
                        <FaEye /> View
                      </a>

                      {/* Edit Live Role */}
                      <button
                        type="button"
                        className="compact-action-btn edit"
                        title="Edit Opportunity"
                        onClick={() => setEditingItem(item)}
                      >
                        <FaEdit /> Edit
                      </button>

                      {/* Unpublish */}
                      <button
                        className="compact-action-btn archive"
                        title="Unpublish Role"
                        onClick={() => setUnpublishingItem(item)}
                      >
                        <FaBan />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Unpublish Confirmation Modal */}
      {unpublishingItem && (
        <div className="joub-modal-overlay">
          <div className="joub-modal joub-confirm-modal">
            <div className="joub-modal-header">
              <h3>Unpublish Opportunity?</h3>
              <button
                className="modal-close-btn"
                onClick={() => setUnpublishingItem(null)}
              >
                <FaTimes />
              </button>
            </div>
            <div className="joub-modal-body">
              <p style={{ margin: 0, color: "#475569", lineHeight: 1.5 }}>
                Are you sure you want to unpublish <strong>"{unpublishingItem.opportunityName}"</strong> for <strong>{unpublishingItem.organisationName}</strong>?
              </p>
              <div className="joub-info-banner" style={{ background: "#fef2f2", borderColor: "#fecaca", color: "#991b1b" }}>
                <span>
                  This listing will be immediately removed from engineerHUB public job boards, company profiles, and search results. Historical analytics remain safely preserved.
                </span>
              </div>
            </div>
            <div className="joub-modal-footer">
              <button
                type="button"
                className="submit-action-btn btn-secondary"
                onClick={() => setUnpublishingItem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="action-icon-btn delete"
                style={{ padding: "0.65rem 1.25rem", borderRadius: "8px", fontWeight: 700 }}
                onClick={handleUnpublishConfirm}
              >
                Confirm Unpublish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Live Opportunity Modal */}
      <OpportunityEditModal
        item={editingItem}
        endpointPrefix="live"
        modalTitle="Edit Live Opportunity"
        onClose={() => setEditingItem(null)}
        onSaved={(savedDoc) =>
          setLiveListings((prev) =>
            prev.map((it) => (it._id === savedDoc._id ? savedDoc : it))
          )
        }
      />
    </div>
  );
}
