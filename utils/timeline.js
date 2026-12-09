export const MONTHS = [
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
const pad = (n) => String(n).padStart(2, "0");
export function memoryDay(value) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value || "");
  if (!m) return null;
  const [, d, mo, y] = m;
  const date = new Date(Number(y), Number(mo) - 1, Number(d));
  return date.getFullYear() === Number(y) &&
    date.getMonth() === Number(mo) - 1 &&
    date.getDate() === Number(d)
    ? `${y}-${mo}-${d}`
    : null;
}
export function eventDay(value) {
  if (typeof value !== "string" || !value) return null;
  const d = new Date(value);
  return Number.isFinite(d.getTime())
    ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    : null;
}
export function buildTimeline(memories, capsules) {
  const events = memories.map((m) => ({
    key: `memory:${m.id}`,
    kind: "memory",
    day: memoryDay(m.date),
    title: m.title,
    detail: m.story,
    category: m.category,
  }));
  for (const c of capsules) {
    if (c.opened === true)
      events.push({
        key: `capsule:${c.id}`,
        kind: "opened",
        day: eventDay(c.openedAt),
        title: c.title,
        detail: c.message,
      });
    else
      events.push({
        key: `capsule:${c.id}`,
        kind: "scheduled",
        day: eventDay(c.openingDate),
        title: "Scheduled capsule opening",
        detail: "Visit Capsules to manage this event.",
      });
  }
  return events.sort(
    (a, b) =>
      (b.day || "").localeCompare(a.day || "") || a.key.localeCompare(b.key),
  );
}
export function groupTimeline(
  events,
  { year = "all", month = "all", kind = "all", oldest = false } = {},
) {
  const filtered = events.filter(
    (e) =>
      (kind === "all" || e.kind === kind) &&
      (year === "all" || e.day?.slice(0, 4) === year) &&
      (month === "all" || e.day?.slice(5, 7) === month),
  );
  const groups = new Map();
  for (const e of filtered) {
    const key = e.day?.slice(0, 7) || "unknown";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  return [...groups]
    .sort(([a], [b]) =>
      a === "unknown"
        ? 1
        : b === "unknown"
          ? -1
          : oldest
            ? a.localeCompare(b)
            : b.localeCompare(a),
    )
    .map(([key, items]) => ({
      key,
      title:
        key === "unknown"
          ? "Date unavailable"
          : `${MONTHS[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`,
      data: [...items].sort((a, b) =>
        oldest
          ? (a.day || "").localeCompare(b.day || "")
          : (b.day || "").localeCompare(a.day || ""),
      ),
    }));
}
