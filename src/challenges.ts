import { schedule, translate } from "./model.ts";
import { lookup } from "./paging.ts";
import { scalar } from "./scalar.ts";
export type Challenge = {
  chapter: number;
  id: string;
  entry: "schedule" | "translate" | "paging" | "solve";
  title: string;
  task: string;
  starter: string;
  cases: { name: string; args: number[]; expected: number[] }[];
};
export const challenges: Challenge[] = [
  {
    chapter: 7,
    id: "schedule",
    entry: "schedule",
    title: "Build a round-robin scheduler",
    task: "The starter runs each job to completion. Rotate through unfinished jobs in index order. Give each up to quantum seconds per visit. Call tick(i) once per second. All jobs arrive at zero.",
    starter: `extern void tick(int job);

void schedule(int left[], int count, int quantum) {
    for (int i = 0; i < count; i++) {
        while (left[i] > 0) {
            tick(i);
            left[i]--;
        }
    }
}
`,
    cases: [
      [1, 3, 2, 1],
      [2, 5, 2, 3],
      [4, 1],
      [10, 2, 1, 5],
      [1, 100, 200, 300],
    ].map(([q, ...jobs]) => ({
      name: "Jobs " + jobs.join(", ") + " · q = " + q,
      args: [q, ...jobs],
      expected: schedule(jobs, "RR", q).trace,
    })),
  },
  {
    chapter: 15,
    id: "translate",
    entry: "translate",
    title: "Check an address before translating",
    task: "Return the physical byte address for a valid offset. Return −1 for a negative address or any address outside the segment. The limit is its length in bytes.",
    starter: `int translate(int base, int limit, int address) {
    // Check the segment boundaries first.
    return base + address;
}
`,
    cases: [
      [1000, 100, 100],
      [1000, 100, 99],
      [512, 1, 0],
      [32, 0, 0],
      [1024, 50, -1],
      [13884, 290, 261],
    ].map(([b, l, v]) => ({
      name: "Base " + b + " · limit " + l + " · address " + v,
      args: [b, l, v],
      expected: [translate(b, l, v) ?? -1],
    })),
  },
  {
    chapter: 18,
    id: "paging",
    entry: "paging",
    title: "Rebuild a physical address",
    task: "Given a virtual address, page size and the frame selected by the page table, return the physical address. Preserve the byte offset. A frame of −1 signals an invalid entry and must return −1.",
    starter: `int paging(int address, int pageSize, int frame) {
    // Include the offset and handle invalid entries.
    return frame * pageSize;
}
`,
    cases: [
      [14, 8, 97],
      [20, 8, -1],
      [15, 8, 0],
      [4096, 4096, 5],
      [8191, 4096, 7],
    ].map(([v, s, f]) => {
      const frames = Array(Math.floor(v / s) + 1).fill(f < 0 ? null : f);
      return {
        name: "VA " + v + " · page " + s + " · frame " + f,
        args: [v, s, f],
        expected: [lookup(s, frames, v).physical ?? -1],
      };
    }),
  },
  ...scalar,
];
export function compare(expected: number[], actual: number[]) {
  const count = Math.max(expected.length, actual.length);
  for (let i = 0; i < count; i++) if (expected[i] !== actual[i]) return i;
  return -1;
}
export type ResponseData =
  | { status: "ok"; outputs: number[][]; detail: string }
  | { status: "running" }
  | {
      status: "compile" | "runtime" | "timeout" | "cancelled" | "unavailable";
      detail: string;
    };
export type RequestData = {
  source: string;
  entry: Challenge["entry"];
  inputs: number[][];
};
export function startRun(
  worker: Worker,
  request: RequestData,
  notify: (message: ResponseData) => void,
  timeout = 5000,
) {
  let done = false;
  const finish = (message: ResponseData) => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    worker.terminate();
    notify(message);
  };
  const timer = setTimeout(
    () =>
      finish({
        status: "timeout",
        detail: "Time limit reached. Check your loop conditions.",
      }),
    timeout,
  );
  worker.onmessage = ({ data }: { data: ResponseData }) => {
    if (done) return;
    if (data.status === "running") notify(data);
    else finish(data);
  };
  worker.onerror = () =>
    finish({
      status: "unavailable",
      detail:
        "The compiler worker could not start. Check WebAssembly support and reload.",
    });
  worker.onmessageerror = () =>
    finish({
      status: "unavailable",
      detail: "Could not read the worker result.",
    });
  try {
    worker.postMessage(request);
  } catch {
    finish({ status: "unavailable", detail: "Could not start this run." });
  }
  return () =>
    finish({
      status: "cancelled",
      detail: "Stopped. Your edits are preserved.",
    });
}
