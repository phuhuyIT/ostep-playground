import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
const { window: w } = new JSDOM(readFileSync("dist/preview.html", "utf8"), {
  url: "https://preview.example/",
  runScripts: "dangerously",
  beforeParse(window) {
    window.scrollTo = () => {};
  },
});
const el = (s) => w.document.querySelector(s);
const go = async (route) => {
  w.location.hash = route;
  await wait(50);
};
const enter = async (s, value) => {
  const field = el(s);
  Object.getOwnPropertyDescriptor(
    w.HTMLInputElement.prototype,
    "value",
  ).set.call(field, value);
  field.dispatchEvent(new w.Event("input", { bubbles: true }));
  await wait(10);
};
await wait(100);
assert.equal(w.document.querySelectorAll("article").length, 57);
await enter("input", "39");
assert.equal(el("h2").textContent, "Hard links");
el(".mark").click();
await wait(20);
assert.equal(el(".mark").getAttribute("aria-pressed"), "true");
await go("/chapters/7/homework/3");
await enter("td input", "42");
el("section .primary").click();
await wait(20);
assert.match(el("[role=status]").textContent, /needs another/);
el("aside a.primary").click();
await wait(60);
assert.equal(el("aside input").value, "100, 200, 300");
await enter("aside input", "3,2,1");
el(".play button").click();
await wait(10);
assert.equal(el(".trace .job").textContent, "J00");
el("aside a.primary").click();
await wait(50);
assert.equal(el("td input").value, "42");
for (const i of [15, 18, 22, 26]) {
  await go("/chapters/" + i + "/sim");
  el(".play button").click();
  await wait(20);
  assert.equal(el("input[type=range]").value, "1");
}
await go("/chapters/39/sim");
el("aside button").click();
await wait(20);
assert.match(el(".steps").textContent, /copy .*Hello/);
el("aside button").click();
await wait(20);
assert.match(el(".steps").textContent, /reclaimed/);
console.log(
  "Preview passed search, bookmarking, homework feedback, replay, draft restoration, stepping and final unlink.",
);
await go("/homework");
assert.equal(w.document.querySelectorAll(".entry").length, 281);
await go("/chapters/15/homework/1");
assert.match(el(".spread a[href^=https]").href, /vm-mechanism.pdf#page=15/);
await enter("td input", "fault");
el("section .primary").click();
await wait(20);
assert.match(el("[role=status]").textContent, /Row 2 is blank/);
el("[role=status] a").click();
await wait(50);
assert.deepEqual(
  [...w.document.querySelectorAll("aside input")].map((x) => x.value),
  ["261", "13884", "290"],
);
await enter("aside input", "290");
for (let i = 0; i < 2; i++) {
  el(".play button").click();
  await wait(20);
}
assert.match(el(".steps").textContent, /Address fault/);
el("aside a.primary").click();
await wait(50);
assert.equal(el("td input").value, "fault");
for (const [q, expected] of [
  [2, "930"],
  [3, "16284"],
]) {
  await go("/chapters/15/homework/" + q);
  await enter("td input", String(Number(expected) - 1));
  el("section .primary").click();
  await wait(20);
  assert.match(el("[role=status]").textContent, /needs another/);
  await enter("td input", expected);
  el("section .primary").click();
  await wait(20);
  assert.match(el("[role=status]").textContent, /correct/);
}
await go("/chapters/15/homework/4");
el("aside select").value = "10";
el("aside select").dispatchEvent(new w.Event("change", { bubbles: true }));
await wait(20);
assert.match(el("section p").textContent, /16384 virtual bytes/);
await go("/chapters/15/homework/5");
for (const b of [...w.document.querySelectorAll(".seeds button")].slice(0, 2)) {
  b.click();
  await wait(15);
}
assert.equal(w.document.querySelectorAll(".plot circle").length, 9);
assert.equal(el("tbody tr:last-child td:last-child").textContent, "100.0%");
await go("/homework");
await go("/chapters/15/homework/5");
assert.equal(
  w.document.querySelectorAll(".seeds button[aria-pressed=true]").length,
  2,
);
console.log(
  "Chapter 15 homework, replay, registers, larger workloads and saved graph passed.",
);
await go("/chapters/18/homework/1");
for (const [i, v] of ["4096", "8192", "16384"].entries())
  await enter('[aria-label="Answer ' + (i + 1) + '"]', v);
el("section .primary").click();
await wait(25);
assert.match(el("[role=status]").textContent, /correct/);
await go("/chapters/18/homework/2");
assert.equal(el("td input").value, "");
await go("/chapters/18/homework/3");
el("tbody button").click();
await wait(20);
assert.match(el(".steps").textContent, /invalid/);
await go("/chapters/18/homework/4");
assert.equal(el(".steps"), null);
el("tbody button").click();
await wait(20);
assert.match(el(".steps").textContent, /782/);
await go("/chapters/18/homework/5");
assert.match(el(".spread a[href^=https]").href, /#page=15/);
assert.match(el("[role=status]").textContent, /requires more/);
await enter("section input", "16384");
assert.match(el("[role=status]").textContent, /16 entries/);
el("section button").click();
await wait(20);
assert.match(el(".log").textContent, /Accepted/);
console.log(
  "Chapter 18 table sizing, page walks, invalid configurations and evidence log passed.",
);
await go("/chapters/4/homework/3");
await enter("section input", "7");
el("section .primary").click();
await wait(15);
assert.match(el("[role=status]").textContent, /Correct/);
await go("/chapters/4/homework/8");
assert.equal(el("aside input").value, "CII,CCC");
await go("/chapters/5/homework/4");
await enter("section input", "a+b,a+d,a+e");
el("section .primary").click();
await wait(20);
assert.match(el("[role=status]").textContent, /Correct/);
await go("/chapters/6/homework/1");
const loadFile = async (text) => {
  const field = el("input[type=file]");
  Object.defineProperty(field, "files", {
    configurable: true,
    value: [{ size: text.length, text: async () => text }],
  });
  field.dispatchEvent(new w.Event("change", { bubbles: true }));
  await wait(20);
};
const raw = process.env.MEASURE_FILE
  ? readFileSync(process.env.MEASURE_FILE, "utf8")
  : JSON.stringify({
      os: "Linux",
      arch: "test",
      cpu: 0,
      calls: 10,
      rounds: 20,
      samples: [
        [1, 2, 100, 500],
        [2, 1, 103, 610],
        [1, 1, 101, 550],
      ],
    });
await loadFile(raw);
assert.equal(
  w.document.querySelectorAll("meter").length,
  JSON.parse(raw).samples.length,
);
await loadFile('{"bad":1}');
assert.match(el("section [role=alert]").textContent, /Invalid/);
assert.ok(el("meter"));
await go("/chapters/8/sim");
el("aside button").click();
await wait(20);
await enter("aside input", "8");
el(".tools button:last-child").click();
await wait(20);
assert.match(el(".outcome").textContent, /Pinned result/);
for (let n = 1; n <= 57; n++) {
  await go("/chapters/" + n + "/sim");
  assert.ok(el("aside.panel"), String(n));
  assert.ok(el("main .spread a[href^=https]").href.endsWith(".pdf"));
  if (![4, 7, 15, 18, 22, 26, 39].includes(n)) {
    el(".tools button:last-child").click();
    await wait(15);
    assert.ok(el(".outcome"), String(n));
    assert.ok(el("tbody tr"));
  }
}
console.log(
  "All 57 chapter routes, process exercises, measurement import and pinned comparisons passed.",
);
for (const [id, count] of [
  [4, 8],
  [5, 6],
  [6, 1],
  [7, 7],
  [9, 5],
  [15, 5],
  [18, 5],
]) {
  for (let q = 1; q <= count; q++) {
    await go("/chapters/" + id + "/homework/" + q);
    assert.ok(el("section.panel"), id + " Q" + q);
    assert.ok(el("main .spread a[href^=https]").href.includes("#page="));
  }
}
await go("/chapters/9/homework/5");
assert.equal(w.document.querySelectorAll(".plot polyline").length, 2);
await go("/chapters/38/sim");
el(".tools button:last-child").click();
await wait(20);
assert.match(el("caption").textContent, /Stripe placement/);
await go("/");
await enter("input", "ch08");
assert.equal(w.document.querySelectorAll("article").length, 1);
assert.match(el("article h2").textContent, /feedback/);
await enter("input", "mlfq");
assert.equal(w.document.querySelectorAll("article").length, 1);
console.log(
  "Original 37 homework routes, lottery plot, RAID layout and chapter search passed.",
);
await go("/homework");
const routes = Array.from(w.document.querySelectorAll(".entry"), (a) =>
  a.hash.slice(1),
);
assert.equal(new Set(routes).size, 281);
await enter("input[type=search]", "45");
assert.equal(w.document.querySelectorAll(".entry").length, 13);
const ids = new Set();
for (const route of routes) {
  const [, , chapter, , q] = route.split("/");
  if ([4, 6, 7, 9, 15, 18].includes(+chapter) || (+chapter === 5 && +q <= 6))
    continue;
  await go(route);
  const workbook = el(".workbook");
  assert.ok(workbook, route);
  ids.add(workbook.dataset.question);
  assert.ok(el("main .spread a[href^=https]").href.includes("#page="));
  assert.equal(el("select[aria-label=Question]").value, q);
}
assert.equal(ids.size, 244);
const writeAnswer = async (value) => {
  const field = el(".workgrid textarea");
  Object.getOwnPropertyDescriptor(
    w.HTMLTextAreaElement.prototype,
    "value",
  ).set.call(field, value);
  field.dispatchEvent(new w.Event("input", { bubbles: true }));
  await wait(20);
};
await go("/chapters/45/homework/1");
await writeAnswer("prediction");
await go("/chapters/45/homework/code/1");
assert.equal(el(".workbook").dataset.question, "ch45.cod.q01");
assert.equal(el(".workgrid textarea").value, "");
await writeAnswer("int main(void) {}");
await go("/chapters/45/homework/1");
assert.equal(el(".workgrid textarea").value, "prediction");
await go("/chapters/16/homework/2");
await writeAnswer("19 108 20 107");
Array.from(w.document.querySelectorAll("button"))
  .find((b) => b.textContent === "Check numbers")
  .click();
await wait(20);
assert.match(el(".workbook").textContent, /Matches the numeric key/);
console.log(
  "All 244 added routes, search, independent drafts and numeric feedback passed.",
);
w.close();
