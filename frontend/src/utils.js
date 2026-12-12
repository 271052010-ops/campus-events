export const CATEGORIES = [
  { value: "social", label: "Social" },
  { value: "academic", label: "Academic" },
  { value: "sports", label: "Sports" },
  { value: "music", label: "Music" },
  { value: "career", label: "Career" },
  { value: "other", label: "Other" },
];

export function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:MM" in local time
export function toInputDate(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}
