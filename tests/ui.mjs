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
assert.equal(w.document.querySelectorAll("article").length, 6);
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
assert.equal(w.document.querySelectorAll(".entry").length, 17);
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
w.close();
