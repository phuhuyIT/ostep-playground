import { test } from "node:test";
import assert from "node:assert/strict";
import { schedule, translate, interleave, pages, check } from "../src/model.ts";
test("RR first pass, completion and assignment", () => {
  const run = schedule([3, 2, 1], "RR");
  assert.deepEqual(run.trace, [0, 1, 2, 0, 1, 0]);
  assert.deepEqual(run.metrics, [
    [0, 6],
    [1, 5],
    [2, 3],
  ]);
  assert.deepEqual(schedule([100, 200, 300], "RR").metrics, [
    [0, 298],
    [1, 499],
    [2, 600],
  ]);
});
test("nonpreemptive order, stable ties, limits", () => {
  assert.deepEqual(schedule([2, 1, 1], "SJF").trace, [1, 2, 0, 0]);
  assert.deepEqual(schedule([2, 1, 1], "RR", 2), schedule([2, 1, 1], "FIFO"));
  for (const x of [0, 501, NaN, 1.4]) assert.throws(() => schedule([x], "RR"));
});
test("bound and interleavings", () => {
  assert.equal(translate(1000, 100, 99), 1099);
  assert.equal(translate(1000, 100, 100), null);
  assert.equal(interleave("ABABAB").at(-1).shared, 1);
  assert.equal(interleave("AAABBB").at(-1).shared, 2);
});
test("reuse changes LRU victim only", () => {
  for (const policy of ["FIFO", "LRU"]) {
    const result = pages([1, 2, 1, 3], 2, policy).at(-1);
    assert.equal(result.evicted, policy === "FIFO" ? 1 : 2);
    assert.equal(result.faults, 3);
  }
});
test("grade explicit zero, alternate and blank", () => {
  assert.deepEqual(
    ["", "0", "0.0", "1"].map((s) => check(s, 0)),
    ["empty", "correct", "correct", "retry"],
  );
});
test("response bound and conservation across job combinations", () => {
  for (const a of [1, 2, 5])
    for (const b of [1, 2, 5])
      for (const c of [1, 2, 5])
        for (const q of [1, 2, 4, 8]) {
          const { metrics, trace } = schedule([a, b, c], "RR", q);
          assert.equal(metrics[2][0], Math.min(a, q) + Math.min(b, q));
          assert.ok(metrics[2][0] <= 2 * q);
          assert.deepEqual(
            [0, 1, 2].map((i) => trace.filter((j) => j === i).length),
            [a, b, c],
          );
        }
});
import { gradeAddress, solutions } from "../src/relocation.ts";
test("address answers distinguish zero, missing values, faults and hexadecimal", () => {
  for (const value of ["fault", "INVALID", " segmentation violation "])
    assert.equal(gradeAddress(value, null), "correct");
  for (const value of ["0x3741", "14145"])
    assert.equal(gradeAddress(value, 14145), "correct");
  assert.equal(gradeAddress("  ", 0), "empty");
  for (const value of ["0", "invalid!", "0x", "-1"])
    assert.equal(gradeAddress(value, null), "retry");
  assert.equal(gradeAddress("0", 0), "correct");
});
test("minimum limit and maximum base use exclusive endpoints", () => {
  const trace = { addresses: [3, 929, 516], limit: 100, physical: 16384 };
  assert.deepEqual(solutions(2, trace), [930]);
  assert.deepEqual(solutions(3, trace), [16284]);
});

import { lookup, sizeCheck } from "../src/paging.ts";
test("linear paging preserves offsets, including frame zero", () => {
  assert.deepEqual(lookup(8, [null, 0], 15), {
    vpn: 1,
    offset: 7,
    frame: 0,
    physical: 7,
  });
  assert.equal(lookup(8, [null, 0], 7).physical, null);
  assert.equal(lookup(8, [null, 0], 16).physical, null);
});
test("size checks apply simulator rules without allocating a page table", () => {
  assert.equal(sizeCheck(16384, 32768, 1024), null);
  assert.equal(sizeCheck(1024, 3072, 1024), null);
  for (const args of [
    [0, 1, 1],
    [32, 32, 8],
    [32, 16, 8],
    [32, 65, 8],
    [32, 64, 0],
    [48, 64, 8],
    [32, 2 ** 30, 8],
  ])
    assert.ok(sizeCheck(...args));
});
import { experiments } from "../src/experiments/index.ts";
import { processTrace } from "../src/process.ts";
test("all chapter experiments give finite deterministic traces at input boundaries", () => {
  assert.equal(Object.keys(experiments).length, 50);
  for (const [id, lab] of Object.entries(experiments)) {
    const defaults = lab.fields.map((f) => f.at(-1));
    const samples = [defaults];
    for (const [i, field] of lab.fields.entries()) {
      const lo = Array.isArray(field[1]) ? 0 : field[1],
        hi = Array.isArray(field[1]) ? field[1].length - 1 : field[2];
      for (let v = lo; v <= hi; v++)
        samples.push(defaults.map((x, j) => (j === i ? v : x)));
    }
    for (const values of samples) {
      const [rows, answer] = lab.simulate(...values);
      assert.ok(rows.length && Number.isFinite(answer), id);
      assert.deepEqual(lab.simulate(...values), [rows, answer], id);
      for (const row of rows) {
        assert.equal(row.length, lab.columns.length, id);
        assert.ok(
          row.every((v) =>
            typeof v === "string" ? v.length : Number.isFinite(v),
          ),
          id,
        );
      }
    }
  }
});
test("hand-worked chapter experiments include edge cases", () => {
  const result = (id, ...args) => experiments[id].simulate(...args)[1];
  assert.equal(result(5, 3, 0, 0), 8);
  assert.equal(result(8, 10, 4, 1, 0), 11);
  assert.equal(result(10, 6, 4, 2, 1, 1), 7);
  assert.equal(result(16, 63, 1), 511);
  assert.equal(result(16, 62, 1), -1);
  assert.equal(result(19, 4, 4, 3), 4);
  assert.equal(result(20, 0, 16, 16), 17);
  assert.equal(result(28, 0, 0), 2);
  assert.equal(result(32, 0, 0), 2);
  assert.equal(result(32, 1, 0), 0);
  assert.equal(result(37, 45, 0), 33 + 76 + 52 + 32 + 63);
  assert.equal(result(38, 4, 3, 2), 0);
  assert.equal(result(42, 0, 1), 1);
  assert.equal(result(42, 1, 4), 0);
  assert.equal(result(48, 1, 1, 3), 11);
  assert.equal(result(49, 4, 2), 2);
  assert.equal(result(55, 1, 0, 1), 1);
});
test("process parser and overlap", () => {
  assert.throws(() => processTrace("CI,foo", true, false));
  assert.equal(processTrace("I,CCCC", true, false).total, 7);
  assert.equal(processTrace("I,CCCC", false, false).total, 11);
});
import { buildTree, edges } from "../src/fork.ts";
import { parseSamples } from "../src/measure.ts";
test("orphan adoption and invalid fork sequences", () => {
  const ops = ["a+b", "b+c", "c+d", "c+e", "c-"];
  assert.equal(edges(buildTree(ops)), "a+b,a+d,a+e");
  assert.equal(edges(buildTree(ops, true)), "a+b,b+d,b+e");
  for (const actions of [["a-"], ["a+b", "a+b"], ["x+y"]])
    assert.throws(() => buildTree(actions));
});
test("measurement parser rejects malformed samples and missing environment", () => {
  for (const raw of [
    "{}",
    "[]",
    "null",
    "not-json",
    JSON.stringify({
      cpu: 1,
      os: "a",
      arch: "b",
      calls: 1,
      rounds: 2,
      samples: [
        [0, 1, -1, 2],
        [1, 1, 1, 1],
        [1, 1, 1, 1],
      ],
    }),
  ])
    assert.throws(() => parseSamples(raw));
});
