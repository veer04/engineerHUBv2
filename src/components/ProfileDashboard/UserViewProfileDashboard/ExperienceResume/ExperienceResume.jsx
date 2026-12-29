import React from "react";
import "./experienceresume.css";

const ExperienceResume = ({ DashboardAdminData }) => {
  const experiences = Array.isArray(DashboardAdminData?.experienceDetails)
    ? DashboardAdminData.experienceDetails
    : [];

  const formatYear = (dateString) => {
    if (!dateString) return "Present";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "N/A";
    const year = d.getFullYear();
    return year <= 1970 ? "N/A" : String(year);
  };

  return (
    <section className="resume-section experience-resume-main-div">
      <h3 className="resume-section-heading">Experience</h3>

      {experiences.length === 0 ? (
        <p className="resume-empty-filler">No experience added yet.</p>
      ) : (
        <div className="resume-timeline-list">
          {experiences.map((experience, index) => {
            const start = formatYear(experience.startYear);
            const end = experience.endYear ? formatYear(experience.endYear) : "Present";
            return (
              <div className="resume-entry" key={experience._id || index}>
                <h4 className="resume-entry-title">
                  {experience.designation || "Role"}
                </h4>
                {experience.organisationName && (
                  <p className="resume-entry-subtitle resume-entry-subtitle--accent">
                    {experience.organisationName}
                  </p>
                )}
                <div className="resume-entry-meta">
                  {experience.empType && <span>{experience.empType}</span>}
                  {experience.empType && <span className="resume-meta-dot">•</span>}
                  <span>
                    {start} – {end}
                  </span>
                </div>
                {experience.description && (
                  <p className="resume-entry-desc">{experience.description}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ExperienceResume;
