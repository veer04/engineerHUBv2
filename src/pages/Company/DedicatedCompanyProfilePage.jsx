import React, { useState, useEffect, useLayoutEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import axios from "axios";
import { API_URL } from "../../services/APIUtils";
import AdsenseComp from "../../components/AdsenseComp/AdsenseComp";
import {
  FaBuilding,
  FaLinkedin,
  FaGlobe,
  FaBriefcase,
  FaGraduationCap,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaExternalLinkAlt,
  FaArrowLeft,
  FaCheckCircle,
  FaChevronRight,
  FaShareAlt,
} from "react-icons/fa";
import "./DedicatedCompanyProfilePage.css";

// Realistic fallback profile data for Phase 2 frontend testing
const FALLBACK_PROFILES = {
  comp_001: {
    _id: "comp_001",
    name: "Google",
    image: "https://www.google.com/favicon.ico",
    coverImage: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1200&q=80",
    linkedIn: "https://www.linkedin.com/company/google",
    careerPageUrl: "https://careers.google.com/jobs/results/",
    about:
      "Google's mission is to organize the world's information and make it universally accessible and useful. We build products that help billions of people navigate, communicate, work, and thrive.",
    industry: "Cloud & Technology",
    headquarters: "Mountain View, CA / Bangalore, India",
    opportunities: [
      {
        _id: "job_g01",
        opportunityName: "Staff Cloud Reliability Architect",
        opportunityType: "Job",
        opportunityLocation: "On-Site",
        city: "Bangalore",
        opportunityMode: "Full Time",
        minExperience: 5,
        maxExperience: 8,
        salaryDisclosure: "35-50 LPA",
        skillsRequired: ["GCP", "Kubernetes", "SRE", "Distributed Systems"],
        applyLink: "https://careers.google.com/jobs/results/98712345/",
        description:
          "Lead architectural initiatives for mission-critical Google Cloud customers across India and APAC. Drive automated resilience engineering.",
      },
      {
        _id: "job_g02",
        opportunityName: "Software Engineer III - Backend Systems",
        opportunityType: "Job",
        opportunityLocation: "Hybrid",
        city: "Hyderabad",
        opportunityMode: "Full Time",
        minExperience: 3,
        maxExperience: 6,
        salaryDisclosure: "28-40 LPA",
        skillsRequired: ["Go", "C++", "Microservices", "gRPC"],
        applyLink: "https://careers.google.com/jobs/results/98712346/",
        description:
          "Build scalable backend services for Google Workspace and Cloud Identity. Optimize latency and distributed database consistency.",
      },
      {
        _id: "job_g03",
        opportunityName: "Cloud Engineering Intern (Summer 2027)",
        opportunityType: "Internship",
        opportunityLocation: "Hybrid",
        city: "Bangalore",
        opportunityMode: "Full Time",
        minExperience: 0,
        maxExperience: 0,
        isForFreshers: true,
        salaryDisclosure: "₹ 1,10,000/month",
        skillsRequired: ["Python", "Algorithms", "Data Structures", "Linux"],
        applyLink: "https://careers.google.com/jobs/results/98712347/",
        description:
          "Exciting 3-month summer internship for pre-final year engineering students to solve real distributed systems challenges.",
      },
    ],
  },
  comp_002: {
    _id: "comp_002",
    name: "Microsoft",
    image: "https://c.s-microsoft.com/favicon.ico",
    coverImage: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    linkedIn: "https://www.linkedin.com/company/microsoft",
    careerPageUrl: "https://careers.microsoft.com/us/en",
    about:
      "Microsoft enables digital transformation for the era of an intelligent cloud and an intelligent edge. Our mission is to empower every person and every organization on the planet to achieve more.",
    industry: "Enterprise Software & AI",
    headquarters: "Redmond, WA / Hyderabad, India",
    opportunities: [
      {
        _id: "job_m01",
        opportunityName: "Graduate Software Engineer (Freshers 2026)",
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
        description:
          "Entry-level engineering role for fresh graduates to develop enterprise-grade Azure services and Copilot integrations.",
      },
      {
        _id: "job_m02",
        opportunityName: "Full Stack Engineer - Developer Experience",
        opportunityType: "Job",
        opportunityLocation: "WFH",
        city: "Remote",
        opportunityMode: "Full Time",
        minExperience: 2,
        maxExperience: 5,
        salaryDisclosure: "22-30 LPA",
        skillsRequired: ["React", "TypeScript", "Node.js", "Azure"],
        applyLink: "https://careers.microsoft.com/us/en/job/567891/Full-Stack",
        description:
          "Develop developer tools and web-based telemetry dashboards across Visual Studio and GitHub integrations.",
      },
    ],
  },
  comp_003: {
    _id: "comp_003",
    name: "Stripe",
    image: "https://stripe.com/favicon.ico",
    coverImage: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80",
    linkedIn: "https://www.linkedin.com/company/stripe",
    careerPageUrl: "https://stripe.com/jobs",
    about:
      "Stripe is a financial infrastructure platform for businesses. Millions of companies—from the world's largest enterprises to the most ambitious startups—use Stripe to accept payments, grow their revenue, and accelerate new business opportunities.",
    industry: "Financial Infrastructure",
    headquarters: "San Francisco, CA / Remote",
    opportunities: [
      {
        _id: "job_s01",
        opportunityName: "Payments Infrastructure Intern",
        opportunityType: "Internship",
        opportunityLocation: "WFH",
        city: "Remote",
        opportunityMode: "Full Time",
        minExperience: 0,
        maxExperience: 0,
        salaryDisclosure: "₹ 75,000/month",
        skillsRequired: ["Ruby", "Go", "SQL", "APIs"],
        applyLink: "https://stripe.com/jobs/listing/payments-intern",
        description:
          "Work with distributed systems engineers building resilient transaction processing engines and settlement APIs.",
      },
    ],
  },
};

const RELATED_COMPANIES = [
  { _id: "comp_001", name: "Google", image: "https://www.google.com/favicon.ico", openings: 14 },
  { _id: "comp_002", name: "Microsoft", image: "https://c.s-microsoft.com/favicon.ico", openings: 22 },
  { _id: "comp_003", name: "Stripe", image: "https://stripe.com/favicon.ico", openings: 8 },
  { _id: "comp_004", name: "Amazon", image: "https://www.amazon.com/favicon.ico", openings: 31 },
  { _id: "comp_005", name: "Meta", image: "https://static.xx.fbcdn.net/rsrc.php/yb/r/hLRfl1T9LQ2.ico", openings: 19 },
];

export default function DedicatedCompanyProfilePage() {
  const { companyId } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(
    FALLBACK_PROFILES[companyId] || {
      _id: companyId,
      name: companyId ? companyId.charAt(0).toUpperCase() + companyId.slice(1) : "Company Profile",
      image: "https://via.placeholder.com/80",
      about: "Information collected via engineerHUB smart company profiles & career aggregation system.",
      opportunities: [],
    }
  );

  const [activeTab, setActiveTab] = useState("all"); // "all" | "jobs" | "internships"
  const [loading, setLoading] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [companyId]);

  useEffect(() => {
    const fetchCompanyData = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}api/v1/joub/public/company/${companyId}`);
        if (res.data?.success && res.data.data) {
          setCompany(res.data.data);
        } else if (FALLBACK_PROFILES[companyId]) {
          setCompany(FALLBACK_PROFILES[companyId]);
        }
      } catch (err) {
        if (FALLBACK_PROFILES[companyId]) {
          setCompany(FALLBACK_PROFILES[companyId]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  }, [companyId]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 3000);
    }
  };

  const opportunitiesList = company.opportunities || [];
  const filteredOpportunities = opportunitiesList.filter((item) => {
    if (activeTab === "jobs") return item.opportunityType === "Job";
    if (activeTab === "internships") return item.opportunityType === "Internship";
    return true;
  });

  const jobsCount = opportunitiesList.filter((o) => o.opportunityType === "Job").length;
  const internshipsCount = opportunitiesList.filter((o) => o.opportunityType === "Internship").length;

  return (
    <div className="company-profile-page">
      <Helmet>
        <title>{`${company.name} Careers & Jobs | engineerHUB`}</title>
        <meta
          name="description"
          content={`Browse verified jobs and internships at ${company.name} directly aggregated from the official career page on engineerHUB.`}
        />
      </Helmet>

      {/* Breadcrumb Navigation */}
      <div className="profile-top-bar">
        <Link to="/companies" className="profile-back-link">
          <FaArrowLeft /> Back to All Companies
        </Link>
        <button className="profile-share-btn" onClick={handleShare}>
          <FaShareAlt /> {copiedShare ? "Link Copied!" : "Share Profile"}
        </button>
      </div>

      {/* 1. Company Header Area */}
      <header className="profile-header-card">
        {/* Banner Cover */}
        <div
          className="profile-cover-banner"
          style={{
            backgroundImage: company.coverImage
              ? `url(${company.coverImage})`
              : "linear-gradient(135deg, #138382 0%, #0d5f5e 100%)",
          }}
        >
          <div className="profile-managed-tag">
            <FaCheckCircle /> Managed by engineerHUB on behalf of {company.name}
          </div>
        </div>

        {/* Company Identity Info */}
        <div className="profile-header-main">
          <div className="profile-logo-frame">
            <img
              src={company.image || "https://via.placeholder.com/80"}
              alt={`${company.name} logo`}
              className="profile-logo-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://via.placeholder.com/80?text=CO";
              }}
            />
          </div>

          <div className="profile-info-block">
            <div className="company-title-row">
              <h1>{company.name}</h1>
              {company.industry && (
                <span className="industry-badge">{company.industry}</span>
              )}
            </div>

            {company.headquarters && (
              <div className="location-row">
                <FaMapMarkerAlt className="meta-icon" />
                <span>{company.headquarters}</span>
              </div>
            )}

            {company.about && (
              <p className="profile-about-text">{company.about}</p>
            )}

            {/* External Action Links */}
            <div className="profile-links-row">
              {company.careerPageUrl && (
                <a
                  href={company.careerPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="profile-link-btn career"
                >
                  <FaGlobe /> Official Career Page <FaExternalLinkAlt className="ext-icon" />
                </a>
              )}
              {company.linkedIn && (
                <a
                  href={company.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="profile-link-btn linkedin"
                >
                  <FaLinkedin /> LinkedIn <FaExternalLinkAlt className="ext-icon" />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main 3-Column Content Layout (Left Ad, Center Jobs/Internships, Right Ad) */}
      <div className="profile-body-layout">
        {/* 3. Left Ad Placement Area */}
        <aside className="profile-ad-slot-left" aria-label="Advertisement">
          <div className="ad-container-sticky">
            <span className="ad-label">Advertisement</span>
            <div className="ad-box-wrapper">
              <AdsenseComp adSlot="2075126233" />
            </div>
          </div>
        </aside>

        {/* 2. Central Content Area: Jobs & Internships */}
        <main className="profile-central-content">
          <div className="opportunities-section-header">
            <div className="section-title-wrap">
              <h2>Active Opportunities at {company.name}</h2>
              <span className="openings-count-badge">
                {opportunitiesList.length} Live Openings
              </span>
            </div>

            {/* Sub-Tabs: All / Jobs / Internships */}
            <div className="opportunities-tab-switch">
              <button
                className={`opp-tab-btn ${activeTab === "all" ? "active" : ""}`}
                onClick={() => setActiveTab("all")}
              >
                All ({opportunitiesList.length})
              </button>
              <button
                className={`opp-tab-btn ${activeTab === "jobs" ? "active" : ""}`}
                onClick={() => setActiveTab("jobs")}
              >
                <FaBriefcase /> Jobs ({jobsCount})
              </button>
              <button
                className={`opp-tab-btn ${activeTab === "internships" ? "active" : ""}`}
                onClick={() => setActiveTab("internships")}
              >
                <FaGraduationCap /> Internships ({internshipsCount})
              </button>
            </div>
          </div>

          {/* Opportunities List */}
          <div className="opportunities-feed">
            {filteredOpportunities.length === 0 ? (
              <div className="no-opportunities-card">
                <FaBriefcase className="empty-icon" />
                <h3>No Open Positions Under This Category</h3>
                <p>
                  Check back later or browse other open positions at {company.name}.
                </p>
                <button
                  className="submit-action-btn btn-secondary"
                  onClick={() => setActiveTab("all")}
                >
                  View All Openings
                </button>
              </div>
            ) : (
              filteredOpportunities.map((item) => (
                <div key={item._id} className="opportunity-listing-card">
                  <div className="listing-header">
                    <div>
                      <div className="badge-row">
                        <span className={`opportunity-type-pill ${item.opportunityType?.toLowerCase()}`}>
                          {item.opportunityType}
                        </span>
                        {item.isForFreshers && (
                          <span className="freshers-pill">Freshers Eligible</span>
                        )}
                      </div>
                      <h3 className="listing-title">{item.opportunityName}</h3>
                    </div>

                    <a
                      href={item.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="listing-apply-btn"
                    >
                      Apply Now <FaExternalLinkAlt className="ext-icon" />
                    </a>
                  </div>

                  {/* Metadata Chips */}
                  <div className="listing-meta-row">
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
                    {item.salaryDisclosure && (
                      <span className="meta-chip salary">
                        <FaMoneyBillWave className="chip-icon" />
                        {item.salaryDisclosure}
                      </span>
                    )}
                  </div>

                  {/* Description Snippet */}
                  {item.description && (
                    <p className="listing-description-snippet">
                      {item.description.length > 220
                        ? `${item.description.slice(0, 220)}...`
                        : item.description}
                    </p>
                  )}

                  {/* Skills & Actions Footer */}
                  <div className="listing-footer">
                    <div className="listing-skills-wrap">
                      {Array.isArray(item.skillsRequired) &&
                        item.skillsRequired.map((s, idx) => (
                          <span key={idx} className="skill-tag">
                            #{s}
                          </span>
                        ))}
                    </div>

                    {/* View Details Link directly opens engineerHUB opportunity detail page */}
                    <a
                      href={
                        item.opportunityType === "Internship"
                          ? `/career/internships/${item._id}`
                          : `/career/jobs/${item._id}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="listing-view-details-link"
                    >
                      View Full Details <FaChevronRight />
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>

        {/* 3. Right Ad Placement Area */}
        <aside className="profile-ad-slot-right" aria-label="Advertisement">
          <div className="ad-container-sticky">
            <span className="ad-label">Advertisement</span>
            <div className="ad-box-wrapper">
              <AdsenseComp adSlot="4766701351" />
            </div>
          </div>
        </aside>
      </div>

      {/* 4. Related Companies Section */}
      <section className="related-companies-section">
        <div className="related-header">
          <div>
            <h2>Discover More Companies</h2>
            <p>Explore opportunities aggregated across other industry leaders</p>
          </div>
          <Link to="/companies" className="view-more-link">
            <span>View All</span>
            <FaChevronRight />
          </Link>
        </div>

        <div className="related-companies-grid">
          {RELATED_COMPANIES.filter((c) => c._id !== companyId).slice(0, 4).map((rel) => (
            <div
              key={rel._id}
              className="related-company-card"
              onClick={() => navigate(`/companies/${rel._id}`)}
              role="button"
              tabIndex={0}
            >
              <img
                src={rel.image}
                alt={rel.name}
                className="related-logo"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://via.placeholder.com/48?text=CO";
                }}
              />
              <div className="related-info">
                <h4>{rel.name}</h4>
                <span className="related-openings-pill">{rel.openings} Openings</span>
              </div>
              <FaChevronRight className="related-arrow" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
