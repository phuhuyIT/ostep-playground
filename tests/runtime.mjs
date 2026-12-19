import assert from "node:assert/strict";
import { Worker } from "node:worker_threads";
import { writeFileSync } from "node:fs";
import { workerSource } from "../tools/compiler.mjs";
import { challenges, compare, startRun } from "../src/challenges.ts";
const bridge = `import {parentPort} from 'node:worker_threads'
globalThis.self={postMessage:msg=>parentPort.postMessage(msg)}
parentPort.on('message',data=>self.onmessage({data}))\n`;
writeFileSync(".cache/runtime-test.mjs", bridge + workerSource());
function testRun(lab, source, action = "") {
  return new Promise((resolve, reject) => {
    const node = new Worker(
      new URL("../.cache/runtime-test.mjs", import.meta.url),
    );
    const worker = {
      terminate: () => node.terminate(),
      postMessage: (data) => node.postMessage(data),
    };
    node.on("error", reject);
    node.on("message", (data) => worker.onmessage({ data }));
    const stop = startRun(
      worker,
      { entry: lab.entry, source, inputs: lab.cases.map((c) => c.args) },
      (msg) => {
        if (msg.status === "running") {
          if (action === "cancel") stop();
          return;
        }
        resolve(msg);
      },
      action === "timeout" ? 1000 : 5000,
    );
  });
}
const answers = [
  "extern void tick(int); void schedule(int *a,int n,int q){int done=0;while(done<n){for(int i=0;i<n;i++){if(!a[i])continue;for(int k=0;k<q&&a[i];k++){tick(i); a[i]--;} if(!a[i]) done++;}}}",
  "int translate(int b,int l,int a){return a>=0&&a<l?b+a:-1;}",
  "int paging(int a,int p,int f){return f<0?-1:f*p+a%p;}",
];
const scalarSolutions = {
  ticket: "return c<0||c>=100?-1:c<a?0:c<a+b?1:2;",
  stack: "return c<0&&c>=-b?a+c:-1;",
  tlb: "return !c?0:a<=b?a:a*c;",
  directory:
    "int count=0,last=-1;for(int i=0;i<c;i++){int leaf=(a+i*b)/16;if(leaf!=last)count++;last=leaf;}return count;",
  shards:
    "int t[16]={0};int s=0;for(int i=0;i<c;i++){int j=i%a;if(++t[j]==b){t[j]=0;s+=b;}}return s;",
  speedup: "return a+(b+c-1)/c;",
  seek: "int x=a-b,y=a-c;return (x<0?-x:x)<=(y<0?-y:y)?b:c;",
  stripe: "if(!c)return b%a;int w=a-1,s=b%w,p=w-(b/w)%a;return s+(c==5&&s>=p);",
  sum: "return (a-b+c+256)%256;",
  retry: "return a+1+(c?0:b);",
  quorum: "int min=a<b?a:b,max=a>b?a:b;return c<min?min:c>max?max:c;",
  access: "return ((c?a:b)&2)!=0;",
};
for (const [i, lab] of challenges.entries()) {
  const starter = await testRun(lab, lab.starter);
  assert.equal(starter.status, "ok", starter.detail);
  assert.equal(
    compare(lab.cases[0].expected, starter.outputs[0]),
    i === 0 ? 1 : 0,
  );
  const result = await testRun(
    lab,
    answers[i] ??
      "int solve(int a,int b,int c){" + scalarSolutions[lab.id] + "}",
  );
  assert.equal(result.status, "ok", result.detail);
  assert.deepEqual(
    result.outputs,
    lab.cases.map((c) => c.expected),
  );
  console.log(
    lab.id,
    lab.cases.length,
    "cases passed and starter failed as expected",
  );
}
const [rr, t] = challenges;
const bad = await testRun(t, "int translate( {");
assert.equal(bad.status, "compile");
console.log("Compiler diagnostics", bad.detail.slice(0, 100));
assert.equal(
  (
    await testRun(
      t,
      "extern int outside(void); int translate(int x,int y,int z){return outside();}",
    )
  ).status,
  "compile",
);
assert.equal((await testRun(t, " ".repeat(16385))).status, "compile");
assert.equal(
  (
    await testRun(
      t,
      "int a[2000000]; int translate(int b,int l,int v){return a[v];}",
    )
  ).status,
  "compile",
);
const fresh = await testRun(
  t,
  "int translate(int b,int l,int a){static int i;return ++i;}",
);
assert.deepEqual(
  fresh.outputs,
  t.cases.map(() => [1]),
);
assert.equal(
  (
    await testRun(
      rr,
      "extern void tick(int);void schedule(int *a,int n,int q){for(;;)tick(0);}",
    )
  ).status,
  "runtime",
);
const loop = "int translate(int b,int l,int a){for(;;){}}";
assert.equal((await testRun(t, loop, "cancel")).status, "cancelled");
assert.equal((await testRun(t, loop, "timeout")).status, "timeout");
assert.equal((await testRun(t, answers[1])).status, "ok");
console.log(
  "Imports, source, memory, isolation, output, cancellation, timeout and recovery passed",
);
