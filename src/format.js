// Pure formatting helpers. No side effects so they're trivial to unit-test.

/**
 * Turn a number of elapsed seconds into a compact human string.
 * Examples: 45 -> "45s", 200 -> "3m", 5000 -> "1h 23m", 90000 -> "1d 1h".
 *
 * We show at most the two most-significant units so the list stays scannable.
 */
export function formatDuration(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds));

  const days = Math.floor(secs / 86400);
  const hours = Math.floor((secs % 86400) / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const seconds = secs % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}

/**
 * Given a session and the current epoch (seconds), build the label shown in
 * the picker, e.g. "work  (up 3h 12m, 4 windows) [attached]".
 */
export function sessionLabel(session, nowEpochSeconds) {
  const uptime = formatDuration(nowEpochSeconds - session.createdEpoch);
  const windowWord = session.windows === 1 ? "window" : "windows";
  const attached = session.attached ? " [attached]" : "";
  return `${session.name}  (up ${uptime}, ${session.windows} ${windowWord})${attached}`;
}
