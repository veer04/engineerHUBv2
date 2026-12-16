import React, { useState, useEffect, useLayoutEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import axios from "axios";
import { API_URL } from "../../services/APIUtils";
import AdsenseComp from "../../components/AdsenseComp/AdsenseComp";
import { CompanyDirectoryFeed } from "./CompanyDirectoryCard";
import {
  FaLinkedin,
  FaGlobe,
  FaBriefcase,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaExternalLinkAlt,
  FaArrowLeft,
  FaCheckCircle,
  FaChevronRight,
  FaShareAlt,
  FaSpinner,
} from "react-icons/fa";
import "./DedicatedCompanyProfilePage.css";

export default function DedicatedCompanyProfilePage() {
  const { companyId } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [relatedCompanies, setRelatedCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [companyId]);

  useEffect(() => {
    const fetchCompanyData = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await axios.get(`${API_URL}api/v1/joub/public/company/${companyId}`);
        if (res.data?.success && res.data.data) {
          setCompany(res.data.data);
        } else {
          setCompany(null);
          setNotFound(true);
        }
      } catch (err) {
        setCompany(null);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    const fetchRelatedCompanies = async () => {
      try {
        const res = await axios.get(`${API_URL}api/v1/joub/public/companies`);
        if (res.data?.success && Array.isArray(res.data.data)) {
          setRelatedCompanies(res.data.data);
        } else {
          setRelatedCompanies([]);
        }
      } catch (err) {
        setRelatedCompanies([]);
      }
    };

    fetchCompanyData();
    fetchRelatedCompanies();
  }, [companyId]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 3000);
    }
  };

  if (loading) {
    return (
      <div className="company-profile-page">
        <div className="no-opportunities-card" style={{ margin: "3rem auto", maxWidth: "600px" }}>
          <FaSpinner className="spinner-icon empty-icon" />
          <h3>Loading Company Profile...</h3>
        </div>
      </div>
    );
  }

  if (notFound || !company) {
    return (
      <div className="company-profile-page">
        <div className="no-opportunities-card" style={{ margin: "3rem auto", maxWidth: "600px" }}>
          <FaBriefcase className="empty-icon" />
          <h3>Company Profile Not Found</h3>
          <p>The company profile you requested could not be loaded or does not exist.</p>
          <Link to="/companies" className="listing-view-details-link">
            Explore All Companies <FaChevronRight />
          </Link>
        </div>
      </div>
    );
  }

  const opportunitiesList = company.opportunities || [];
  const otherCompanies = relatedCompanies.filter((c) => c._id !== company._id);

  const formatCompanySalary = (raw = "") => {
    const text = String(raw || "").trim();
    if (!text) return "";
    if (
      /disclosed on application/i.test(text) ||
      /^(?:competitive(?:\s*stipend)?|not\s*disclosed)$/i.test(text)
    ) {
      return "Market Standard";
    }
    return text;
  };

  return (
    <div className="company-profile-page">
      <Helmet>
        <title>{`${company.name} Careers & Jobs | engineerHUB`}</title>
        <meta
          name="description"
          content={`Browse verified jobs and internships at ${company.name} directly aggregated from the official career page on engineerHUB.`}
        />
      </Helmet>

      {/* Top Navigation (commented out so profile card starts at top)
      <div className="profile-top-bar">
        <button
          type="button"
          className="profile-back-btn"
          onClick={() =>
            window.history.length > 1 ? navigate(-1) : navigate("/companies")
          }
          aria-label="Go back"
          title="Go back"
        >
          <FaArrowLeft />
        </button>
        <button className="profile-share-btn" onClick={handleShare}>
          <FaShareAlt /> {copiedShare ? "Link Copied!" : "Share Profile"}
        </button>
      </div>
      */}

      {/* 1. Company Header Area */}
      <header className="profile-header-card">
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

          <div className="company-title-row">
            <h1>{company.name}</h1>
            {company.isProfileVerified && (
              <span
                className="profile-verified-tick"
                title="Reviewed & Verified by engineerHUB"
                aria-label="Verified Company"
              >
                <FaCheckCircle />
              </span>
            )}
          </div>

          <div className="profile-info-block">
            {company.industry && (
              <span className="industry-badge">{company.industry}</span>
            )}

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
                  <FaGlobe /> Career Page <FaExternalLinkAlt className="ext-icon" />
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

      {/* Main 2-Column Content Layout (70% Job Cards, 30% Right Ad Space) */}
      <div className="profile-body-layout">
        {/* Left Column (70%): Opportunities Feed */}
        <div className="profile-central-content">
          <div className="opportunities-feed">
            {opportunitiesList.length === 0 ? (
              <div className="no-opportunities-card">
                <div className="empty-orbit-badge" aria-hidden="true">
                  <span className="empty-orbit-ring" />
                  <FaBriefcase className="empty-icon" />
                </div>
                <span className="empty-sync-pill">
                  <span className="empty-sync-dot" />
                  Auto-Synced Career Portal
                </span>
                <h3>No Live Openings Right Now</h3>
                <p>
                  We check {company.name}&apos;s career portal periodically for new
                  roles. Check back soon or browse other hiring companies.
                </p>
                <Link to="/companies" className="empty-explore-btn">
                  Explore All Companies <FaChevronRight />
                </Link>
              </div>
            ) : (
              opportunitiesList.map((item) => {
                const displaySalary = formatCompanySalary(item.salaryDisclosure);
                return (
                <div
                  key={item._id}
                  className={`opportunity-listing-card ${
                    item.isForFreshers ? "has-extra-corner-tab" : ""
                  }`}
                >
                  <div className="listing-corner-tabs">
                    {item.isForFreshers && (
                      <span className="listing-corner-tab freshers">Freshers Eligible</span>
                    )}
                    <span
                      className={`listing-corner-tab ${item.opportunityType?.toLowerCase() || "job"}`}
                    >
                      {item.opportunityType || "Job"}
                    </span>
                  </div>

                  <div className="listing-header">
                    <div>
                      <h3 className="listing-title">{item.opportunityName}</h3>
                    </div>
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
                    {displaySalary && (
                      <span className="meta-chip salary">
                        <FaMoneyBillWave className="chip-icon" />
                        {displaySalary}
                      </span>
                    )}
                    {item.jobId && (
                      <span className="meta-chip" title={`Job ID: ${item.jobId}`}>
                        ID: {item.jobId}
                      </span>
                    )}
                  </div>

                  {/* Description Snippet */}
                  {(item.shortDescription || item.description) && (() => {
                    const plainDesc = (item.shortDescription || item.description)
                      .replace(/<[^>]+>/g, " ")
                      .replace(/\s+/g, " ")
                      .trim();
                    return (
                      <p className="listing-description-snippet">
                        {plainDesc.length > 220
                          ? `${plainDesc.slice(0, 220)}...`
                          : plainDesc}
                      </p>
                    );
                  })()}

                  {/* Skills & Actions Footer */}
                  <div className="listing-footer">
                    <div className="listing-skills-wrap">
                      {Array.isArray(item.skillsRequired) &&
                        item.skillsRequired.map((s, idx) => (
                          <span key={idx} className="skill-tag">
                            {s}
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
                );
              })
            )}
          </div>
        </div>

        {/* Right Column (30%): Reserved Advertisement Space */}
        <aside className="profile-ad-slot-right" aria-label="Advertisement">
          <div className="ad-container-sticky">
            <AdsenseComp adSlot="4766701351" />
          </div>
        </aside>
      </div>

      {/* 4. Related Companies Section */}
      {otherCompanies.length > 0 && (
        <section className="related-companies-section">
          <div className="related-header">
            <div>
              <h2>Discover More Companies</h2>
              <p>Explore opportunities aggregated across other industry leaders</p>
            </div>
          </div>

          <CompanyDirectoryFeed companies={otherCompanies} />
        </section>
      )}
    </div>
  );
}
