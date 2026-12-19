export type Sample = {
  os: string;
  arch: string;
  cpu: number;
  calls: number;
  rounds: number;
  samples: number[][];
};
export const measurement = [
  {
    prompt:
      "Measure timer precision, system call cost and a same-core context switch estimate.",
  },
];
export function parseSamples(text: string): Sample {
  const fail = () => {
    throw Error("Choose a valid samples.json from the measurement kit.");
  };
  if (text.length > 32768) fail();
  const data = JSON.parse(text);
  if (
    !data ||
    ![data.os, data.arch].every(
      (v) => typeof v === "string" && v.trim() && v.length <= 150,
    ) ||
    !Number.isSafeInteger(data.cpu) ||
    data.cpu < 0 ||
    ![data.calls, data.rounds].every((n) => Number.isSafeInteger(n) && n > 0) ||
    !Array.isArray(data.samples) ||
    data.samples.length < 3 ||
    data.samples.length > 100
  )
    fail();
  for (const row of data.samples) {
    if (
      !Array.isArray(row) ||
      row.length !== 4 ||
      !row.every((n) => Number.isSafeInteger(n) && n >= 0) ||
      row[0] > 10000 ||
      !row[2] ||
      !row[3]
    )
      fail();
  }
  return data;
}
