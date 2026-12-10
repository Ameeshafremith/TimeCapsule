import { getCapsuleStatus } from "./capsuleLifecycle.js";
import { memoryDay, MONTHS } from "./timeline.js";
import { validPhoto } from "./photo.js";

export function buildInsights(memories, capsules, now = Date.now()) {
  const today = new Date(now);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - 5 + i, 1);
    return {
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: MONTHS[d.getMonth()].slice(0, 3),
      count: 0,
    };
  });
  const monthMap = new Map(months.map((m) => [m.key, m]));
  const categories = new Map();
  let photos = 0;
  for (const m of memories) {
    const category = m.category || "Other";
    categories.set(category, (categories.get(category) || 0) + 1);
    const month = monthMap.get(memoryDay(m.date)?.slice(0, 7));
    if (month) month.count++;
    if (validPhoto(m.photo)) photos++;
  }
  const status = { locked: 0, available: 0, opened: 0 };
  let nextOpening = null;
  for (const c of capsules) {
    const state = getCapsuleStatus(c, now);
    status[state]++;
    const time = Date.parse(c.openingDate);
    if (
      state === "locked" &&
      Number.isFinite(time) &&
      (nextOpening === null || time < nextOpening)
    )
      nextOpening = time;
  }
  return {
    memories: memories.length,
    capsules: capsules.length,
    photos,
    ...status,
    nextOpening,
    months,
    categories: [...categories]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}
