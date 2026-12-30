import React from "react";
import "./profilecompletionscore.css";
import { getUserRole } from "../../../features/User/UserDetails";
import {
  computeProfileCompletion,
  getCompletionTier,
} from "../../ProfileDashboard/ProfileCompletionSection/profileCompletionUtils";

const ProfileCompletionScoreComp = ({ privateDashboardData }) => {
  const role = getUserRole();
  const { percentage, formattedPercentage } =
    computeProfileCompletion(privateDashboardData);
  const { barColor, trackColor, textColor } = getCompletionTier(percentage);

  return (
    <div className="profile-completion-score-main-div">
      <div className="profile-completion-score-sub-div">
        <div>
          <h3
            style={{
              fontSize: 14,
              fontWeight: 700,
              lineHeight: "20px",
              fontStyle: "normal",
              color: "#002B36",
              marginBottom: 0,
            }}
          >
            {percentage <= 70
              ? "Incomplete Profile"
              : "Congrats! Profile Completed"}
          </h3>

          <h4
            style={{
              fontSize: 13,
              fontWeight: 400,
              lineHeight: "16px",
              fontStyle: "normal",
              color: "#547178",
            }}
          >
            {role === "User"
              ? "Recruiters Notice you from 70%"
              : "Companies Notice you from 70%"}
          </h4>
        </div>

        <div>
          <h4
            style={{
              fontSize: 22,
              fontWeight: 700,
              lineHeight: "20px",
              fontStyle: "normal",
              color: textColor,
              marginBottom: 0,
              textAlign: "center",
              marginTop: 5,
            }}
          >
            {formattedPercentage}
          </h4>
        </div>
      </div>

      <div
        className="progress-container-main"
        style={{ backgroundColor: trackColor }}
      >
        <div
          className="progress-bar-sub"
          style={{
            width: `${percentage}%`,
            backgroundColor: barColor,
          }}
        ></div>
      </div>
    </div>
  );
};

export default ProfileCompletionScoreComp;
