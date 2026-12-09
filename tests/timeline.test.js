import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const { memoryDay, buildTimeline, groupTimeline } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      await readFile(new URL("../utils/timeline.js", import.meta.url)),
    ).toString("base64")
);
assert.equal(memoryDay("29/02/2024"), "2024-02-29");
assert.equal(memoryDay("29/02/2023"), null);
const events = buildTimeline(
  [{ id: "1", date: "01/01/2024", title: "Memory", story: "Story" }],
  [
    {
      id: "1",
      opened: false,
      openingDate: "2025-05-10T12:00:00Z",
      title: "Secret",
      message: "Secret message",
    },
    {
      id: "2",
      opened: true,
      openingDate: "2020-01-01",
      title: "Old",
      message: "Opened",
    },
  ],
);
assert.equal(events.length, 3);
assert.equal(events[0].kind, "scheduled");
assert.ok(!JSON.stringify(events).includes("Secret"));
assert.equal(events[2].day, null);
assert.equal(groupTimeline(events, { year: "2024" }).length, 1);
assert.equal(groupTimeline(events, { kind: "opened" })[0].key, "unknown");
assert.equal(groupTimeline(events, { oldest: true })[0].key, "2024-01");
console.log("8 timeline assertions passed");
