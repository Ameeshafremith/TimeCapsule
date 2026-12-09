import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const { validPhoto, bytesToBase64 } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      await readFile(new URL("../utils/photo.js", import.meta.url)),
    ).toString("base64")
);
assert(validPhoto({ id: "1234567890123-abc" }));
assert(!validPhoto({ id: "../x" }));
assert(!validPhoto(null));

for (const a of [[], [1], [1, 2], [1, 2, 3], [255, 0, 128, 5]])
  assert.equal(
    bytesToBase64(Uint8Array.from(a)),
    Buffer.from(a).toString("base64"),
  );
console.log("8 photo assertions passed");
const { validImageData } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      await readFile(new URL("../utils/photo.js", import.meta.url)),
    ).toString("base64")
);

assert(validImageData("/9j/AAAA"));
assert(!validImageData("AAAA"));
assert(!validImageData("/9j/" + "A".repeat(614400)));
assert(!validImageData("/9j/!AAA"));

console.log("4 additional size and format assertions passed");
