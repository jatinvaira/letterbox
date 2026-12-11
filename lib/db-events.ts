export const DB_UNAVAILABLE_EVENT = "whisper:db-unavailable";

export function notifyDatabaseUnavailable(reason?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(DB_UNAVAILABLE_EVENT, { detail: { reason } })
  );
}
