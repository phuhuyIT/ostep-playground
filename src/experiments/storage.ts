import { lab, range, type Registry, type Rows } from "./types.ts";
export const storage: Registry = {
  35: lab(
    "Buffered writes",
    "Append bytes into a fixed-size buffer. Count device writes with per-record flushing or one flush at close.",
    [
      ["Records", 1, 16, 9],
      ["Buffer capacity in records", 1, 8, 4],
      ["Flush", ["At close or full", "Every record"], 0],
    ],
    "Operation|Buffered|Device writes",
    "Device writes",
    (n, b, every) => {
      let pending = 0,
        writes = 0;
      const rows: Rows = [];
      for (let i = 1; i <= n; i++) {
        if (++pending === b || every) {
          writes++;
          pending = 0;
        }
        rows.push(["Append " + i, pending, writes]);
      }
      if (pending) writes++;
      rows.push(["Close", 0, writes]);
      return [rows, writes];
    },
  ),
  36: lab(
    "Device completion",
    "Compare polling with an interrupt. Assume each status check or interrupt handler consumes a CPU tick.",
    [
      ["Device ready at", 1, 18, 9],
      ["Mode", ["Poll", "Interrupt"], 0],
      ["Poll interval", 1, 5, 2],
    ],
    "Tick|CPU action|Device",
    "CPU ticks spent checking or handling",
    (ready, irq, period) => {
      const end = irq ? ready : Math.ceil(ready / period) * period;
      let cost = 0;
      const rows = range(end).map((i) => {
        const t = i + 1,
          check = irq ? t === ready : t % period === 0;
        if (check) cost++;
        return [
          t,
          check ? (irq ? "Handle interrupt" : "Read status") : "Other work",
          t >= ready ? "Ready" : "Busy",
        ];
      });
      return [rows, cost];
    },
  ),
  37: lab(
    "Disk head scheduling",
    "Serve cylinders 12, 88, 36, 68 and 5. Compare arrival order with shortest seek and upward LOOK. Ignore rotation.",
    [
      ["Starting cylinder", 0, 99, 45],
      ["Policy", ["Arrival order", "Shortest seek", "LOOK"], 1],
    ],
    "From|To|Distance|Cumulative",
    "Total head travel",
    (head, policy) => {
      let sum = 0;
      const rows: Rows = [],
        queue = [12, 88, 36, 68, 5];
      if (policy === 2)
        queue.sort((a, b) =>
          a >= head ? (b >= head ? a - b : -1) : b >= head ? 1 : b - a,
        );
      while (queue.length) {
        if (policy === 1)
          queue.sort((a, b) => Math.abs(a - head) - Math.abs(b - head));
        const next = queue.shift()!,
          d = Math.abs(next - head);
        sum += d;
        rows.push([head, next, d, sum]);
        head = next;
      }
      return [rows, sum];
    },
  ),
  38: lab(
    "RAID stripe mapping",
    "Map single-block chunks onto disks. RAID 5 rotates parity left and fills data in disk order, skipping parity.",
    [
      ["Disks", 3, 8, 4],
      ["Logical block", 0, 24, 7],
      ["Layout", ["RAID 0", "RAID 4", "RAID 5"], 2],
    ],
    "Block|Stripe|Data disk|Parity disk",
    "Data disk for the final block (zero-based)",
    (n, last, level) => {
      const width = level ? n - 1 : n;
      const rows = range(last + 1).map((b) => {
        const stripe = Math.floor(b / width),
          p = level === 2 ? n - 1 - (stripe % n) : n - 1,
          slot = b % width;
        return [
          b,
          stripe,
          slot + Number(!!level && slot >= p),
          level ? p : "—",
        ];
      });
      return [rows, Number(rows[last][2])];
    },
  ),
  40: lab(
    "Path lookup",
    "Read /course/lab.c in a simple inode filesystem. Compare cold metadata with a cached directory path.",
    [
      ["Cached directories", 0, 2, 0],
      ["File blocks", 1, 6, 3],
    ],
    "Lookup|Source|Disk reads",
    "Total blocks read",
    (cached, n) => {
      let reads = 0;
      const rows = [
        "Root inode",
        "Root data",
        "course inode",
        "course data",
        "lab.c inode",
        ...range(n).map((i) => "Data " + i),
      ].map((name, i) => [
        name,
        i < 2 * cached ? "Cache" : "Disk",
        (reads += Number(i >= 2 * cached)),
      ]);
      return [rows, reads];
    },
  ),
  41: lab(
    "Cylinder groups",
    "Place a directory and its files in a toy FFS layout. Compare local placement with rotating across four groups.",
    [
      ["Files", 2, 12, 6],
      ["Files per group", 3, 8, 4],
      ["Placement", ["Cluster", "Rotate"], 0],
    ],
    "File|Group|Group changes",
    "Group changes during a sequential scan",
    (n, cap, rotate) => {
      let prev = 0,
        jumps = 0;
      const rows = range(n).map((i) => {
        const g = rotate ? i % 4 : Math.floor(i / cap);
        if (g !== prev) jumps++;
        prev = g;
        return [i, g, jumps];
      });
      return [rows, jumps];
    },
  ),
  42: lab(
    "Journal recovery",
    "Allocate a block by updating a bitmap and an inode. Crash at a chosen write boundary, then mount again.",
    [
      ["Protocol", ["Direct writes", "Redo journal"], 1],
      ["Writes before crash", 0, 5, 2],
    ],
    "Event|Bitmap|Inode|Committed",
    "Inconsistent metadata pairs after recovery",
    (log, cut) => {
      let bit = 0,
        inode = 0,
        commit = 0;
      const rows: Rows = [];
      const events = log
        ? ["Log bitmap", "Log inode", "Commit", "Write bitmap", "Write inode"]
        : ["Write bitmap", "Write inode"];
      for (const op of events.slice(0, cut)) {
        if (op === "Commit") commit = 1;
        if (op === "Write bitmap") bit = 1;
        if (op === "Write inode") inode = 1;
        rows.push([op, bit, inode, commit]);
      }
      rows.push(["Crash", bit, inode, commit]);
      if (commit) bit = inode = 1;
      rows.push([commit ? "Replay" : "Mount", bit, inode, commit]);
      return [rows, Number(bit !== inode)];
    },
  ),
  43: lab(
    "Cleaning a log segment",
    "Pack live blocks into a new segment before reclaiming the old one. Assume one read per original block.",
    [
      ["Blocks in segment", 4, 16, 10],
      ["Live percentage", 0, 100, 40],
    ],
    "Operation|Reads|Writes|Net free blocks",
    "Net free blocks after cleaning",
    (n, p) => {
      const live = Math.round((n * p) / 100);
      return [
        [
          ["Scan", n, 0, 0],
          ["Copy live data", n, live, -live],
          ["Free old segment", n, live, n - live],
        ],
        n - live,
      ];
    },
  ),
  44: lab(
    "Flash mapping",
    "Program fresh physical pages in sequence. Overwrite a small set of logical pages and mark old copies stale before garbage collection.",
    [
      ["Logical working set", 1, 8, 3],
      ["Page writes", 1, 16, 8],
    ],
    "Logical|New physical|Invalidated|Stale pages",
    "Stale pages after the last write",
    (size, n) => {
      const last = new Map<number, number>();
      let stale = 0;
      const rows = range(n).map((i) => {
        const key = i % size,
          old = last.get(key);
        last.set(key, i);
        if (old !== undefined) stale++;
        return [key, i, old ?? "—", stale];
      });
      return [rows, stale];
    },
  ),
  45: lab(
    "Detecting storage errors",
    "Compute an 8-bit additive checksum over a four-byte record. Compare it with a read after a single simulated bit flip.",
    [
      ["First byte", 0, 255, 42],
      ["Damaged byte", 0, 3, 1],
      ["Bit", 0, 7, 2],
    ],
    "Offset|Stored|Read|Running sum",
    "Checksum of the read record (0–255)",
    (a, index, bit) => {
      let sum = 0;
      const bytes = [a, 17, 90, 201],
        rows: Rows = bytes.map((v, i) => {
          const read = i === index ? v ^ (1 << bit) : v;
          sum = (sum + read) % 256;
          return [i, v, read, sum];
        });
      rows.push([
        "Verify",
        bytes.reduce((x, y) => x + y) % 256,
        sum,
        "Mismatch",
      ]);
      return [rows, sum];
    },
  ),
  46: lab(
    "Durability and batching",
    "Group updates into transactions. Each group pays one flush delay after its individual writes.",
    [
      ["Updates", 1, 24, 12],
      ["Batch size", 1, 8, 4],
      ["Flush ticks", 1, 10, 5],
    ],
    "Group|Writes|Flush ticks|Elapsed",
    "Elapsed ticks",
    (n, size, cost) => {
      let elapsed = 0;
      const rows = range(Math.ceil(n / size)).map((i) => {
        const count = Math.min(size, n - i * size);
        return [i + 1, count, cost, (elapsed += count + cost)];
      });
      return [rows, elapsed];
    },
  ),
};
