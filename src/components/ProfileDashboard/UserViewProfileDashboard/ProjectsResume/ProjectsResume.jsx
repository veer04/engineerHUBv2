import React from "react";
import "./projectsresume.css";

const ProjectsResume = ({ DashboardAdminData }) => {
  const projects = Array.isArray(DashboardAdminData?.projectDetails)
    ? DashboardAdminData.projectDetails
    : [];

  const formatYear = (dateString) => {
    if (!dateString) return "N/A";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "N/A";
    const year = d.getFullYear();
    return year <= 1970 ? "N/A" : String(year);
  };

  return (
    <section className="resume-section projects-resume-main-div">
      <h3 className="resume-section-heading">Projects</h3>

      {projects.length === 0 ? (
        <p className="resume-empty-filler">No projects added yet.</p>
      ) : (
        <div className="resume-timeline-list">
          {projects.map((project, index) => {
            const start = formatYear(project.startYear);
            const end = formatYear(project.endYear);
            const hasYears = start !== "N/A" || end !== "N/A";
            const hasValidLink =
              typeof project.projectLink === "string" &&
              /^https?:\/\//i.test(project.projectLink.trim());

            return (
              <div className="resume-entry" key={project._id || index}>
                <h4 className="resume-entry-title">
                  {project.projectTitle || "Project"}
                </h4>
                {(hasYears || hasValidLink) && (
                  <div className="resume-entry-meta">
                    {hasYears && (
                      <span>
                        {start} – {end}
                      </span>
                    )}
                    {hasYears && hasValidLink && (
                      <span className="resume-meta-dot">•</span>
                    )}
                    {hasValidLink && (
                      <a
                        href={project.projectLink.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="resume-entry-link"
                      >
                        View Project ↗
                      </a>
                    )}
                  </div>
                )}
                {project.projectDescription && (
                  <p className="resume-entry-desc">
                    {project.projectDescription}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ProjectsResume;
