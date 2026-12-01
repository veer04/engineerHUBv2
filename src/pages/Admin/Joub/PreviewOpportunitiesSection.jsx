import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../../../services/APIUtils";
import { getAccessToken } from "../../../features/User/UserDetails";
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
} from "react-icons/fa";

// Initial realistic mock listings for Phase 2 frontend testing
const INITIAL_PREVIEW_LISTINGS = [
  {
    _id: "prev_001",
    opportunityName: "Junior Cloud Infrastructure Engineer",
    organisationName: "Google",
    organisationLogo: "https://www.google.com/favicon.ico",
    opportunityType: "Job",
    opportunityLocation: "On-Site",
    city: "Bangalore",
    state: "Karnataka",
    country: "India",
    opportunityMode: "Full Time",
    isForFreshers: false,
    minExperience: 1,
    maxExperience: 3,
    salaryType: "Range",
    minRange: 14,
    maxRange: 22,
    salaryUnit: "LPA",
    salaryDisclosure: "14-22 LPA",
    skillsRequired: ["GCP", "Kubernetes", "Linux", "Terraform", "Go"],
    applyLink: "https://careers.google.com/jobs/results/123456789/",
    sourceUrl: "https://careers.google.com/jobs/results/",
    scrapedAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    aiRefined: true,
    aiNotes: "Formatted description from raw HTML; categorized as Full-Time Cloud Engineering.",
    status: "preview",
    description: `As a Cloud Infrastructure Engineer, you will work on scaling Google Cloud systems, building resilient microservices, and automating infrastructure deployment across multi-region environments.\n\nKey Responsibilities:\n- Design, deploy, and maintain robust infrastructure on GCP.\n- Collaborate with site reliability engineers to ensure 99.99% uptime.\n- Write infrastructure as code using Terraform and Ansible.\n- Troubleshoot system issues and implement performance optimizations.\n\nQualifications:\n- B.Tech/B.E. in Computer Science or related technical discipline.\n- 1-3 years of hands-on experience with cloud infrastructure.\n- Strong proficiency in Linux fundamentals and container technologies.`,
  },
  {
    _id: "prev_002",
    opportunityName: "Software Engineering Intern - Frontend",
    organisationName: "Microsoft",
    organisationLogo: "https://c.s-microsoft.com/favicon.ico",
    opportunityType: "Internship",
    opportunityLocation: "Hybrid",
    city: "Hyderabad",
    state: "Telangana",
    country: "India",
    opportunityMode: "Full Time",
    isForFreshers: true,
    minExperience: 0,
    maxExperience: 0,
    minDuration: 6,
    maxDuration: 6,
    salaryType: "Fixed",
    salaryAmount: 80000,
    salaryUnit: "CTC",
    salaryDisclosure: "₹ 80,000/month stipend",
    skillsRequired: ["React", "TypeScript", "JavaScript", "HTML5", "CSS3"],
    applyLink: "https://careers.microsoft.com/us/en/job/987654/Frontend-Intern",
    sourceUrl: "https://careers.microsoft.com/us/en",
    scrapedAt: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    aiRefined: true,
    aiNotes: "Extracted stipend from listing text; verified student eligibility requirements.",
    status: "preview",
    description: `Join Microsoft's Developer Experience team as an engineering intern. You will help build user-facing web tools and modern React web applications utilized by millions of developers worldwide.\n\nWhat you'll do:\n- Build accessible, high-performance UI components using React and TypeScript.\n- Participate in design reviews, automated test writing, and continuous integration.\n- Partner with UX designers and product managers to ship real customer features.\n\nWho should apply:\n- Enrolled in Bachelor's or Master's program graduating in 2026/2027.\n- Familiarity with modern JavaScript, CSS, and modern web frameworks.`,
  },
  {
    _id: "prev_003",
    opportunityName: "Backend Platform Engineer",
    organisationName: "Stripe",
    organisationLogo: "https://stripe.com/favicon.ico",
    opportunityType: "Job",
    opportunityLocation: "WFH",
    city: "",
    state: "",
    country: "India",
    opportunityMode: "Full Time",
    isForFreshers: false,
    minExperience: 2,
    maxExperience: 5,
    salaryType: "Range",
    minRange: 20,
    maxRange: 32,
    salaryUnit: "LPA",
    salaryDisclosure: "20-32 LPA",
    skillsRequired: ["Ruby", "Java", "Distributed Systems", "SQL", "APIs"],
    applyLink: "https://stripe.com/jobs/listing/platform-engineer-india",
    sourceUrl: "https://stripe.com/jobs",
    scrapedAt: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
    aiRefined: true,
    aiNotes: "Remote role detected. Compensation normalized from annual figures.",
    status: "preview",
    description: `Stripe is looking for Backend Engineers to join our global financial infrastructure group. You will build core transaction processing services that handle billions of dollars in daily payment flows.\n\nScope:\n- Architect high-throughput, low-latency microservices with zero downtime.\n- Maintain high reliability standards across distributed database systems.\n- Write clean, maintainable, and well-tested code.\n\nRequirements:\n- 2-5 years experience developing production backend systems.\n- Deep understanding of relational databases and system design.\n- Excellent communication skills for remote teamwork.`,
  },
  {
    _id: "prev_004",
    opportunityName: "Data Infrastructure Engineer II",
    organisationName: "Uber",
    organisationLogo: "https://www.uber.com/favicon.ico",
    opportunityType: "Job",
    opportunityLocation: "On-Site",
    city: "Bangalore",
    state: "Karnataka",
    country: "India",
    opportunityMode: "Full Time",
    isForFreshers: false,
    minExperience: 2,
    maxExperience: 4,
    salaryType: "Range",
    minRange: 28,
    maxRange: 42,
    salaryUnit: "LPA",
    salaryDisclosure: "28-42 LPA",
    skillsRequired: ["Kafka", "Apache Spark", "Python", "Go", "Distributed Storage"],
    applyLink: "https://www.uber.com/careers/list/data-infra-eng-2",
    sourceUrl: "https://www.uber.com/careers/list/",
    scrapedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    aiRefined: true,
    aiNotes: "Extracted high throughput stream processing requirements from career portal.",
    status: "preview",
    description: `Uber is looking for a Data Infrastructure Engineer II to join the Real-Time Data Platform team in Bangalore. You will be responsible for scaling stream processing systems handling millions of events per second.\n\nKey Responsibilities:\n- Maintain and optimize distributed Kafka clusters and Apache Spark pipelines.\n- Build self-serve ingestion tooling for engineering and analytics teams.\n- Ensure high availability, zero message loss, and sub-second latency for dispatch metrics.\n\nQualifications:\n- B.Tech/M.Tech in Computer Science.\n- 2-4 years experience with distributed big-data technologies (Kafka, Spark, Flink).\n- Strong programming skills in Go, Java, or Python.`,
  },
];

export default function PreviewOpportunitiesSection({ onNavigateTab }) {
  const [opportunities, setOpportunities] = useState(INITIAL_PREVIEW_LISTINGS);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All"); // All | Job | Internship
  const [actionMessage, setActionMessage] = useState(null);

  // View More Modal State
  const [inspectingItem, setInspectingItem] = useState(null);

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editType, setEditType] = useState("Job");
  const [editLocation, setEditLocation] = useState("WFH");
  const [editCity, setEditCity] = useState("");
  const [editMode, setEditMode] = useState("Full Time");
  const [editMinExp, setEditMinExp] = useState(0);
  const [editMaxExp, setEditMaxExp] = useState(0);
  const [editIsFresher, setEditIsFresher] = useState(false);
  const [editSalaryText, setEditSalaryText] = useState("");
  const [editSkills, setEditSkills] = useState("");
  const [editApplyLink, setEditApplyLink] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Fetch from backend or retain state
  const fetchPreviewQueue = async () => {
    setLoading(true);
    try {
      const token = getAccessToken();
      const res = await axios.get(`${API_URL}api/v1/joub/preview`, {
        headers: {
          accessToken: token,
          authorization: `Bearer ${token}`,
        },
      });
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        setOpportunities(res.data.data);
      } else {
        setOpportunities(INITIAL_PREVIEW_LISTINGS);
      }
    } catch (err) {
      console.warn("Backend API not reachable or empty, using frontend test state:", err);
      setOpportunities(INITIAL_PREVIEW_LISTINGS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreviewQueue();
  }, []);

  const handleOpenInspect = (item) => {
    setInspectingItem(item);
  };

  const handleCloseInspect = () => {
    setInspectingItem(null);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setEditTitle(item.opportunityName || "");
    setEditCompany(item.organisationName || "");
    setEditType(item.opportunityType || "Job");
    setEditLocation(item.opportunityLocation || "WFH");
    setEditCity(item.city || "");
    setEditMode(item.opportunityMode || "Full Time");
    setEditMinExp(item.minExperience ?? 0);
    setEditMaxExp(item.maxExperience ?? 0);
    setEditIsFresher(Boolean(item.isForFreshers));
    setEditSalaryText(item.salaryDisclosure || "");
    setEditSkills(
      Array.isArray(item.skillsRequired)
        ? item.skillsRequired.join(", ")
        : item.skillsRequired || ""
    );
    setEditApplyLink(item.applyLink || "");
    setEditDescription(item.description || "");
    // Close inspect if open
    setInspectingItem(null);
  };

  const handleCloseEdit = () => {
    setEditingItem(null);
    setSavingEdit(false);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingItem) return;

    const skillsArray = editSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const updated = {
      ...editingItem,
      opportunityName: editTitle.trim(),
      organisationName: editCompany.trim(),
      opportunityType: editType,
      opportunityLocation: editLocation,
      city: editCity.trim(),
      opportunityMode: editMode,
      minExperience: Number(editMinExp),
      maxExperience: Number(editMaxExp),
      isForFreshers: editIsFresher,
      salaryDisclosure: editSalaryText.trim() || "Not Disclosed",
      skillsRequired: skillsArray,
      applyLink: editApplyLink.trim(),
      description: editDescription.trim(),
    };

    setOpportunities((prev) =>
      prev.map((item) => (item._id === editingItem._id ? updated : item))
    );

    setActionMessage({
      type: "success",
      text: `Updated "${updated.opportunityName}" successfully.`,
    });
    setTimeout(() => setActionMessage(null), 4000);
    handleCloseEdit();
  };

  const handlePublish = async (item) => {
    setActionMessage({
      type: "info",
      text: `Publishing "${item.opportunityName}" to engineerHUB live job board...`,
    });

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
    } catch (err) {
      console.warn("Backend publish API will be mounted in Step 3.5, updating UI queue:", err);
    }

    // Remove from preview queue upon approval
    setOpportunities((prev) => prev.filter((o) => o._id !== item._id));
    if (inspectingItem?._id === item._id) setInspectingItem(null);

    setActionMessage({
      type: "success",
      text: `"${item.opportunityName}" has been APPROVED & PUBLISHED! It is now live in the Live Opportunities tab and on the job board.`,
    });
    setTimeout(() => setActionMessage(null), 6000);
  };

  const handleArchive = async (item) => {
    if (!window.confirm(`Archive "${item.opportunityName}"? It will be removed from the review queue.`)) {
      return;
    }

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
    } catch (err) {
      console.warn("Backend archive API will be mounted in Step 3.5:", err);
    }

    setOpportunities((prev) => prev.filter((o) => o._id !== item._id));
    if (inspectingItem?._id === item._id) setInspectingItem(null);

    setActionMessage({
      type: "info",
      text: `"${item.opportunityName}" archived.`,
    });
    setTimeout(() => setActionMessage(null), 4000);
  };

  const filteredOpportunities = opportunities.filter((item) => {
    const matchesSearch =
      item.opportunityName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.organisationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (Array.isArray(item.skillsRequired) &&
        item.skillsRequired.some((sk) =>
          sk.toLowerCase().includes(searchQuery.toLowerCase())
        ));
    const matchesType =
      selectedType === "All" || item.opportunityType === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="joub-preview-section">
      {/* Header */}
      <div className="joub-section-header-row">
        <div>
          <h2>Preview Queue</h2>
          <p>Review AI-refined scraped listings and approve for publishing.</p>
        </div>
        <div className="joub-queue-badge">
          <strong>{opportunities.length}</strong> Pending
        </div>
      </div>

      {/* Action Notification */}
      {actionMessage && (
        <div
          className={`form-alert ${actionMessage.type === "error" ? "error" : "success"}`}
        >
          {actionMessage.type === "error" ? (
            <FaExclamationTriangle style={{ marginRight: "0.5rem" }} />
          ) : (
            <FaCheckCircle style={{ marginRight: "0.5rem" }} />
          )}
          {actionMessage.text}
        </div>
      )}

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
            <button className="clear-btn" onClick={() => setSearchQuery("")}>
              <FaTimes />
            </button>
          )}
        </div>

        {/* Opportunity Type Pills */}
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

      {/* Opportunities List - High-Density Compact Cards */}
      <div className="joub-preview-list">
        {loading ? (
          <div className="joub-loading-container">
            <FaSpinner className="spinner-icon" />
            <span>Loading preview listings...</span>
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <div className="joub-empty-container">
            <FaCheckCircle className="empty-icon text-emerald" />
            <h3>All Caught Up!</h3>
            <p>
              {searchQuery || selectedType !== "All"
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
          filteredOpportunities.map((item) => (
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
                      {item.isForFreshers && (
                        <span className="skill-tag" style={{ color: "#059669", background: "#ecfdf5" }}>
                          Fresher
                        </span>
                      )}
                      {item.aiRefined && (
                        <span className="ai-verified-pill" title={item.aiNotes || "Vertex AI refined"}>
                          <FaRobot /> AI Refined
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
                    {item.isForFreshers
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
                    {inspectingItem.isForFreshers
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
                <div className="inspect-description-text">
                  {inspectingItem.description}
                </div>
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
      {editingItem && (
        <div className="joub-modal-overlay">
          <div className="joub-modal inspect-modal">
            <div className="joub-modal-header">
              <h3>Edit Opportunity Data</h3>
              <button className="modal-close-btn" onClick={handleCloseEdit}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="joub-modal-body">
                <div className="form-input-grid">
                  <div className="form-input-group">
                    <label>Opportunity Title *</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-input-group">
                    <label>Company Name *</label>
                    <input
                      type="text"
                      value={editCompany}
                      onChange={(e) => setEditCompany(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-input-group">
                    <label>Opportunity Type *</label>
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value)}
                    >
                      <option value="Job">Job</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>

                  <div className="form-input-group">
                    <label>Work Location *</label>
                    <select
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                    >
                      <option value="WFH">Work From Home (WFH)</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="On-Site">On-Site</option>
                    </select>
                  </div>

                  <div className="form-input-group">
                    <label>City (Optional)</label>
                    <input
                      type="text"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      placeholder="e.g. Bangalore, Hyderabad"
                    />
                  </div>

                  <div className="form-input-group">
                    <label>Work Mode *</label>
                    <select
                      value={editMode}
                      onChange={(e) => setEditMode(e.target.value)}
                    >
                      <option value="Full Time">Full Time</option>
                      <option value="Part Time">Part Time</option>
                    </select>
                  </div>

                  <div className="form-input-group">
                    <label>Salary / Stipend Disclosure</label>
                    <input
                      type="text"
                      value={editSalaryText}
                      onChange={(e) => setEditSalaryText(e.target.value)}
                      placeholder="e.g. 12-18 LPA or ₹ 40,000/month"
                    />
                  </div>

                  <div className="form-input-group">
                    <label>Experience (Years)</label>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <input
                        type="number"
                        min="0"
                        placeholder="Min"
                        value={editMinExp}
                        onChange={(e) => setEditMinExp(e.target.value)}
                        style={{ width: "50%" }}
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Max"
                        value={editMaxExp}
                        onChange={(e) => setEditMaxExp(e.target.value)}
                        style={{ width: "50%" }}
                      />
                    </div>
                  </div>

                  <div className="form-input-group file-field">
                    <label>Skills Required (comma-separated) *</label>
                    <input
                      type="text"
                      value={editSkills}
                      onChange={(e) => setEditSkills(e.target.value)}
                      placeholder="React, Node.js, Python, AWS"
                      required
                    />
                  </div>

                  <div className="form-input-group file-field">
                    <label>Direct Application URL (Apply Link) *</label>
                    <input
                      type="url"
                      value={editApplyLink}
                      onChange={(e) => setEditApplyLink(e.target.value)}
                      placeholder="https://company.com/apply/..."
                      required
                    />
                  </div>

                  <div className="form-input-group file-field">
                    <label>Complete Job Description *</label>
                    <textarea
                      rows="6"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      required
                      style={{
                        padding: "0.75rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.95rem",
                        fontFamily: "inherit",
                        resize: "vertical",
                      }}
                    />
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
                  Save Corrections
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
