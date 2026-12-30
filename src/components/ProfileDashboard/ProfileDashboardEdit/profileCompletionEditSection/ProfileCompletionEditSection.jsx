import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProfileCompletionSection from "../../ProfileCompletionSection/ProfileCompletionSection";
import "./profileCompletionEditSection.css";

const ProfileCompletionEditSection = ({
  privateDashboardData,
  isLoading = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [location]);

  const handleRedirectAndScroll = (id) => {
    navigate(`#${id}`);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <ProfileCompletionSection
      privateDashboardData={privateDashboardData}
      onSelectField={handleRedirectAndScroll}
      isLoading={isLoading}
      className="profile-completion-edit-card"
    />
  );
};

export default ProfileCompletionEditSection;
