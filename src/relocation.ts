import { translate } from "./model.ts";
export type Trace = {
  base: number;
  limit: number;
  size: number;
  physical: number;
  addresses: number[];
  seed: number;
};
export const relocation = [
  {
    prompt:
      "For seeds 1, 2 and 3, decide which addresses are valid. Translate each valid address.",
    hint: "An address equal to the limit is already outside the segment.",
    indices: [0, 1, 2],
  },
  {
    prompt:
      "Find the smallest limit that admits all ten original addresses for seed 0.",
    hint: "The segment starts at zero. Compare the largest address with the last byte in the segment.",
    indices: [3],
  },
  {
    prompt:
      "For seed 1 and a limit of 100 bytes, how high can the base be while the entire segment still fits?",
    hint: "The last physical byte has index one less than the size of memory.",
    indices: [4],
  },
  {
    prompt:
      "Repeat the translation experiment with larger virtual and physical memories. Try both sizes.",
    hint: "Use the new base and limit for each run, even when the seed is unchanged.",
    indices: [5, 6, 7, 8, 9, 10],
  },
  {
    prompt:
      "Graph the fraction of valid addresses as the limit grows. Use multiple seeds and explain the relationship.",
    hint: "How many of the possible virtual addresses lie below each limit?",
    indices: [],
  },
];
export function solutions(n: number, t: Trace) {
  if (n === 2) return [Math.max(...t.addresses) + 1];
  if (n === 3) return [t.physical - t.limit];
  return t.addresses.map((v) => translate(t.base, t.limit, v));
}
export function gradeAddress(raw: string, expected: number | null) {
  const v = raw.trim();
  if (!v) return "empty";
  const correct =
    expected === null
      ? /^(fault|invalid|segmentation (fault|violation)|out of bounds)$/i.test(
          v,
        )
      : /^(\d+|0x[\da-f]+)$/i.test(v) && Number(v) === expected;
  return correct ? "correct" : "retry";
}
export function fraction(t: Trace) {
  return t.addresses.filter((v) => v < t.limit).length / t.addresses.length;
}
