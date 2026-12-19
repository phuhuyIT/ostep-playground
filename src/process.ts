export const seeds = ["CII,CCC", "IIC,CII", "CIC,IIC"];
export const processes = [
  {
    program: "CCCCC,CCCCC",
    prompt:
      "Predict CPU utilization for two five-instruction CPU workloads. Explain your prediction.",
    reason: "Both jobs stay runnable. No cycle has to wait for the device.",
  },
  {
    program: "CCCC,I",
    prompt:
      "How many ticks do four CPU instructions followed by an I/O job take?",
    reason:
      "The four computations finish before the device request. Its issue, five waits and completion add seven ticks.",
  },
  {
    program: "I,CCCC",
    prompt:
      "Reverse the jobs. Predict the elapsed time and explain any change.",
    reason:
      "The four computations now overlap the five device ticks. Only one CPU tick is idle.",
  },
  {
    program: "I,CCCC",
    prompt:
      "Wait for each process to finish before switching. What happens to the CPU?",
    reason:
      "The CPU stays idle during the device wait even though the second job is ready.",
  },
  {
    program: "I,CCCC",
    prompt:
      "Switch on I/O again. Compare the result with waiting for process exit.",
    reason:
      "The second job runs while the first waits. Compare ticks two through five with Q4.",
  },
  {
    program: "III,CCCCC,CCCCC,CCCCC",
    prompt:
      "Defer the returning I/O process. How well do the CPU and device overlap?",
    reason:
      "After the first I/O completes, the returning process waits for another turn. Later requests then run with little other CPU work left.",
  },
  {
    program: "III,CCCCC,CCCCC,CCCCC",
    prompt:
      "Resume the I/O process immediately. Why can this improve throughput?",
    reason:
      "Issuing the next request earlier overlaps the next device wait with more CPU work.",
  },
  {
    program: seeds[0],
    prompt:
      "Predict the execution trace for each seed. Compare both switch policies and both completion policies.",
    reason:
      "Switching on I/O allows ready work during waits. Immediate completion can interrupt a running process. Compare the first differing row for each pair of policies.",
  },
];
export function processTrace(
  program: string,
  onIO: boolean,
  immediate: boolean,
  delay = 5,
) {
  if (
    !/^[CI]{1,12}(,[CI]{1,12}){0,3}$/.test(program) ||
    !Number.isInteger(delay) ||
    delay < 1 ||
    delay > 10
  )
    throw Error("Use 1–4 comma-separated jobs of 1–12 letters C or I.");
  const jobs = program
    .split(",")
    .map((s) => ({ ops: [...s.replaceAll("I", "ID")], wake: 0 }));
  const rows: string[][] = [];
  let owner = 0,
    cpu = 0,
    io = 0;
  const ready = (i: number) => jobs[i].ops.length && !jobs[i].wake;
  for (let tick = 1; jobs.some((j) => j.ops.length); tick++) {
    for (const [i, j] of jobs.entries())
      if (j.wake === tick) {
        j.wake = 0;
        if (immediate || !onIO || !ready(owner)) owner = i;
      }
    const current = jobs[owner];
    const op = ready(owner) ? current.ops.shift() : undefined;
    const active = jobs.filter((j) => j.wake).length;
    if (active) io++;
    if (op) cpu++;
    rows.push(
      jobs.map((j, i) =>
        i === owner && op
          ? "RUN:" + (op === "C" ? "cpu" : op === "I" ? "io" : "io_done")
          : j.wake
            ? "BLOCKED"
            : j.ops.length
              ? "READY"
              : "DONE",
      ),
    );
    if (op === "I") current.wake = tick + delay + 1;
    if (!current.ops.length || (op === "I" && onIO)) {
      for (let d = 1; d <= jobs.length; d++) {
        const i = (owner + d) % jobs.length;
        if (ready(i)) {
          owner = i;
          break;
        }
      }
    }
  }
  return { rows, cpu, io, total: rows.length };
}
