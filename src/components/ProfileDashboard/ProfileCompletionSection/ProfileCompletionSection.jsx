import React from "react";
import { useNavigate } from "react-router-dom";
import "./profilecompletionsection.css";
import {
  computeProfileCompletion,
  getCompletionTier,
} from "./profileCompletionUtils";

const MinimalGreenTick = () => (
  <span className="pcs-done-tick" title="Completed" aria-label="Completed">
    <svg
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M2.5 6.2L5 8.7L9.5 3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

const ProfileCompletionSection = ({
  privateDashboardData = "",
  onSelectField,
  isLoading = false,
  className = "",
}) => {
  const navigate = useNavigate();

  const handleFieldAction = (anchor) => {
    if (typeof onSelectField === "function") {
      onSelectField(anchor);
      return;
    }
    navigate(anchor ? `edit-profile#${anchor}` : "edit-profile");
  };

  if (isLoading && !privateDashboardData) {
    return (
      <div className={`pcs-card pcs-skeleton ${className}`.trim()}>
        <div className="pcs-skeleton-line" style={{ width: "48%" }} />
        <div
          className="pcs-skeleton-line"
          style={{ width: "100%", height: 7, marginTop: 12 }}
        />
        <div
          className="pcs-skeleton-line"
          style={{ width: "78%", height: 12, marginTop: 10 }}
        />
      </div>
    );
  }

  const { percentage, formattedPercentage, fields, missingFields } =
    computeProfileCompletion(privateDashboardData);
  const { tier, isCompact } = getCompletionTier(percentage);

  return (
    <div
      className={`pcs-card pcs-tier-${tier} ${
        isCompact ? "is-compact" : "is-open"
      } ${className}`.trim()}
    >
      <div className="pcs-header">
        <div className="pcs-header-copy">
          <h3 className="pcs-title">Profile Completion</h3>
          <p className="pcs-subtitle">Recruiters notice you from 70%</p>
        </div>

        <span className="pcs-pct-badge">{formattedPercentage}</span>
      </div>

      <div
        className="pcs-progress-track"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="pcs-progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {isCompact ? (
        missingFields.length > 0 ? (
          <p className="pcs-compact-note">
            Complete{" "}
            {missingFields.map((field, index) => (
              <React.Fragment key={field.key}>
                {index > 0 ? ", " : ""}
                <button
                  type="button"
                  className="pcs-missing-link"
                  onClick={() => handleFieldAction(field.anchor)}
                >
                  {field.label}
                </button>
              </React.Fragment>
            ))}{" "}
            {missingFields.length === 1 ? "field" : "fields"} to finish your
            profile so you stand out.
          </p>
        ) : (
          <p className="pcs-compact-note">
            All profile sections completed. Your profile stands out to
            recruiters.
          </p>
        )
      ) : (
        <div className="pcs-list">
          {fields.map((field) => (
            <div
              key={field.key}
              className={`pcs-row ${field.completed ? "is-done" : "is-pending"}`}
            >
              <div className="pcs-row-left">
                <span className="pcs-field-name">{field.label}</span>
                <span
                  className={`pcs-field-score ${
                    field.completed ? "is-done" : "is-pending"
                  }`}
                >
                  {field.score}%
                </span>
              </div>

              <div className="pcs-row-right">
                {field.completed ? (
                  <MinimalGreenTick />
                ) : (
                  <button
                    type="button"
                    className="pcs-action-btn"
                    onClick={() => handleFieldAction(field.anchor)}
                  >
                    {field.actionLabel}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfileCompletionSection;
