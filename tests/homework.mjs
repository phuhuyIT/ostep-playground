import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { parseTasks, sampleRows, difference } from "../src/homework/tasks.ts";
import { readEvidence } from "../src/homework/work.ts";
import { hits, translate } from "../src/homework/trace.ts";
const groups = parseTasks(readFileSync("src/homework/assignments.txt", "utf8"));
const tasks = Object.values(groups).flat();
assert.equal(tasks.length, 244);
assert.equal(new Set(tasks.map((t) => t.id)).size, 244);
assert.deepEqual([0, 19, 20, 107, 108, 127].map(translate), [
  "0",
  "19",
  "F",
  "F",
  "492",
  "511",
]);
assert.throws(() => translate(128));
const stream = [1, 2, 1, 3, 1];
assert.equal(hits(stream, 2, "FIFO").join(""), "MMHMM");
assert.equal(hits(stream, 2, "LRU").join(""), "MMHMH");
assert.equal(hits(stream, 2, "OPT").join(""), "MMHMH");
assert.equal(hits(stream, 2, "MRU").join(""), "MMHMM");
assert.equal(difference("1   2", "1 2"), -1);
assert.equal(difference("1", "1 2"), 1);
assert.equal(sampleRows("x,1\ny,2")[1].value, 2);
for (const bad of ["x,NaN", "x,", "x,1,2", "", ",4"])
  assert.throws(() => sampleRows(bad));
const cwd = mkdtempSync(tmpdir() + "/ostep-capture-");
try {
  const task = tasks[0];
  const script = readFileSync("kits/capture.py", "utf8").replace(
    "QUESTION_ID",
    task.id,
  );
  execFileSync("python3", ["-c", script, "python3", "-c", "print(42)"], {
    cwd,
    stdio: "inherit",
  });
  const json = readFileSync(cwd + "/" + task.id + ".json", "utf8");
  assert.equal(readEvidence(json, task).output, "42\n");
  assert.throws(() => readEvidence(json, tasks[1]));
  assert.throws(() =>
    readEvidence(JSON.stringify({ ...JSON.parse(json), status: 1 }), task),
  );
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
console.log("Workbook inventory, traces, plots and local capture passed.");
const inventory = readFileSync("research/exercises.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
const chapters = JSON.parse(readFileSync("research/chapters.json", "utf8"));
for (const [chapter, group] of Object.entries(groups)) {
  const pdf = chapters.find(
    (c) => c.id === "ch" + chapter.padStart(2, "0"),
  ).pdf;
  for (const [i, t] of group.entries()) {
    const rows = inventory.filter((r) => r.parent === t.id);
    assert.ok(rows.length, t.id);
    for (const row of rows) {
      assert.equal(row.source, pdf + "#page=" + t.page);
      assert.equal(
        row.activity,
        "#/chapters/" +
          chapter +
          "/homework/" +
          (i + 1 + (chapter === "5" ? 6 : 0)),
      );
    }
  }
}
