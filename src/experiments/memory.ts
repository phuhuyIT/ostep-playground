import { lab, range, type Registry, type Rows } from "./types.ts";
export const memory: Registry = {
  12: lab(
    "Library sharing",
    "Map identical read-only library pages into separate processes. Keep each process’s data private.",
    [
      ["Processes", 1, 8, 4],
      ["Library pages", 1, 8, 3],
      ["Private pages each", 1, 8, 2],
      ["Library", ["Private copies", "Shared"], 1],
    ],
    "Process|New frames|Frames in use",
    "Total physical frames",
    (n, lib, data, shared) => {
      let frames = 0;
      const rows = range(n).map((i) => {
        const add = data + (shared && i ? 0 : lib);
        frames += add;
        return [i, add, frames];
      });
      return [rows, frames];
    },
  ),
  13: lab(
    "Heap meets stack",
    "Grow a heap upward and a stack downward in a 64 KiB space with 8 KiB reserved for code.",
    [
      ["Heap KiB", 1, 48, 20],
      ["Stack KiB", 1, 32, 16],
    ],
    "Region|Start KiB|End (exclusive)|Status",
    "Unused KiB (0 on collision)",
    (h, s) => [
      [
        ["Code", 0, 8, "Mapped"],
        ["Heap", 8, 8 + h, "Grows up"],
        ["Stack", 64 - s, 64, 8 + h > 64 - s ? "Overlap" : "Grows down"],
      ],
      Math.max(0, 56 - h - s),
    ],
  ),
  14: lab(
    "Allocation lifetimes",
    "Allocate two objects, keep an alias to the first, and inspect its lifetime after free.",
    [
      ["A bytes", 4, 64, 24],
      ["B bytes", 4, 64, 16],
      ["Release", ["Neither", "A", "Both"], 1],
    ],
    "Operation|Alias to A|Live bytes",
    "Bytes still allocated on return",
    (a, b, k) => {
      const rows: Rows = [
        ["Allocate A and alias", "Valid", a],
        ["Allocate B", "Valid", a + b],
      ];
      if (k) rows.push(["Free A", "Dangling", b]);
      if (k === 2) rows.push(["Free B", "Dangling", 0]);
      rows.push([
        "Return, lose pointers",
        "Out of scope",
        k === 2 ? 0 : k ? b : a + b,
      ]);
      return [rows, Number(rows.at(-1)![2])];
    },
  ),
  16: lab(
    "Segment translation",
    "Translate a 6-bit address. The top two bits choose code, heap, an unused slot or a downward-growing stack.",
    [
      ["Virtual address", 0, 63, 60],
      ["Segment length", 1, 16, 10],
    ],
    "Stage|Value|Decision",
    "Physical byte (−1 for fault)",
    (v, l) => {
      const seg = v >> 4,
        o = seg === 3 ? v - 64 : v % 16,
        base = [128, 256, 0, 512][seg],
        ok = seg !== 2 && (seg === 3 ? -o <= l : o < l),
        pa = ok ? base + o : -1;
      return [
        [
          ["Segment", seg, ["Code", "Heap", "Unused", "Stack"][seg]],
          ["Offset", o, ok ? "Within bounds" : "Fault"],
          ["Physical", pa, ok ? "Base " + base + " plus offset" : "No mapping"],
        ],
        pa,
      ];
    },
  ),
  17: lab(
    "Free-list placement",
    "Place requests into holes of 14, 8 and 22 bytes. Compare first, best and worst fit without moving prior allocations.",
    [
      ["First request", 1, 22, 7],
      ["Second request", 1, 22, 14],
      ["Third request", 1, 22, 9],
      ["Policy", ["First fit", "Best fit", "Worst fit"], 0],
    ],
    "Request|Hole|Free bytes by hole|Failures",
    "Failed requests",
    (a, b, c, p) => {
      let failed = 0;
      const holes = [14, 8, 22];
      const rows = [a, b, c].map((size) => {
        const choices = range(3).filter((i) => holes[i] >= size);
        if (p)
          choices.sort((i, j) => (holes[i] - holes[j]) * (p === 1 ? 1 : -1));
        const i = choices[0];
        if (i === undefined) failed++;
        else holes[i] -= size;
        return [
          size,
          i === undefined ? "No fit" : i,
          holes.join(" · "),
          failed,
        ];
      });
      return [rows, failed];
    },
  ),
  19: lab(
    "TLB locality",
    "Walk a cyclic sequence of virtual pages through a fully associative LRU translation cache.",
    [
      ["Pages in loop", 1, 8, 5],
      ["TLB entries", 1, 8, 4],
      ["Passes", 1, 5, 2],
    ],
    "Page|Result|TLB oldest first|Misses",
    "Total TLB misses",
    (pages, slots, n) => {
      let misses = 0;
      const cache: number[] = [];
      const rows = range(pages * n).map((t) => {
        const v = t % pages,
          i = cache.indexOf(v);
        if (i >= 0) cache.splice(i, 1);
        else misses++;
        cache.push(v);
        if (cache.length > slots) cache.shift();
        return [v, i < 0 ? "Miss" : "Hit", cache.join(" "), misses];
      });
      return [rows, misses];
    },
  ),
  20: lab(
    "Two-level page tables",
    "Map a sequence of pages in a 256-page space. Each directory entry points to a 16-entry leaf table.",
    [
      ["Start page", 0, 15, 5],
      ["Stride", 1, 16, 7],
      ["Mappings", 1, 16, 6],
    ],
    "Page|Directory|Leaf slot|Table pages",
    "Table pages including the directory",
    (start, stride, n) => {
      const seen = new Set<number>();
      const rows = range(n).map((i) => {
        const page = start + i * stride;
        seen.add(page >> 4);
        return [page, page >> 4, page % 16, 1 + seen.size];
      });
      return [rows, seen.size + 1];
    },
  ),
  21: lab(
    "Demand paging",
    "Fault in a missing page. Compare replacing a clean frame with writing back a dirty one.",
    [
      ["Victim", ["Clean", "Dirty"], 1],
      ["Read ticks", 1, 20, 8],
      ["Write ticks", 1, 20, 5],
    ],
    "Operation|Cost|Elapsed",
    "Ticks including retry",
    (dirty, r, w) => {
      let total = 0;
      const ops: [string, number][] = [["Fault", 1]];
      if (dirty) ops.push(["Write victim", w]);
      ops.push(["Read page", r], ["Update mapping", 1], ["Retry", 1]);
      const rows = ops.map(([op, cost]) => [op, cost, (total += cost)]);
      return [rows, total];
    },
  ),
  23: lab(
    "Copy on write",
    "Fork a process and let its child modify a prefix of shared pages. Compare eager copying and copy on write.",
    [
      ["Pages", 1, 12, 6],
      ["Pages touched", 0, 12, 2],
      ["Policy", ["Eager", "Copy on write"], 1],
    ],
    "Operation|Shared pages|Frames",
    "Final frame count",
    (n, w, cow) => {
      let count = cow ? n : 2 * n;
      const rows: Rows = [["Fork", cow ? n : 0, count]];
      for (let i = 0; i < Math.min(n, w); i++)
        rows.push(["Write page " + i, cow ? n - i - 1 : 0, (count += cow)]);
      return [rows, count];
    },
  ),
  24: lab(
    "Memory access cost",
    "Account for cache hits, page walks and faults over 100 accesses. Each hit costs one tick.",
    [
      ["TLB misses", 1, 30, 10],
      ["Faults among misses", 0, 5, 1],
      ["Disk penalty", 10, 200, 60],
    ],
    "Work|Count|Added ticks",
    "Total ticks",
    (m, f, d) => {
      const faults = Math.min(f, m);
      return [
        [
          ["Memory access", 100, 100],
          ["Two-level walks", m, 2 * m],
          ["Page-in", faults, faults * d],
        ],
        100 + 2 * m + faults * d,
      ];
    },
  ),
};
