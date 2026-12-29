import React from "react";
import "./skillsresume.css";

const SkillsResume = ({ DashboardAdminData }) => {
  const skillDetails = Array.isArray(DashboardAdminData?.skillsDetails)
    ? DashboardAdminData.skillsDetails
    : [];

  const allSkills = [];
  const seen = new Set();
  for (const item of skillDetails) {
    const rawList = String(item?.skills || "").split(",");
    for (const raw of rawList) {
      const clean = raw.trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      allSkills.push(clean);
    }
  }

  return (
    <section className="resume-section skills-resume-main-div">
      <h3 className="resume-section-heading">Skills</h3>

      {allSkills.length === 0 ? (
        <p className="resume-empty-filler">No skills added yet.</p>
      ) : (
        <div className="resume-skills-list">
          {allSkills.map((skill, idx) => (
            <span key={`${skill}-${idx}`} className="resume-skill-chip">
              {skill}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};

export default SkillsResume;
