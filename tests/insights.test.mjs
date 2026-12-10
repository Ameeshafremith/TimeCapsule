import test from "node:test";
import assert from "node:assert/strict";
import { buildInsights } from "../utils/insights.js";
const now = new Date(2026, 0, 15).getTime();
test("empty vault and six months across year boundary", () => {
  const d = buildInsights([], [], now);
  assert.equal(d.memories, 0);
  assert.equal(d.nextOpening, null);
  assert.deepEqual(
    d.months.map((m) => m.key),
    ["2025-08", "2025-09", "2025-10", "2025-11", "2025-12", "2026-01"],
  );
});
test("categories, photo references and memory dates", () => {
  const d = buildInsights(
    [
      {
        category: "Family",
        date: "01/01/2026",
        photo: { id: "1234567890123-abc" },
      },
      { category: "Family", date: "01/12/2025" },
      { category: "Travel", date: "01/01/2024" },
    ],
    [],
    now,
  );
  assert.equal(d.photos, 1);
  assert.deepEqual(d.categories, [
    { name: "Family", count: 2 },
    { name: "Travel", count: 1 },
  ]);
  assert.equal(d.months[5].count, 1);
  assert.equal(d.months[4].count, 1);
});
test("capsule lifecycle, exact boundary, earliest future opening and privacy", () => {
  const c = (t, opened = false) => ({
    openingDate: new Date(t).toISOString(),
    opened,
    title: "secret",
    message: "secret",
  });
  const d = buildInsights(
    [],
    [c(now), c(now + 1000), c(now + 500), c(now - 1, true)],
    now,
  );
  assert.deepEqual([d.locked, d.available, d.opened], [2, 1, 1]);
  assert.equal(d.nextOpening, now + 500);
  assert.ok(!JSON.stringify(d).includes("secret"));
});
test("recalculation after deletion and time passes", () => {
  const c = { openingDate: new Date(now + 1).toISOString() };
  assert.equal(buildInsights([], [c], now).locked, 1);
  assert.equal(buildInsights([], [c], now + 1).available, 1);
  assert.equal(buildInsights([], [], now + 1).capsules, 0);
});
