import { experiments } from "./experiments/index.ts";
type Entry = readonly [number, string, string, string, string];
const originals: Entry[] = [
  [
    4,
    "Process states",
    "Virtualization",
    "Overlap CPU work with I/O and compare switching policies.",
    "cpu-intro",
  ],
  [
    7,
    "CPU scheduling",
    "Virtualization",
    "Compare FIFO, SJF and round robin on a shared timeline.",
    "cpu-sched",
  ],
  [
    15,
    "Address translation",
    "Virtualization",
    "Move a virtual address through base and bounds checks.",
    "vm-mechanism",
  ],
  [
    18,
    "Paging",
    "Virtualization",
    "Split an address into a page number and an offset.",
    "vm-paging",
  ],
  [
    22,
    "Page replacement",
    "Virtualization",
    "Watch FIFO and LRU choose which page to evict.",
    "vm-beyondphys-policy",
  ],
  [
    26,
    "Thread interleaving",
    "Concurrency",
    "Schedule two threads and try to lose an increment.",
    "threads-intro",
  ],
  [
    39,
    "Hard links",
    "Persistence",
    "Remove a filename and trace what happens to the data.",
    "file-intro",
  ],
];
export const book = "https://pages.cs.wisc.edu/~remzi/OSTEP/";

const sources = [
  "dialogue-threeeasy",
  "intro",
  "dialogue-virtualization",
  "cpu-intro",
  "cpu-api",
  "cpu-mechanisms",
  "cpu-sched",
  "cpu-sched-mlfq",
  "cpu-sched-lottery",
  "cpu-sched-multi",
  "cpu-dialogue",
  "dialogue-vm",
  "vm-intro",
  "vm-api",
  "vm-mechanism",
  "vm-segmentation",
  "vm-freespace",
  "vm-paging",
  "vm-tlbs",
  "vm-smalltables",
  "vm-beyondphys",
  "vm-beyondphys-policy",
  "vm-complete",
  "vm-dialogue",
  "dialogue-concurrency",
  "threads-intro",
  "threads-api",
  "threads-locks",
  "threads-locks-usage",
  "threads-cv",
  "threads-sema",
  "threads-bugs",
  "threads-events",
  "threads-dialogue",
  "dialogue-persistence",
  "file-devices",
  "file-disks",
  "file-raid",
  "file-intro",
  "file-implementation",
  "file-ffs",
  "file-journaling",
  "file-lfs",
  "file-ssd",
  "file-integrity",
  "file-dialogue",
  "dialogue-distribution",
  "dist-intro",
  "dist-nfs",
  "dist-afs",
  "dist-dialogue",
  "dialogue-security",
  "security-intro",
  "security-authentication",
  "security-access",
  "security-crypto",
  "security-distributed",
];
function topic(id: number) {
  return id < 25
    ? "Virtualization"
    : id < 35
      ? "Concurrency"
      : id < 47
        ? "Persistence"
        : id < 52
          ? "Distribution"
          : "Security";
}
export const catalog: Entry[] = sources.map((pdf, i) => {
  const id = i + 1,
    lab = experiments[id];
  return (
    originals.find((c) => c[0] === id) ?? [
      id,
      lab.title,
      topic(id),
      lab.description,
      pdf,
    ]
  );
});
