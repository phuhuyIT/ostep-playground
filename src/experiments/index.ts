import { cpu } from "./cpu.ts";
import { memory } from "./memory.ts";
import { threads } from "./threads.ts";
import { storage } from "./storage.ts";
import { network } from "./network.ts";
import type { Registry } from "./types.ts";
export const experiments: Registry = {
  ...cpu,
  ...memory,
  ...threads,
  ...storage,
  ...network,
};
