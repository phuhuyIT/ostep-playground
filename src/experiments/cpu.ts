import { lab, range, type Registry, type Rows } from "./types.ts";
export const cpu: Registry = {
  1: lab(
    "Surviving a restart",
    "Write numbered records, flush selected batches, then cut power. Which records survive?",
    [
      ["Writes", 1, 12, 7],
      ["Flush every N writes", 1, 6, 3],
    ],
    "Event|Buffered|Durable",
    "Records left after restart",
    (n, k) => {
      const rows: Rows = [];
      let saved = 0;
      for (let i = 1; i <= n; i++) {
        rows.push(["Write " + i, i - saved, saved]);
        if (i % k === 0) {
          saved = i;
          rows.push(["Flush", 0, saved]);
        }
      }
      rows.push(["Power loss", 0, saved]);
      return [rows, saved];
    },
  ),
  2: lab(
    "Private address spaces",
    "Two programs use the same virtual byte. Move the second program and compare the physical locations.",
    [
      ["Virtual byte", 0, 63, 24],
      ["Second base", 128, 256, 192],
    ],
    "Process|Base|Physical byte",
    "Distance between physical bytes",
    (v, b) => [
      [
        ["A", 64, 64 + v],
        ["B", b, b + v],
      ],
      b - 64,
    ],
  ),
  3: lab(
    "Sharing a CPU",
    "Give three always-ready jobs equal turns. Inspect which job gets the last partial slice.",
    [
      ["Quantum", 1, 6, 2],
      ["Ticks", 4, 24, 11],
    ],
    "Owner|A ticks|B ticks|C ticks",
    "Ticks received by job A",
    (q, n) => {
      const totals = [0, 0, 0];
      const rows = range(n).map((t) => {
        const i = Math.floor(t / q) % 3;
        totals[i]++;
        return ["ABC"[i], ...totals];
      });
      return [rows, totals[0]];
    },
  ),
  5: lab(
    "Fork and wait",
    "Follow a process tree through successful forks. Compare a parent-only loop with one where every child continues.",
    [
      ["Fork rounds", 1, 5, 3],
      ["Who forks", ["Every process", "Only PID 1"], 0],
      ["Parent waits", ["No", "For direct children"], 1],
    ],
    "Event|Parent|Child|Live processes",
    "Peak number of processes",
    (rounds, parent, wait) => {
      let live = 1;
      const rows: Rows = [];
      const children: number[] = [];
      for (let r = 1; r <= rounds; r++) {
        const count = parent ? 1 : live;
        for (let i = 1; i <= count; i++) {
          live++;
          rows.push(["fork · round " + r, i, live, live]);
          if (i === 1) children.push(live);
        }
      }
      const peak = live;
      if (wait)
        for (const child of children) {
          rows.push(
            ["Child exits", 1, child, --live],
            ["wait returns", 1, child, live],
          );
        }
      else rows.push(["Parent exits", "PID 1", "Reparent children", live - 1]);
      return [rows, peak];
    },
  ),
  6: lab(
    "Traps and timer interrupts",
    "Step from user code into kernel handlers. Compare a system call with a timer-driven context switch.",
    [
      ["User instructions", 3, 20, 9],
      ["Timer interval", 2, 8, 4],
      ["System call at instruction", 1, 3, 2],
    ],
    "Event|Mode|Current process|Switches",
    "Context switches after the last instruction",
    (n, t, call) => {
      let p = 0,
        s = 0;
      const rows: Rows = [];
      for (let i = 1; i <= n; i++) {
        rows.push(["Instruction " + i, "User", p, s]);
        if (i === call)
          rows.push(["System call", "Kernel", p, s], ["Return", "User", p, s]);
        if (i % t === 0) {
          rows.push(["Timer trap", "Kernel", p, s]);
          p = 1 - p;
          rows.push(["Restore registers", "Kernel", p, ++s]);
        }
      }
      return [rows, s];
    },
  ),
  8: lab(
    "Multilevel feedback queues",
    "Run two CPU-bound jobs in three queues. Each exhausted slice demotes a job. A boost restores both priorities.",
    [
      ["A ticks", 1, 14, 10],
      ["B ticks", 1, 12, 4],
      ["Top slice", 1, 4, 1],
      ["Boost interval (0 off)", 0, 15, 8],
    ],
    "Time|Job|Queue|Action|Left A / B",
    "Completion time of B",
    (a, b, q, boost) => {
      const left = [a, b],
        queues = [[0, 1], [] as number[], [] as number[]],
        rows: Rows = [];
      let time = 0,
        finish = 0;
      while (left[0] + left[1]) {
        const level = queues.findIndex((x) => x.length > 0),
          job = queues[level].shift()!;
        const start = time;
        const delta = Math.min(
          left[job],
          q * 2 ** level,
          boost ? boost - (time % boost) : Infinity,
        );
        time += delta;
        left[job] -= delta;
        if (left[job]) queues[Math.min(2, level + 1)].push(job);
        else if (job === 1) finish = time;
        let action = left[job] ? (level < 2 ? "Demote" : "Rotate") : "Done";
        if (boost && time % boost === 0 && left[0] + left[1]) {
          queues[0].push(...queues[1].splice(0), ...queues[2].splice(0));
          action += " · boost";
        }
        rows.push([
          start + "–" + time,
          "AB"[job],
          ["High", "Middle", "Low"][level],
          action,
          left.join(" / "),
        ]);
      }
      return [rows, finish];
    },
  ),
  9: lab(
    "Lottery scheduling",
    "Draw a winning ticket from a pool of 100. Hold the seed fixed to compare ticket shares on the same draws.",
    [
      ["Tickets for A", 1, 99, 60],
      ["Draws", 5, 60, 20],
      ["Seed", 1, 100, 7],
    ],
    "Ticket (0–99)|Winner|A wins|B wins",
    "Winning draws for A",
    (tickets, n, seed) => {
      let wins = 0;
      const rows = range(n).map((i) => {
        seed = (seed * 16807) % 2147483647;
        const draw = Math.floor((seed * 100) / 2147483647);
        if (draw < tickets) wins++;
        return [draw, draw < tickets ? "A" : "B", wins, i + 1 - wins];
      });
      return [rows, wins];
    },
  ),
  10: lab(
    "Two-core load balancing",
    "Two local queues contain jobs A, B and C. Let an idle core steal a waiting job and pay a migration cost.",
    [
      ["A ticks", 1, 10, 6],
      ["B ticks", 1, 10, 4],
      ["C ticks", 1, 10, 2],
      ["Stealing", ["Disabled", "Enabled"], 1],
      ["Cold-cache ticks", 0, 5, 1],
    ],
    "Core 0|Core 1|B remaining",
    "Ticks until both cores finish",
    (a, b, c, steal, cost) => {
      const move = !!steal && c < a,
        n = move ? Math.max(a, c + cost + b) : Math.max(a + b, c);
      const start = move ? c + cost : a;
      return [
        range(n).map((t) => [
          t < a ? "A" : !move && t < start + b ? "B" : "Idle",
          t < c
            ? "C"
            : !move
              ? "Idle"
              : t < start
                ? "Warm cache"
                : t < start + b
                  ? "B"
                  : "Idle",
          Math.max(0, b - Math.max(0, t + 1 - start)),
        ]),
        n,
      ];
    },
  ),
  11: lab(
    "The price of preemption",
    "Divide one CPU between two long jobs. Charge overhead only when changing owners.",
    [
      ["Useful ticks", 4, 30, 16],
      ["Quantum", 1, 10, 3],
      ["Switch cost", 0, 4, 1],
    ],
    "Owner|Useful ticks|Switch cost|Elapsed",
    "Total elapsed ticks",
    (n, q, c) => {
      let total = 0;
      const rows = range(Math.ceil(n / q)).map((i) => {
        const d = Math.min(q, n - i * q);
        total += d + (i ? c : 0);
        return ["AB"[i % 2], d, i ? c : 0, total];
      });
      return [rows, total];
    },
  ),
};
