import React from "react";
import "./userprofileaboutdesc.css";

const UserProfileAboutDesc = ({ DashboardAdminData }) => {
  const bio = (DashboardAdminData?.bio || DashboardAdminData?.aboutMe || "").trim();

  return (
    <section className="resume-section user-profile-about-main-div">
      <h3 className="resume-section-heading">Summary</h3>
      {bio ? (
        <p className="resume-body-text">{bio}</p>
      ) : (
        <p className="resume-empty-filler">No summary added yet.</p>
      )}
    </section>
  );
};

export default UserProfileAboutDesc;
