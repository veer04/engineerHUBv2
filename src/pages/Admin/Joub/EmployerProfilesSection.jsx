import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/User/UserDetails";
import {
  showJoubToast,
  startJoubLoadingToast,
  resolveJoubToast,
} from "./joubToast";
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

export default function EmployerProfilesSection({ onNavigateTab }) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [scrapingId, setScrapingId] = useState(null);

  // Edit Modal State
  const [editingProfile, setEditingProfile] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editCareerUrl, setEditCareerUrl] = useState("");
  const [editLinkedIn, setEditLinkedIn] = useState("");
  const [editLogoUrl, setEditLogoUrl] = useState("");
  const [editLogoFile, setEditLogoFile] = useState(null);
  const [editPreviewLogo, setEditPreviewLogo] = useState("");
  const [editVerified, setEditVerified] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  // Fetch profiles from backend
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
      if (res.data?.success && Array.isArray(res.data.data)) {
        setProfiles(res.data.data);
      } else {
        setProfiles([]);
      }
    } catch (err) {
      console.error("Failed to fetch employer profiles:", err);
      setProfiles([]);
      showJoubToast(
        "error",
        err.response?.data?.message || "Failed to load employer profiles from server."
      );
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
    setEditVerified(Boolean(profile.isProfileVerified));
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
      isProfileVerified: Boolean(editVerified),
    };

    try {
      const token = getAccessToken();
      const formData = new FormData();
      formData.append("name", editName.trim());
      formData.append("email", editEmail.trim());
      formData.append("careerPageUrl", editCareerUrl.trim());
      formData.append("linkedIn", editLinkedIn.trim());
      formData.append("isProfileVerified", String(Boolean(editVerified)));
      if (editLogoFile) {
        formData.append("organisationLogo", editLogoFile);
      } else {
        formData.append("logoUrl", editLogoUrl.trim());
      }

      const res = await axios.put(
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
      const savedProfile = res.data?.data
        ? {
            ...updatedData,
            ...res.data.data,
            liveOpportunitiesCount: editingProfile.liveOpportunitiesCount,
          }
        : updatedData;
      setProfiles((prev) =>
        prev.map((p) => (p._id === editingProfile._id ? savedProfile : p))
      );
      setSavingEdit(false);
      handleCloseEdit();
      showJoubToast("success", `Successfully updated profile for ${savedProfile.name}`, 4000);
    } catch (err) {
      setSavingEdit(false);
      const status = err.response?.status;
      showJoubToast(
        status && status < 500 ? "warning" : "error",
        err.response?.data?.message || `Failed to update profile for ${editName.trim()}.`
      );
    }
  };

  const handleTriggerScrape = async (profile) => {
    setScrapingId(profile._id);
    const toastId = startJoubLoadingToast(
      `Scraping ${profile.name} (${profile.careerPageUrl})...`
    );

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
      resolveJoubToast(
        toastId,
        "success",
        `Scrape finished for ${profile.name}! Discovered listings sent to Preview Opportunities queue.`,
        5000
      );
    } catch (err) {
      setScrapingId(null);
      const status = err.response?.status;
      resolveJoubToast(
        toastId,
        status && status < 500 ? "warning" : "error",
        err.response?.data?.message || `Scrape failed for ${profile.name}.`,
        5500
      );
    }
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
                        <div className="admin-company-name-row">
                          <strong title={comp.name}>{comp.name}</strong>
                          {comp.isProfileVerified && (
                            <FaCheckCircle
                              className="admin-verified-tick"
                              title="Reviewed & Verified by Admin"
                              aria-label="Verified Company"
                            />
                          )}
                        </div>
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
                    <span className="email-text" title={comp.email}>
                      {comp.email}
                    </span>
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
                <div className="form-input-grid">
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
                  <div className="form-input-group full-width">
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
                    <div className="form-input-group full-width">
                      <div className="modal-logo-preview">
                        <span className="preview-label">Logo Preview:</span>
                        <img src={editPreviewLogo} alt="Logo" className="modal-logo-img" />
                      </div>
                    </div>
                  )}

                  {/* Admin Profile Review & Verification Tick Toggle */}
                  <div className="form-input-group full-width">
                    <button
                      type="button"
                      className={`admin-verify-toggle-card ${editVerified ? "verified" : ""}`}
                      onClick={() => setEditVerified((prev) => !prev)}
                      aria-pressed={editVerified}
                    >
                      <span className="verify-tick-circle">
                        <FaCheckCircle />
                      </span>
                      <div className="verify-toggle-text">
                        <strong>
                          {editVerified
                            ? "Verified Company Profile (Active)"
                            : "Mark Company Profile as Verified"}
                        </strong>
                        <span>
                          {editVerified
                            ? "All details confirmed. Green verified tick will appear on career page company cards & profile."
                            : "Click this green tick confirmation once you have reviewed and verified all company details."}
                        </span>
                      </div>
                      <span className={`verify-status-chip ${editVerified ? "verified" : ""}`}>
                        {editVerified ? "Verified" : "Pending Review"}
                      </span>
                    </button>
                  </div>
                </div>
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
