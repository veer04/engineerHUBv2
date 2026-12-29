import React from "react";
import "./achievementsresume.css";

const AchievementsResume = ({ DashboardAdminData }) => {
  const achievements = Array.isArray(DashboardAdminData?.achievementDetails)
    ? DashboardAdminData.achievementDetails
    : [];

  return (
    <section className="resume-section achievements-resume-main">
      <h3 className="resume-section-heading">Achievements</h3>

      {achievements.length === 0 ? (
        <p className="resume-empty-filler">No achievements added yet.</p>
      ) : (
        <div className="resume-timeline-list">
          {achievements.map((achieve, index) => (
            <div className="resume-entry" key={achieve._id || index}>
              <h4 className="resume-entry-title">
                {achieve.achievementName || "Achievement"}
              </h4>
              {achieve.description && (
                <p className="resume-entry-desc">{achieve.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default AchievementsResume;
