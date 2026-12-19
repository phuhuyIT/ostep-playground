export const policies = ["FIFO", "SJF", "RR"] as const;
export type Policy = (typeof policies)[number];
export function schedule(jobs: number[], policy: Policy, quantum = 1) {
  if (
    !jobs.length ||
    jobs.length > 6 ||
    [...jobs, quantum].some((v) => !Number.isInteger(v) || v < 1 || v > 500)
  )
    throw Error("Use one to six job lengths and a quantum from 1 to 500.");
  const remaining = [...jobs],
    queue = jobs.map((_, i) => i),
    trace: number[] = [];
  if (policy === "SJF") queue.sort((a, b) => jobs[a] - jobs[b]);
  while (queue.length) {
    const i = queue.shift()!;
    const duration =
      policy === "RR" ? Math.min(quantum, remaining[i]) : remaining[i];
    for (let t = 0; t < duration; t++) trace.push(i);
    remaining[i] -= duration;
    if (remaining[i]) queue.push(i);
  }
  return {
    trace,
    metrics: jobs.map((_, i) => [trace.indexOf(i), trace.lastIndexOf(i) + 1]),
  };
}
export function translate(base: number, limit: number, address: number) {
  return address >= 0 && address < limit ? base + address : null;
}
export function interleave(order: string) {
  let shared = 0;
  const pc = [0, 0],
    local = [0, 0];
  return [...order].map((w) => {
    const i = w === "A" ? 0 : 1;
    const op = pc[i]++;
    if (op === 0) local[i] = shared;
    else if (op === 1) local[i]++;
    else if (op === 2) shared = local[i];
    else throw Error("Thread already finished");
    return {
      action: w + " · " + ["load", "add", "store"][op],
      shared,
      a: local[0],
      b: local[1],
    };
  });
}
export function pages(refs: number[], size: number, policy: "FIFO" | "LRU") {
  const frames: number[] = [],
    age: number[] = [];
  let faults = 0;
  return refs.map((page) => {
    const hit = frames.includes(page);
    let evicted;
    if (!hit) {
      faults++;
      if (frames.length === size) {
        evicted = age.shift()!;
        frames[frames.indexOf(evicted)] = page;
      } else frames.push(page);
    }
    if (!hit || policy === "LRU") {
      if (hit) age.splice(age.indexOf(page), 1);
      age.push(page);
    }
    return { page, hit, evicted, faults, frames: [...frames] };
  });
}
export const questions = [
  {
    prompt:
      "Find each job’s first response and turnaround with FIFO and SJF. All three jobs need 200 seconds.",
    jobs: [200, 200, 200],
    hint: "All jobs arrive at zero. Record the start and finish of each job.",
  },
  {
    prompt: "Repeat both calculations for jobs of 100, 200 and 300 seconds.",
    jobs: [100, 200, 300],
    hint: "Does sorting by duration change the input order?",
  },
  {
    prompt:
      "Compare FIFO, SJF and round robin on 100, 200 and 300 seconds. Use a one-second quantum.",
    jobs: [100, 200, 300],
    hint: "For RR, find when the shortest job leaves the rotation. Then alternate the two remaining jobs.",
  },
  {
    prompt:
      "Which workloads give each job the same turnaround under FIFO and SJF?",
    jobs: [5, 2, 3],
    hint: "Try sorting the input. Consider ties.",
    rubric:
      "With simultaneous arrivals and stable ties, nondecreasing lengths preserve the order. An inversion changes at least one finish time.",
  },
  {
    prompt:
      "When do SJF and round robin give the same first response for each job? Consider job order and quantum.",
    jobs: [2, 3, 6],
    hint: "Compare how much CPU time each earlier job gets before the next starts.",
    rubric:
      "Jobs must already be in SJF order. The quantum must cover every job before the last. The final job can be longer because its own run time cannot delay its first start.",
  },
  {
    prompt:
      "Use the simulator to show how increasing job lengths affects SJF response. Record two cases and explain the trend.",
    jobs: [1, 2, 3],
    hint: "Double every duration and compare the first start times.",
    rubric:
      "For [1,2,3] starts are 0,1,3. For [2,4,6] they are 0,2,6. Each start sums earlier durations. Increasing only the longest job leaves starts unchanged.",
  },
  {
    prompt:
      "How does a larger RR quantum affect first response? Derive the worst first response for N jobs.",
    jobs: [4, 6, 8],
    hint: "Count how many slices can occur before the last job first runs.",
    rubric:
      "Each preceding job uses at most q seconds before the last starts. The bound is (N − 1) × q, attained if all earlier jobs last at least q. For fixed lengths the delay grows until those jobs finish within one slice.",
  },
];
export function check(value: string, expected: number) {
  return value.trim() === ""
    ? "empty"
    : Number(value) === expected
      ? "correct"
      : "retry";
}
