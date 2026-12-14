const IST_OFFSET_MS = 330 * 60 * 1000; // UTC+05:30 (India Standard Time)
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Extract calendar year, zero-based month, and day in IST (Asia/Kolkata)
 * regardless of the browser's local timezone.
 */
export const getIstDateParts = (dateInput = new Date()) => {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const shifted = new Date(d.getTime() + IST_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
  };
};

/**
 * Format relative calendar day label ("Today", "Yesterday", "2 days ago", ...)
 * strictly using IST calendar days.
 */
export const formatScrapedRelativeIst = (dateInput) => {
  if (!dateInput) return "";
  const itemParts = getIstDateParts(dateInput);
  if (!itemParts) return "";
  const nowParts = getIstDateParts(new Date());

  const todayEpochDay = Math.floor(
    Date.UTC(nowParts.year, nowParts.month, nowParts.day) / DAY_MS
  );
  const itemEpochDay = Math.floor(
    Date.UTC(itemParts.year, itemParts.month, itemParts.day) / DAY_MS
  );
  const diffDays = todayEpochDay - itemEpochDay;

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  const weeks = Math.floor(diffDays / 7);
  if (diffDays < 30) return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;

  const months = Math.floor(diffDays / 30);
  if (diffDays < 365) return months === 1 ? "1 month ago" : `${months} months ago`;

  const years = Math.floor(diffDays / 365);
  return years === 1 ? "1 year ago" : `${years} years ago`;
};

/**
 * Return today's YYYY-MM-DD date string in IST.
 */
export const getTodayIstIso = () => {
  const { year, month, day } = getIstDateParts(new Date());
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

/**
 * Format an existing Date/ISO string as YYYY-MM-DD in IST,
 * or default to `fallbackOffsetDays` (14 days = 2 weeks) ahead in IST.
 */
export const getIstDateInputValue = (dateInput, fallbackOffsetDays = 14) => {
  if (dateInput) {
    const parts = getIstDateParts(dateInput);
    if (parts) {
      return `${parts.year}-${String(parts.month + 1).padStart(2, "0")}-${String(
        parts.day
      ).padStart(2, "0")}`;
    }
  }
  const futureParts = getIstDateParts(new Date(Date.now() + fallbackOffsetDays * DAY_MS));
  return `${futureParts.year}-${String(futureParts.month + 1).padStart(2, "0")}-${String(
    futureParts.day
  ).padStart(2, "0")}`;
};

/**
 * Build ISO UTC timestamps representing 00:00:00.000 IST to 23:59:59.999 IST
 * for today, yesterday, or a custom YYYY-MM-DD IST calendar date.
 */
export const buildIstDateRangeParams = (dateFilter, customDate) => {
  const nowParts = getIstDateParts(new Date());

  const makeIstBounds = (year, month, day) => {
    const startUtcMs = Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS;
    const endUtcMs = Date.UTC(year, month, day, 23, 59, 59, 999) - IST_OFFSET_MS;
    return {
      dateFrom: new Date(startUtcMs).toISOString(),
      dateTo: new Date(endUtcMs).toISOString(),
    };
  };

  if (dateFilter === "today") {
    return makeIstBounds(nowParts.year, nowParts.month, nowParts.day);
  }
  if (dateFilter === "yesterday") {
    return makeIstBounds(nowParts.year, nowParts.month, nowParts.day - 1);
  }
  if (dateFilter === "custom" && customDate && /^\d{4}-\d{2}-\d{2}$/.test(customDate)) {
    const [yy, mm, dd] = customDate.split("-").map(Number);
    return makeIstBounds(yy, mm - 1, dd);
  }
  return {};
};

export const formatCustomChipLabelIst = (customDate) => {
  if (!customDate || !/^\d{4}-\d{2}-\d{2}$/.test(customDate)) return "Pick Date";
  const [yy, mm, dd] = customDate.split("-").map(Number);
  return new Date(Date.UTC(yy, mm - 1, dd, 12, 0, 0)).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  });
};

export const formatIstTimestamp = (dateInput) => {
  if (!dateInput) return "";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "";
  return `${parsed.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })} IST`;
};
