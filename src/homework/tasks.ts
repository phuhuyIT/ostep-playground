export type Mode = "Simulation" | "Code" | "Measurement";
export type Task = {
  chapter: number;
  section: Mode;
  number: number;
  page: number;
  prompt: string;
  hint: string;
  review: string;
  tool: string;
  command: string;
  id: string;
};
export function parseTasks(text: string) {
  const groups: Record<number, Task[]> = {};
  let chapter = 0,
    section: Mode = "Simulation",
    number = 0,
    tool = "";
  for (const line of text.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (line.startsWith("@")) {
      const [id, kind, dir = ""] = line.slice(1).split(" ");
      chapter = Number(id);
      section = kind as Mode;
      tool = dir;
      number = 0;
      if (
        !Number.isInteger(chapter) ||
        !["Simulation", "Code", "Measurement"].includes(kind)
      )
        throw Error(line);
      continue;
    }
    const [p, prompt, hint, review, command = "", ...extra] = line.split("|");
    if (!chapter || !Number(p) || !prompt || !hint || !review || extra.length)
      throw Error(line);
    number++;
    const id =
      "ch" +
      String(chapter).padStart(2, "0") +
      "." +
      section.slice(0, 3).toLowerCase() +
      ".q" +
      String(number).padStart(2, "0");
    (groups[chapter] ??= []).push({
      chapter,
      section,
      number,
      page: Number(p),
      prompt,
      hint,
      review,
      tool,
      command,
      id,
    });
  }
  return groups;
}
export function difference(actual: string, expected: string) {
  const split = (s: string) => s.trim().split(/\s+/);
  const a = split(actual),
    e = split(expected);
  for (let i = 0; i < Math.max(a.length, e.length); i++)
    if (a[i] !== e[i]) return i;
  return -1;
}
export function sampleRows(raw: string) {
  const lines = raw.trim().split(/\r?\n/);
  if (lines.length > 500 || !raw.trim()) throw Error("Provide 1–500 rows.");
  return lines.map((line, i) => {
    const parts = line.split(",").map((x) => x.trim());
    if (
      parts.length !== 2 ||
      !parts[0] ||
      !parts[1] ||
      !Number.isFinite(Number(parts[1])) ||
      parts[0].length > 60
    )
      throw Error("Use a label and a finite number on line " + (i + 1) + ".");
    return { label: parts[0], value: Number(parts[1]) };
  });
}
