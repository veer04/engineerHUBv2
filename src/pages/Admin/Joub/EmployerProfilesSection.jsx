import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/User/UserDetails";
import {
  FaBuilding,
  FaExternalLinkAlt,
  FaEdit,
  FaSync,
  FaSearch,
  FaPlus,
  FaTimes,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSpinner,
  FaLinkedin,
  FaGlobe,
  FaImage,
} from "react-icons/fa";

// Initial realistic mock data for Phase 2 frontend testing before Step 3.2 backend integration
const INITIAL_MOCK_PROFILES = [
  {
    _id: "comp_001",
    name: "Google",
    email: "careers@google.com",
    careerPageUrl: "https://careers.google.com/jobs/results/",
    linkedIn: "https://www.linkedin.com/company/google",
    image: "https://www.google.com/favicon.ico",
    liveOpportunitiesCount: 14,
    lastScrapedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    scrapingStatus: "Success",
  },
  {
    _id: "comp_002",
    name: "Microsoft",
    email: "jobs@microsoft.com",
    careerPageUrl: "https://careers.microsoft.com/us/en",
    linkedIn: "https://www.linkedin.com/company/microsoft",
    image: "https://c.s-microsoft.com/favicon.ico",
    liveOpportunitiesCount: 22,
    lastScrapedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    scrapingStatus: "Success",
  },
  {
    _id: "comp_003",
    name: "Stripe",
    email: "recruiting@stripe.com",
    careerPageUrl: "https://stripe.com/jobs",
    linkedIn: "https://www.linkedin.com/company/stripe",
    image: "https://stripe.com/favicon.ico",
    liveOpportunitiesCount: 8,
    lastScrapedAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    scrapingStatus: "Idle",
  },
  {
    _id: "comp_004",
    name: "Uber",
    email: "talent@uber.com",
    careerPageUrl: "https://www.uber.com/careers/list/",
    linkedIn: "https://www.linkedin.com/company/uber-com",
    image: "https://www.uber.com/favicon.ico",
    liveOpportunitiesCount: 12,
    lastScrapedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    scrapingStatus: "Success",
  },
];

export default function EmployerProfilesSection({ onNavigateTab }) {
  const [profiles, setProfiles] = useState(INITIAL_MOCK_PROFILES);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [scrapingId, setScrapingId] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);

  // Edit Modal State
  const [editingProfile, setEditingProfile] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editCareerUrl, setEditCareerUrl] = useState("");
  const [editLinkedIn, setEditLinkedIn] = useState("");
  const [editLogoUrl, setEditLogoUrl] = useState("");
  const [editLogoFile, setEditLogoFile] = useState(null);
  const [editPreviewLogo, setEditPreviewLogo] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Fetch profiles from backend or fallback to state
  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const token = getAccessToken();
      const res = await axios.get(`${API_URL}api/v1/joub/employers`, {
        headers: {
          accessToken: token,
          authorization: `Bearer ${token}`,
        },
      });
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        setProfiles(res.data.data);
      } else {
        setProfiles(INITIAL_MOCK_PROFILES);
      }
    } catch (err) {
      console.warn("Backend API not reachable or empty, using managed mock state:", err);
      setProfiles(INITIAL_MOCK_PROFILES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleOpenEdit = (profile) => {
    setEditingProfile(profile);
    setEditName(profile.name || "");
    setEditEmail(profile.email || "");
    setEditCareerUrl(profile.careerPageUrl || "");
    setEditLinkedIn(profile.linkedIn || "");
    setEditLogoUrl(profile.image || "");
    setEditPreviewLogo(profile.image || "");
    setEditLogoFile(null);
  };

  const handleCloseEdit = () => {
    setEditingProfile(null);
    setSavingEdit(false);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProfile) return;

    setSavingEdit(true);
    const updatedData = {
      ...editingProfile,
      name: editName.trim(),
      email: editEmail.trim(),
      careerPageUrl: editCareerUrl.trim(),
      linkedIn: editLinkedIn.trim(),
      image: editPreviewLogo,
    };

    try {
      const token = getAccessToken();
      const formData = new FormData();
      formData.append("name", editName.trim());
      formData.append("email", editEmail.trim());
      formData.append("careerPageUrl", editCareerUrl.trim());
      formData.append("linkedIn", editLinkedIn.trim());
      if (editLogoFile) {
        formData.append("organisationLogo", editLogoFile);
      } else {
        formData.append("logoUrl", editLogoUrl.trim());
      }

      await axios.put(
        `${API_URL}api/v1/joub/employers/${editingProfile._id}`,
        formData,
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
    } catch (err) {
      console.warn("Backend PUT API not mounted yet, updating frontend state:", err);
    }

    setProfiles((prev) =>
      prev.map((p) => (p._id === editingProfile._id ? updatedData : p))
    );
    setSavingEdit(false);
    handleCloseEdit();
    setActionMessage({
      type: "success",
      text: `Successfully updated profile for ${updatedData.name}`,
    });
    setTimeout(() => setActionMessage(null), 4000);
  };

  const handleTriggerScrape = async (profile) => {
    setScrapingId(profile._id);
    setActionMessage({
      type: "info",
      text: `Scraping initiated for ${profile.name}. Checking ${profile.careerPageUrl}...`,
    });

    try {
      const token = getAccessToken();
      await axios.post(
        `${API_URL}api/v1/joub/scrape/${profile._id}`,
        {},
        {
          headers: {
            accessToken: token,
            authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (err) {
      console.warn("Backend scrape endpoint simulated during frontend phase:", err);
    }

    // Simulate completion
    setTimeout(() => {
      setScrapingId(null);
      setProfiles((prev) =>
        prev.map((p) =>
          p._id === profile._id
            ? {
                ...p,
                lastScrapedAt: new Date().toISOString(),
                scrapingStatus: "Success",
              }
            : p
        )
      );
      setActionMessage({
        type: "success",
        text: `Scrape finished for ${profile.name}! Discovered listings sent to Preview Opportunities queue.`,
      });
      setTimeout(() => setActionMessage(null), 5000);
    }, 1800);
  };

  const filteredProfiles = profiles.filter(
    (p) =>
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return "Never";
    const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  };

  return (
    <div className="joub-profiles-section">
      {/* Header and Controls */}
      <div className="joub-section-header-row">
        <div>
          <h2>Employer Profiles</h2>
          <p>Managed company profiles & automated career page scrapers.</p>
        </div>
        <button
          className="submit-action-btn btn-primary btn-sm"
          onClick={() => onNavigateTab("create-employer")}
        >
          <FaPlus /> Add Employer
        </button>
      </div>

      {/* Action Notice */}
      {actionMessage && (
        <div className={`form-alert ${actionMessage.type === "error" ? "error" : "success"}`}>
          {actionMessage.type === "error" ? (
            <FaExclamationTriangle style={{ marginRight: "0.5rem" }} />
          ) : (
            <FaCheckCircle style={{ marginRight: "0.5rem" }} />
          )}
          {actionMessage.text}
        </div>
      )}

      {/* Search Bar */}
      <div className="joub-filter-toolbar">
        <div className="joub-search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search company by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-btn" onClick={() => setSearchTerm("")}>
              <FaTimes />
            </button>
          )}
        </div>
        <div className="joub-count-badge">
          <strong>{filteredProfiles.length}</strong> of {profiles.length} companies
        </div>
      </div>

      {/* Profiles Table */}
      <div className="joub-table-container">
        {loading ? (
          <div className="joub-loading-container">
            <FaSpinner className="spinner-icon" />
            <span>Loading employer profiles...</span>
          </div>
        ) : filteredProfiles.length === 0 ? (
          <div className="joub-empty-container">
            <FaBuilding className="empty-icon" />
            <h3>No Employer Profiles Found</h3>
            <p>
              {searchTerm
                ? "No companies match your current search query."
                : "No managed employer profiles have been created yet."}
            </p>
            <button
              className="submit-action-btn btn-primary"
              onClick={() => onNavigateTab("create-employer")}
            >
              <FaPlus /> Create First Employer Profile
            </button>
          </div>
        ) : (
          <table className="joub-table compact-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Email</th>
                <th>Career Page</th>
                <th>LinkedIn</th>
                <th>Live Roles</th>
                <th>Scraper Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProfiles.map((comp) => (
                <tr key={comp._id}>
                  {/* Company Name & Logo */}
                  <td>
                    <div className="company-logo-cell">
                      <img
                        src={comp.image || "https://via.placeholder.com/32"}
                        alt={comp.name}
                        className="company-thumb-sm"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://via.placeholder.com/32?text=CO";
                        }}
                      />
                      <div>
                        <strong>{comp.name}</strong>
                        <a
                          href={`/companies/${comp._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="company-public-link"
                          title="Preview public company profile"
                        >
                          View Profile <FaExternalLinkAlt className="ext-icon" />
                        </a>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td>
                    <span className="email-text">{comp.email}</span>
                  </td>

                  {/* Career Page URL */}
                  <td>
                    <a
                      href={comp.careerPageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="compact-link-chip"
                      title={comp.careerPageUrl}
                    >
                      <FaGlobe /> Career Site <FaExternalLinkAlt className="ext-icon" />
                    </a>
                  </td>

                  {/* LinkedIn */}
                  <td>
                    {comp.linkedIn ? (
                      <a
                        href={comp.linkedIn}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="compact-link-chip linkedin"
                      >
                        <FaLinkedin /> Profile
                      </a>
                    ) : (
                      <span className="placeholder-text">—</span>
                    )}
                  </td>

                  {/* Live Listings Badge */}
                  <td>
                    <span className="live-count-pill">
                      {comp.liveOpportunitiesCount || 0} active
                    </span>
                  </td>

                  {/* Last Scraped */}
                  <td>
                    <div className="scrape-status-cell">
                      <span className={`status-dot ${comp.scrapingStatus?.toLowerCase() || "idle"}`} />
                      <span>{formatTimeAgo(comp.lastScrapedAt)}</span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td style={{ textAlign: "right" }}>
                    <div className="table-row-actions" style={{ justifyContent: "flex-end" }}>
                      <button
                        className="compact-action-btn edit"
                        title="Edit Company Details"
                        onClick={() => handleOpenEdit(comp)}
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        className="compact-action-btn scrape"
                        title="Trigger Instant Scrape"
                        onClick={() => handleTriggerScrape(comp)}
                        disabled={scrapingId === comp._id}
                      >
                        {scrapingId === comp._id ? (
                          <FaSpinner className="spinner-icon" />
                        ) : (
                          <FaSync />
                        )}
                        Scrape
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editingProfile && (
        <div className="joub-modal-overlay">
          <div className="joub-modal">
            <div className="joub-modal-header">
              <h3>Edit Company Profile — {editingProfile.name}</h3>
              <button className="modal-close-btn" onClick={handleCloseEdit}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="joub-modal-body">
                <div className="form-input-group">
                  <label htmlFor="edit-name">Company Name *</label>
                  <input
                    id="edit-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-input-group">
                  <label htmlFor="edit-email">Email Address *</label>
                  <input
                    id="edit-email"
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-input-group">
                  <label htmlFor="edit-career-url">Career Page URL (Scraping Source) *</label>
                  <input
                    id="edit-career-url"
                    type="url"
                    value={editCareerUrl}
                    onChange={(e) => setEditCareerUrl(e.target.value)}
                    required
                  />
                </div>

                <div className="form-input-group">
                  <label htmlFor="edit-linkedin">LinkedIn Profile URL</label>
                  <input
                    id="edit-linkedin"
                    type="url"
                    value={editLinkedIn}
                    onChange={(e) => setEditLinkedIn(e.target.value)}
                  />
                </div>

                {/* Logo Editor */}
                <div className="form-input-group file-field">
                  <label>Company Logo</label>
                  <div className="image-choice-inputs">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files[0];
                        if (f) {
                          setEditLogoFile(f);
                          setEditLogoUrl("");
                          setEditPreviewLogo(URL.createObjectURL(f));
                        }
                      }}
                      className="snapshot-file-input"
                    />
                    <span className="choice-divider">or Logo URL:</span>
                    <input
                      type="url"
                      value={editLogoUrl}
                      onChange={(e) => {
                        setEditLogoUrl(e.target.value);
                        setEditLogoFile(null);
                        setEditPreviewLogo(e.target.value);
                      }}
                      placeholder="https://domain.com/logo.png"
                    />
                  </div>
                </div>

                {editPreviewLogo && (
                  <div className="modal-logo-preview">
                    <span className="preview-label">Logo Preview:</span>
                    <img src={editPreviewLogo} alt="Logo" className="modal-logo-img" />
                  </div>
                )}
              </div>

              <div className="joub-modal-footer">
                <button
                  type="button"
                  className="submit-action-btn btn-secondary"
                  onClick={handleCloseEdit}
                  disabled={savingEdit}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="submit-action-btn btn-primary"
                  disabled={savingEdit}
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
