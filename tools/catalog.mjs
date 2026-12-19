import { catalog } from "../src/catalog.ts";
import { challenges } from "../src/challenges.ts";
import assert from "node:assert/strict";
assert.equal(catalog.length, 57);
assert.equal(new Set(challenges.map((c) => c.id)).size, challenges.length);
for (const challenge of challenges)
  assert.ok(catalog.some(([id]) => id === challenge.chapter));
console.log(
  JSON.stringify(
    catalog.map(([id, title, , , pdf]) => ({
      id,
      title,
      pdf,
      lab: challenges.find((c) => c.chapter === id)?.id,
    })),
  ),
);
