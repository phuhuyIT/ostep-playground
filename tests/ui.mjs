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
w.close();
