import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { Worker } from "node:worker_threads";
import { setTimeout as wait } from "node:timers/promises";
import { workerSource } from "../tools/compiler.mjs";

const local = readFileSync("local-preview/index.html", "utf8");
assert.ok(
  !readFileSync("dist/preview.html", "utf8").includes('id="offline-compiler"'),
);
let active = 0;
const { window: w } = new JSDOM(local, {
  url: "file:///local-preview/index.html",
  runScripts: "dangerously",
  beforeParse(w) {
    w.scrollTo = () => {};
    w.Blob = Blob;
    w.URL.createObjectURL = (blob) => blob;
    w.URL.revokeObjectURL = () => {};
    w.Worker = class {
      constructor(blob) {
        this.ready = blob.text().then((text) => {
          assert.equal(text, workerSource());
          const bridge = `import {parentPort} from 'node:worker_threads'
  globalThis.importScripts=()=>{}
  globalThis.self={location:{href:'blob:null/test'},postMessage:msg=>parentPort.postMessage(msg)}
  parentPort.on('message',data=>self.onmessage({data}))\n`;
          writeFileSync(".cache/preview-test.mjs", bridge + text);
          const node = new Worker(
            new URL("../.cache/preview-test.mjs", import.meta.url),
          );
          active++;
          node.on("message", (data) => this.onmessage({ data }));
          node.on("error", (error) => {
            throw error;
          });
          return node;
        });
      }
      postMessage(data) {
        this.ready.then((node) => node.postMessage(data));
      }
      terminate() {
        this.ready.then((node) => {
          active--;
          node.terminate();
        });
      }
    };
  },
});
const el = (s) => w.document.querySelector(s);
async function until(condition) {
  for (let n = 0; n < 150; n++) {
    if (condition()) return;
    await wait(30);
  }
  assert.fail(
    "Unexpected editor state: " + el("main")?.textContent.slice(-500),
  );
}
function edit(source) {
  const field = el("textarea");
  Object.getOwnPropertyDescriptor(
    w.HTMLTextAreaElement.prototype,
    "value",
  ).set.call(field, source);
  field.dispatchEvent(new w.Event("input", { bubbles: true }));
}
await until(() => el('nav a[href="#/projects"]'));
assert.equal(active, 0);
w.location.hash = "/projects/schedule";
await until(() => el("textarea"));
el(".tools button").click();
await until(() => el(".results").textContent.includes("Tick 1"));
el(".case a").click();
await until(() => el(".trace"));
assert.equal(el('input[type="range"]').value, "2");
el("aside a.primary").click();
await until(() => el("textarea"));
w.location.hash = "/projects/translate";
await until(() => el("textarea")?.value.startsWith("int translate"));
edit("int translate(int a,int b,int c){\n return ; invalid token;\n}");
await wait(25);
el(".tools button").click();
await until(() => el(".results").textContent.includes("Compilation failed"));
el(".results button").click();
assert.equal(
  el("textarea").selectionStart,
  el("textarea").value.indexOf("\n") + 1,
);
const good = "int translate(int b,int l,int v){return v>=0&&v<l?b+v:-1;}";
edit(good);
await wait(25);
el(".tools button:nth-child(2)").click();
await until(() => w.document.querySelectorAll(".case").length === 6);
assert.doesNotMatch(el(".results").textContent, /Retry/);
w.location.hash = "/projects";
await until(() => el(".entry"));
w.location.hash = "/projects/translate";
await until(() => el("textarea"));
assert.equal(el("textarea").value, good);
edit("int translate(int a,int b,int c){while(1){}}");
await wait(25);
el(".tools button").click();
await until(() => el(".results").textContent.includes("Running"));
el(".tools button:last-child").click();
await until(
  () => el(".results").textContent.includes("Cancelled") && active === 0,
);
w.location.hash = "/projects";
await until(() => el(".entry"));
assert.equal(w.document.querySelectorAll(".entry").length, 15);
w.location.hash = "/chapters/38/sim";
await until(() => el('a[href="#/projects/stripe"]') && el(".tabs"));
el('.tabs a[href="#/projects/stripe"]').click();
await until(() => el("textarea")?.value.startsWith("int solve"));
el(".tools button").click();
await until(() => el(".results").textContent.includes("Retry"));
w.close();
console.log(
  "Local preview compiled real C through the editor, highlighted errors, graded all tests, restored the draft and stopped the worker.",
);
