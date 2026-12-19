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

import { fraction, solutions } from "../src/relocation.ts";
const memory = JSON.parse(readFileSync("src/traces.json", "utf8"));
const reference = JSON.parse(readFileSync("tests/relocation.json", "utf8"));
assert.equal(memory.runs.length, 11);
assert.deepEqual(
  memory.runs.map((t) => solutions(1, t)),
  reference.answers,
);
assert.equal(memory.samples.length, 5);
assert.deepEqual(
  memory.samples.map((series) =>
    series.map((trace) => Math.round(fraction(trace) * 100)),
  ),
  reference.sweeps,
);
console.log(
  "11 address traces and 45 valid-address counts matched the relocation tool.",
);
