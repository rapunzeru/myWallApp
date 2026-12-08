const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatClockTime(date: Date): string {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const suffix = hours >= 12 ? "pm" : "am";
  hours = hours % 12 || 12;
  return `${hours}:${minutes}${suffix}`;
}

/**
 * Formats timestamps in classic 2008 Facebook style:
 * "a few seconds ago", "5 minutes ago", "Yesterday at 4:15pm", "December 8 at 11:20am".
 */
export function formatFacebookTime(
  isoTimestamp: string,
  nowMs: number | null
): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return "just now";
  }

  if (nowMs === null) {
    return `${MONTHS[date.getMonth()]} ${date.getDate()} at ${formatClockTime(date)}`;
  }

  const diffSeconds = Math.max(0, Math.floor((nowMs - date.getTime()) / 1000));

  if (diffSeconds < 15) {
    return "a few seconds ago";
  }
  if (diffSeconds < 60) {
    return `${diffSeconds} seconds ago`;
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes === 1) {
    return "about a minute ago";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes} minutes ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours === 1) {
    return "about an hour ago";
  }
  if (diffHours < 24) {
    return `${diffHours} hours ago`;
  }

  const now = new Date(nowMs);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfPostDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDiff = Math.round((startOfToday - startOfPostDay) / (1000 * 60 * 60 * 24));

  const timeStr = formatClockTime(date);
  if (dayDiff === 1) {
    return `Yesterday at ${timeStr}`;
  }

  const monthName = MONTHS[date.getMonth()];
  if (date.getFullYear() === now.getFullYear()) {
    return `${monthName} ${date.getDate()} at ${timeStr}`;
  }

  return `${monthName} ${date.getDate()}, ${date.getFullYear()} at ${timeStr}`;
}
