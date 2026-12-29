import React from "react";
import "./certificationsresume.css";

const CertificationsResume = ({ DashboardAdminData }) => {
  const certificates = Array.isArray(DashboardAdminData?.licenceDetails)
    ? DashboardAdminData.licenceDetails
    : [];

  const formatMonthYear = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime()) || d.getFullYear() <= 1970) return "";
    return d.toLocaleString("default", { month: "short", year: "numeric" });
  };

  return (
    <section className="resume-section certifications-resume-main-div">
      <h3 className="resume-section-heading">Certifications</h3>

      {certificates.length === 0 ? (
        <p className="resume-empty-filler">
          No certifications listed yet.
        </p>
      ) : (
        <div className="resume-timeline-list">
          {certificates.map((certi, index) => {
            const issued = formatMonthYear(certi.issuedDate);
            const hasUrl =
              typeof certi.certificateUrl === "string" &&
              /^https?:\/\//i.test(certi.certificateUrl.trim());
            return (
              <div className="resume-entry" key={certi._id || index}>
                <h4 className="resume-entry-title">
                  {certi.certificationName || "Certification"}
                </h4>
                {certi.issuingOrganization && (
                  <p className="resume-entry-subtitle">
                    {certi.issuingOrganization}
                  </p>
                )}
                {(issued || hasUrl) && (
                  <div className="resume-entry-meta">
                    {issued && <span>Issued {issued}</span>}
                    {issued && hasUrl && <span className="resume-meta-dot">•</span>}
                    {hasUrl && (
                      <a
                        href={certi.certificateUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="resume-entry-link"
                      >
                        Credential ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CertificationsResume;
