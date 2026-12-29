import React from "react";
import "./educationresume.css";

const EducationResume = ({ DashboardAdminData }) => {
  const educations = Array.isArray(DashboardAdminData?.educationDetails)
    ? DashboardAdminData.educationDetails
    : [];

  const formatYear = (dateString) => {
    if (!dateString) return "N/A";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "N/A";
    const year = d.getFullYear();
    return year <= 1970 ? "N/A" : String(year);
  };

  return (
    <section className="resume-section education-resume-main-div">
      <h3 className="resume-section-heading">Education</h3>

      {educations.length === 0 ? (
        <p className="resume-empty-filler">No education added yet.</p>
      ) : (
        <div className="resume-timeline-list">
          {educations.map((education, index) => {
            const start = formatYear(education.startDate);
            const end = formatYear(education.endDate);
            const hasYears = start !== "N/A" || end !== "N/A";
            const hasMarks =
              education.marks !== undefined &&
              education.marks !== null &&
              String(education.marks).trim() !== "" &&
              String(education.marks).trim().toUpperCase() !== "N/A";

            return (
              <div className="resume-entry" key={education._id || index}>
                <h4 className="resume-entry-title">
                  {education.collegeId?.collegeName || "Institution"}
                </h4>
                {education.degree && (
                  <p className="resume-entry-subtitle">{education.degree}</p>
                )}
                {(hasYears || hasMarks) && (
                  <div className="resume-entry-meta">
                    {hasYears && (
                      <span>
                        {start} – {end}
                      </span>
                    )}
                    {hasYears && hasMarks && (
                      <span className="resume-meta-dot">•</span>
                    )}
                    {hasMarks && <span>CGPA / Score: {education.marks}</span>}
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

export default EducationResume;
