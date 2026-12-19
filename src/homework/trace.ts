// First draws of floor(random.Random(seed).random() * range), seeds 0–2.
export const segments = [
  [108, 97, 53, 33, 65],
  [17, 108, 97, 32, 63],
  [122, 121, 7, 10, 106],
];
export const pages = [
  [8, 7, 4, 2, 5, 4, 7, 3, 4, 5],
  [1, 8, 7, 2, 4, 4, 6, 7, 0, 0],
  [9, 9, 0, 0, 8, 7, 6, 3, 6, 6],
];
export function translate(a: number) {
  if (!Number.isInteger(a) || a < 0 || a >= 128)
    throw Error("Use virtual addresses from 0 to 127.");
  return a < 20 ? String(a) : a >= 108 ? String(a + 384) : "F";
}
export function hits(stream: number[], size: number, policy: string) {
  if (!Number.isInteger(size) || size < 1 || size > 64)
    throw Error("Choose 1–64 frames.");
  const frames: number[] = [];
  return stream.map((a, i) => {
    const pos = frames.indexOf(a);
    if (pos >= 0) {
      if (policy === "LRU" || policy === "MRU")
        frames.push(...frames.splice(pos, 1));
      return "H";
    }
    if (frames.length === size) {
      let evict = policy === "MRU" ? size - 1 : 0;
      if (policy === "OPT") {
        const next = frames.map((page) => {
          const j = stream.indexOf(page, i + 1);
          return j < 0 ? Infinity : j;
        });
        evict = next.indexOf(Math.max(...next));
      }
      frames.splice(evict, 1);
    }
    frames.push(a);
    return "M";
  });
}
