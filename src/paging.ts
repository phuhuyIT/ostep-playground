export const pagingTasks = [
  {
    prompt:
      "How large is each linear page table as the virtual space grows from 1 to 4 MiB?",
    hint: "Count one entry per virtual page, even if the page is invalid.",
    rubric: "",
  },
  {
    prompt:
      "Predict how virtual space and page size affect the table. Test larger pages and explain their tradeoff.",
    hint: "Compare the memory reserved for a one-byte allocation at each page size.",
    rubric:
      "Doubling virtual space doubles the number of entries. Doubling page size halves it. Large pages can waste unused space inside a partially filled page.",
  },
  {
    prompt:
      "Translate five addresses at each allocation percentage. How does the fraction of valid mappings change?",
    hint: "Divide the virtual address by the page size. Use the quotient to index the table and keep the remainder.",
    rubric:
      "Higher allocation usually makes more entries valid. Individual samples vary. Compare the valid-entry count with the number of successful lookups for at least two percentages.",
  },
  {
    prompt:
      "Translate three seeded workloads and explain which memory configurations seem unrealistic.",
    hint: "Compare the page size with the four bytes used for one page table entry.",
    rubric:
      "Eight-byte pages need a four-byte entry for every eight bytes covered. The tiny virtual spaces are illustrative. A 1 MiB page reduces table size but can waste space on small allocations. Relate your judgment to the workload.",
  },
  {
    prompt:
      "Probe the simulator’s input limits. What happens when virtual space exceeds physical memory?",
    hint: "Try equal sizes, then change only one input at a time.",
    rubric:
      "This tool requires physical memory to exceed virtual space. Both sizes must be below 1 GiB and contain whole pages. The virtual space and page size must be powers of two. Real operating systems can use demand paging to support larger virtual spaces.",
  },
];
export function lookup(page: number, frames: (number | null)[], va: number) {
  const vpn = Math.floor(va / page),
    offset = va % page,
    frame = frames[vpn] ?? null;
  return {
    vpn,
    offset,
    frame,
    physical: frame === null ? null : frame * page + offset,
  };
}
export function sizeCheck(virtual: number, physical: number, page: number) {
  if (![virtual, physical, page].every((x) => Number.isSafeInteger(x) && x > 0))
    return "Use positive whole byte counts.";
  if (physical <= virtual)
    return "The tool requires more physical memory than virtual space.";
  if (physical >= 2 ** 30) return "The tool requires sizes below 1 GiB.";
  if (virtual % page || physical % page)
    return "Both spaces must contain whole pages.";
  if (
    !Number.isInteger(Math.log2(virtual)) ||
    !Number.isInteger(Math.log2(page))
  )
    return "Virtual space and page size must be powers of two.";
  return null;
}
