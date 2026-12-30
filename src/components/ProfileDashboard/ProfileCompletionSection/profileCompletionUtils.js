export const PROFILE_COMPLETION_FIELDS = [
  {
    key: "achievementDetails",
    label: "Achievement",
    anchor: "add-achievements",
    actionLabel: "Add",
  },
  {
    key: "educationDetails",
    label: "Education",
    anchor: "add-education",
    actionLabel: "Add",
  },
  {
    key: "experienceDetails",
    label: "Experience",
    anchor: "add-experience",
    actionLabel: "Add",
  },
  {
    key: "projectDetails",
    label: "Projects",
    anchor: "add-projects",
    actionLabel: "Add",
  },
  {
    key: "licenceDetails",
    label: "Certificate",
    anchor: "add-certifications",
    actionLabel: "Add",
  },
  {
    key: "skillsDetails",
    label: "Skills",
    anchor: "add-skills",
    actionLabel: "Add",
  },
  {
    key: "resume",
    label: "Resume",
    anchor: "upload-resume",
    actionLabel: "Upload",
  },
  {
    key: "socialMediaDetails",
    label: "Social Media",
    anchor: "add-social-links",
    actionLabel: "Add",
  },
];

export const computeProfileCompletion = (statusData) => {
  const safeData =
    statusData && typeof statusData === "object" ? statusData : {};

  let rawTotal = 0;
  const fields = PROFILE_COMPLETION_FIELDS.map((field) => {
    const score = Number(safeData[field.key]) || 0;
    rawTotal += score;
    return {
      ...field,
      score,
      completed: score > 0,
    };
  });

  const percentage = Math.min(100, Math.max(0, rawTotal));
  const formattedPercentage = Number.isInteger(percentage)
    ? `${percentage}%`
    : `${percentage.toFixed(1)}%`;

  return {
    percentage,
    formattedPercentage,
    fields,
    missingFields: fields.filter((field) => !field.completed),
  };
};

export const getCompletionTier = (percentage) => {
  if (percentage > 70) {
    return {
      tier: "high",
      isCompact: true,
      barColor: "#16a34a",
      trackColor: "#dcfce7",
      textColor: "#15803d",
      badgeBg: "#ecfdf5",
      badgeBorder: "#bbf7d0",
    };
  }

  if (percentage >= 50) {
    return {
      tier: "medium",
      isCompact: false,
      barColor: "#eab308",
      trackColor: "#fef9c3",
      textColor: "#854d0e",
      badgeBg: "#fefce8",
      badgeBorder: "#fde047",
    };
  }

  return {
    tier: "low",
    isCompact: false,
    barColor: "#dc2626",
    trackColor: "#fee2e2",
    textColor: "#dc2626",
    badgeBg: "#fef2f2",
    badgeBorder: "#fecaca",
  };
};
