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
