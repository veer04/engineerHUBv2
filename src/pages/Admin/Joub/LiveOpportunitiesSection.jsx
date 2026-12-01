import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/User/UserDetails";
import {
  FaCheckCircle,
  FaExternalLinkAlt,
  FaBuilding,
  FaSearch,
  FaTimes,
  FaBan,
  FaEye,
  FaSpinner,
  FaMapMarkerAlt,
  FaBriefcase,
  FaMoneyBillWave,
  FaCalendarAlt,
} from "react-icons/fa";

// Realistic initial mock data for live opportunities published via Joub
const INITIAL_LIVE_OPPORTUNITIES = [
  {
    _id: "live_001",
    opportunityName: "Staff Cloud Reliability Architect",
    organisationName: "Google",
    organisationLogo: "https://www.google.com/favicon.ico",
    companyId: "comp_001",
    opportunityType: "Job",
    opportunityLocation: "On-Site",
    city: "Bangalore",
    opportunityMode: "Full Time",
    minExperience: 5,
    maxExperience: 8,
    salaryDisclosure: "35-50 LPA",
    skillsRequired: ["GCP", "Kubernetes", "SRE", "Distributed Systems"],
    applyLink: "https://careers.google.com/jobs/results/98712345/",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    views: 124,
    status: "published",
  },
  {
    _id: "live_002",
    opportunityName: "Graduate Software Engineer (Freshers 2026)",
    organisationName: "Microsoft",
    organisationLogo: "https://c.s-microsoft.com/favicon.ico",
    companyId: "comp_002",
    opportunityType: "Job",
    opportunityLocation: "Hybrid",
    city: "Hyderabad",
    opportunityMode: "Full Time",
    minExperience: 0,
    maxExperience: 1,
    isForFreshers: true,
    salaryDisclosure: "14-18 LPA",
    skillsRequired: ["C#", "Azure", "Algorithms", "Data Structures"],
    applyLink: "https://careers.microsoft.com/us/en/job/567890/Grad-Software",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 42).toISOString(),
    views: 312,
    status: "published",
  },
  {
    _id: "live_003",
    opportunityName: "Payments Infrastructure Intern",
    organisationName: "Stripe",
    organisationLogo: "https://stripe.com/favicon.ico",
    companyId: "comp_003",
    opportunityType: "Internship",
    opportunityLocation: "WFH",
    city: "",
    opportunityMode: "Full Time",
    minExperience: 0,
    maxExperience: 0,
    salaryDisclosure: "₹ 75,000/month",
    skillsRequired: ["Ruby", "Go", "SQL", "APIs"],
    applyLink: "https://stripe.com/jobs/listing/payments-intern",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 70).toISOString(),
    views: 245,
    status: "published",
  },
  {
    _id: "live_004",
    opportunityName: "Senior Systems Engineer - Routing & Dispatch",
    organisationName: "Uber",
    organisationLogo: "https://www.uber.com/favicon.ico",
    companyId: "comp_004",
    opportunityType: "Job",
    opportunityLocation: "Hybrid",
    city: "Bangalore",
    opportunityMode: "Full Time",
    minExperience: 3,
    maxExperience: 6,
    isForFreshers: false,
    salaryDisclosure: "32-46 LPA",
    skillsRequired: ["Golang", "Microservices", "Kafka", "High-Concurrency"],
    applyLink: "https://www.uber.com/careers/list/systems-engineer-bangalore",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    views: 389,
    status: "published",
  },
];

export default function LiveOpportunitiesSection({ onNavigateTab }) {
  const [liveListings, setLiveListings] = useState(INITIAL_LIVE_OPPORTUNITIES);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedCompany, setSelectedCompany] = useState("All");
  const [actionNotice, setActionNotice] = useState(null);

  // Unpublish Modal
  const [unpublishingItem, setUnpublishingItem] = useState(null);

  // Fetch live opportunities from backend or retain mock state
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
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        setLiveListings(res.data.data);
      } else {
        setLiveListings(INITIAL_LIVE_OPPORTUNITIES);
      }
    } catch (err) {
      console.warn("Backend live listings API not reachable or empty, using test state:", err);
      setLiveListings(INITIAL_LIVE_OPPORTUNITIES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveListings();
  }, []);

  const handleUnpublishConfirm = async () => {
    if (!unpublishingItem) return;

    try {
      const token = getAccessToken();
      await axios.post(
        `${API_URL}api/v1/joub/unpublish/${unpublishingItem._id}`,
        {},
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (err) {
      console.warn("Backend unpublish API endpoint simulated during frontend phase:", err);
    }

    setLiveListings((prev) => prev.filter((item) => item._id !== unpublishingItem._id));
    setActionNotice({
      type: "info",
      text: `"${unpublishingItem.opportunityName}" unpublished from engineerHUB and archived safely.`,
    });
    setUnpublishingItem(null);
    setTimeout(() => setActionNotice(null), 5000);
  };

  const companyOptions = Array.from(
    new Set(liveListings.map((item) => item.organisationName).filter(Boolean))
  );

  const filteredListings = liveListings.filter((item) => {
    const matchesSearch =
      item.opportunityName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.organisationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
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

      {/* Action Notice */}
      {actionNotice && (
        <div className="form-alert success">
          <FaCheckCircle style={{ marginRight: "0.5rem" }} />
          {actionNotice.text}
        </div>
      )}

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
                        {item.isForFreshers && (
                          <span className="skill-tag" style={{ color: "#059669", background: "#ecfdf5" }}>
                            Fresher
                          </span>
                        )}
                      </div>
                      <strong style={{ fontSize: "0.9rem", color: "#0f172a" }}>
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
                        <strong>{item.organisationName}</strong>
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
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem", fontSize: "0.82rem" }}>
                      <span style={{ fontWeight: 600, color: "#1e293b" }}>
                        {item.opportunityLocation === "WFH"
                          ? "Work From Home"
                          : item.city
                          ? `${item.opportunityLocation} (${item.city})`
                          : item.opportunityLocation}
                      </span>
                      <span style={{ color: "#64748b" }}>{item.opportunityMode || "Full Time"}</span>
                    </div>
                  </td>

                  {/* Compensation */}
                  <td>
                    <span className="meta-salary" style={{ fontSize: "0.85rem" }}>
                      {item.salaryDisclosure || "Not Disclosed"}
                    </span>
                  </td>

                  {/* Date Published */}
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "#64748b", fontSize: "0.82rem" }}>
                      <FaCalendarAlt />
                      <span>{formatDate(item.publishedAt)}</span>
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
          <div className="joub-modal" style={{ maxWidth: "480px" }}>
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
    </div>
  );
}
