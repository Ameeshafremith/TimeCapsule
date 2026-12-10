import assert from "node:assert/strict";
import fs from "node:fs";
const { reminderPlan } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      fs.readFileSync(new URL("../utils/reminderPlan.js", import.meta.url)),
    ).toString("base64")
);
const now = 1000,
  at = 2000,
  uid = "a";
const c = { id: "x", openingDate: new Date(at).toISOString(), opened: false };
const n = {
  identifier: "n",
  content: { data: { kind: "timecapsule-reminder", uid, capsuleId: "x", at } },
};
assert.deepEqual(reminderPlan([c], [], uid, true, now).create, [
  { capsuleId: "x", at },
]);
assert.deepEqual(reminderPlan([c], [n], uid, true, now), {
  cancel: [],
  create: [],
});
assert.deepEqual(
  reminderPlan([{ ...c, opened: true }], [n], uid, true, now).cancel,
  ["n"],
);
assert.deepEqual(reminderPlan([c], [n], uid, false, now).cancel, ["n"]);
assert.deepEqual(reminderPlan([c], [n], "b", true, now).cancel, ["n"]);
assert.deepEqual(reminderPlan([c], [], uid, true, at).create, []);
assert.deepEqual(
  reminderPlan(
    [],
    [{ identifier: "other", content: { data: {} } }],
    uid,
    true,
    now,
  ).cancel,
  [],
);
console.log("7 reminder plan assertions passed");
