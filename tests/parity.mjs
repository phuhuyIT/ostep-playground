import assert from "node:assert/strict";
import { schedule } from "../src/model.ts";
import { readFileSync } from "node:fs";
const { cases } = JSON.parse(readFileSync("tests/scheduling.json", "utf8"));
assert.equal(cases.length, 30);
for (const { lengths, policy, quantum, metrics, owners } of cases) {
  const got = schedule(lengths, policy, quantum);
  assert.deepEqual(got.metrics, metrics);
  assert.equal(got.trace.join(""), owners);
}
console.log(
  cases.length,
  "scheduling cases matched every tick and both metrics.",
);
