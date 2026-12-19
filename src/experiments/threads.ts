import { lab, range, type Registry, type Rows } from "./types.ts";
export const threads: Registry = {
  25: lab(
    "Competing withdrawals",
    "Two workers each withdraw from the same balance. Compare overlapping reads with serialized transactions.",
    [
      ["Balance", 40, 100, 80],
      ["Each withdrawal", 1, 20, 10],
      ["Order", ["Overlapping", "Serialized"], 0],
    ],
    "Action|Observed balance|Account",
    "Balance after both stores",
    (b, w, s) => {
      const second = s ? b - w : b;
      return [
        [
          ["A reads", b, b],
          ...(s
            ? [
                ["A writes", b, b - w],
                ["B reads", second, second],
              ]
            : [
                ["B reads", b, b],
                ["A writes", b, b - w],
              ]),
          ["B writes", second, second - w],
        ],
        second - w,
      ];
    },
  ),
  27: lab(
    "Joining workers",
    "Start two independent threads at tick zero. The parent prints completed results at its first opportunity after the chosen joins.",
    [
      ["A finishes", 1, 12, 5],
      ["B finishes", 1, 12, 9],
      ["Parent waits for", ["Neither", "A", "Both"], 1],
    ],
    "Time|A|B|Visible results",
    "Results available at print",
    (a, b, w) => {
      const stop = [0, a, Math.max(a, b)][w];
      const rows = range(stop + 1).map((t) => [
        t,
        t >= a ? "Ready" : "Running",
        t >= b ? "Ready" : "Running",
        Number(t >= a) + Number(t >= b),
      ]);
      return [rows, Number(rows.at(-1)![3])];
    },
  ),
  28: lab(
    "Lock acquisition",
    "Two threads compete for a free lock. Separate the test and store, then compare an atomic test-and-set.",
    [
      ["Operation", ["Load then store", "Atomic test-and-set"], 0],
      ["B attempts", ["Before A stores", "After A stores"], 0],
    ],
    "Action|Lock bit|Inside",
    "Threads simultaneously inside",
    (atomic, late) => {
      const conflict = !atomic && !late;
      const rows: Rows = atomic
        ? [
            ["A exchanges 0 for 1", 1, "A"],
            ["B observes 1", 1, "A"],
          ]
        : [["A reads 0", 0, "—"]];
      if (!atomic) {
        if (conflict) rows.push(["B reads 0", 0, "—"]);
        rows.push(
          ["A stores 1", 1, "A"],
          [
            conflict ? "B stores 1" : "B reads 1",
            1,
            conflict ? "A and B" : "A",
          ],
        );
      }
      return [rows, conflict ? 2 : 1];
    },
  ),
  29: lab(
    "Sharded counters",
    "Accumulate one increment per tick across local counters. Flush to the global counter when a shard reaches its threshold.",
    [
      ["Threads", 1, 5, 3],
      ["Threshold", 1, 8, 4],
      ["Increments", 1, 32, 16],
    ],
    "Thread|Local counts|Global|Unpublished",
    "Unpublished increments",
    (n, k, count) => {
      const local = Array(n).fill(0);
      let global = 0;
      const rows = range(count).map((i) => {
        const j = i % n;
        if (++local[j] === k) {
          global += k;
          local[j] = 0;
        }
        return [j, local.join(" · "), global, i + 1 - global];
      });
      return [rows, count - global];
    },
  ),
  30: lab(
    "Condition variable wakeups",
    "A producer adds one item and signals a waiting consumer. A second consumer may acquire the mutex first.",
    [
      ["Predicate check", ["if", "while"], 0],
      ["Next owner", ["Signaled consumer", "Second consumer"], 1],
    ],
    "Action|Items|Outcome",
    "Invalid removals",
    (loop, race) => {
      const rows: Rows = [
        ["A waits", 0, "Mutex released"],
        ["Producer signals", 1, "A ready"],
      ];
      if (race) rows.push(["B consumes", 0, "A still ready"]);
      rows.push([
        "A acquires mutex",
        race ? 0 : 1,
        race ? (loop ? "Wait again" : "Empty removal") : "Consume item",
      ]);
      return [rows, race && !loop ? 1 : 0];
    },
  ),
  31: lab(
    "Counting semaphore",
    "Start a burst of workers. Each waits for one permit. Release holders one at a time and follow the FIFO wait queue.",
    [
      ["Permits", 1, 5, 2],
      ["Workers", 2, 10, 6],
    ],
    "Event|Running|Waiting|Free permits",
    "Peak queue length",
    (slots, n) => {
      const active: number[] = [],
        queue: number[] = [],
        rows: Rows = [];
      const record = (e: string) =>
        rows.push([
          e,
          active.join(", ") || "—",
          queue.join(", ") || "—",
          slots - active.length,
        ]);
      for (let i = 0; i < n; i++) {
        (active.length < slots ? active : queue).push(i);
        record("Wait " + i);
      }
      const peak = queue.length;
      while (active.length) {
        const i = active.shift();
        if (queue.length) active.push(queue.shift()!);
        record("Post " + i);
      }
      return [rows, peak];
    },
  ),
  32: lab(
    "Deadlock and lock order",
    "Trace two threads that need locks X and Y. Track blocked requests until both finish or neither can move.",
    [
      ["Acquisition order", ["Opposite", "Same"], 0],
      ["First turns", ["Alternate", "A runs first"], 0],
    ],
    "Event|X owner|Y owner|Blocked",
    "Threads deadlocked at the end",
    (same, serial) => {
      const order = [[0, 1], same ? [0, 1] : [1, 0]],
        pc = [0, 0],
        owner = ["—", "—"],
        blocked = new Set<string>(),
        rows: Rows = [];
      for (let turns = 0; turns < 20; turns++) {
        const i = serial && pc[0] < 3 ? 0 : turns % 2,
          id = "AB"[i];
        if (pc[i] === 3) continue;
        const k = order[i][pc[i]];
        let action = "";
        if (pc[i] === 2) {
          owner.fill("—");
          pc[i]++;
          action = "releases both";
          blocked.clear();
        } else if (owner[k] === "—") {
          owner[k] = id;
          pc[i]++;
          action = "takes " + "XY"[k];
          blocked.delete(id);
        } else {
          blocked.add(id);
          action = "waits for " + "XY"[k];
        }
        rows.push([
          id + " " + action,
          ...owner,
          [...blocked].join(", ") || "—",
        ]);
        if (blocked.size === 2 || pc[0] + pc[1] === 6) break;
      }
      return [rows, blocked.size];
    },
  ),
  33: lab(
    "Event loop latency",
    "A request starts a disk read at tick zero. A second request arrives while the first waits. Each callback takes one tick.",
    [
      ["Disk ticks", 2, 12, 6],
      ["Second arrival", 1, 10, 2],
      ["Read", ["Blocking", "Asynchronous"], 1],
    ],
    "Event|Starts|Finishes",
    "Second request latency",
    (d, b, asyncRead) => {
      const early = asyncRead && b < d;
      const start = early ? b : Math.max(b, d + 1);
      const rows: Rows = [
        ["A disk read", 0, d],
        ["A callback", d, d + 1],
        ["B callback", start, start + 1],
      ];
      if (early) rows.push(rows.splice(1, 1)[0]);
      return [rows, start + 1 - b];
    },
  ),
  34: lab(
    "Parallel speedup",
    "Split parallel work evenly across cores and pay a fixed serial cost. Each core can finish one unit per tick.",
    [
      ["Serial work", 1, 16, 4],
      ["Parallel work", 4, 64, 32],
      ["Cores", 1, 8, 4],
    ],
    "Cores|Parallel ticks|Total ticks|Speedup",
    "Total ticks with selected cores",
    (s, p, n) => {
      const rows = range(n).map((i) => {
        const t = Math.ceil(p / (i + 1));
        return [i + 1, t, s + t, ((s + p) / (s + t)).toFixed(2) + "×"];
      });
      return [rows, s + Math.ceil(p / n)];
    },
  ),
};
