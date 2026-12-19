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

import { lookup } from "../src/paging.ts";
const paging = JSON.parse(readFileSync("src/paging.json", "utf8"));
const physical = JSON.parse(readFileSync("tests/paging.json", "utf8"));
assert.equal(paging.sizes.length, 5);
for (const s of paging.sizes) assert.equal(s.virtual / s.page, s.entries);
assert.equal(paging.cases.length, 8);
assert.deepEqual(
  paging.cases.map((t) =>
    t.addresses.map((v) => lookup(t.page, t.frames, v).physical),
  ),
  physical,
);
console.log(
  "Five page-table sizes and 40 translations matched the linear paging tool.",
);
import { processTrace, processes, seeds } from "../src/process.ts";
const processCases = JSON.parse(readFileSync("tests/processes.json", "utf8"));
assert.equal(processCases.length, 19);
for (const c of processCases) {
  const t = processTrace(
    c.seed ? seeds[c.seed - 1] : processes[c.q - 1].program,
    c.switch,
    c.immediate,
  );
  assert.deepEqual([t.total, t.cpu, t.io], c.stats);
  assert.deepEqual(t.rows, c.rows);
}
console.log("19 process runs matched every state and utilization count.");
import { drawJobs } from "../src/lottery.ts";
const lottery = JSON.parse(readFileSync("src/lottery.json", "utf8"));
const lotteryFixture = JSON.parse(readFileSync("tests/lottery.json", "utf8"));
const compareLottery = (jobs, draws, q, fixture) => {
  const run = drawJobs(jobs, draws, q);
  assert.deepEqual(run.finish, fixture.finish);
  assert.equal(run.winners, fixture.winners);
};
lottery.small.forEach(({ jobs, draws }, i) =>
  compareLottery(jobs, draws, 1, lotteryFixture.small[i]),
);
for (const fixture of lotteryFixture.checks)
  compareLottery(
    fixture.jobs,
    lottery.trials[fixture.seed],
    fixture.quantum,
    fixture,
  );
console.log("12 lottery simulations matched winners and completion times.");
