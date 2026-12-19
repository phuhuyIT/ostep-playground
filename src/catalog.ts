export const catalog = [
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
] as const;
export const book = "https://pages.cs.wisc.edu/~remzi/OSTEP/";
