import type { Task } from "./tasks";
export const baseRepo = "https://github.com/remzi-arpacidusseau/ostep-homework";
export function saveFile(filename: string, content: string) {
  const link = document.createElement("a");
  link.download = filename;
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function readEvidence(raw: string, task: Task) {
  if (raw.length > 128000 || !raw.trim())
    throw Error("Choose a nonempty file up to 128 KB.");
  const data = JSON.parse(raw);
  if (
    data.id !== task.id ||
    typeof data.output !== "string" ||
    !data.output.trim() ||
    typeof data.environment !== "string" ||
    !data.environment.trim() ||
    typeof data.command !== "string" ||
    data.status !== 0
  )
    throw Error("Use successful results from this question.");
  return {
    output: data.output as string,
    environment: data.environment as string,
    command: data.command as string,
  };
}
