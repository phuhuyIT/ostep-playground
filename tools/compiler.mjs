import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const hashes = {
  "compiler.mjs":
    "c79e25cf2ef0cbcd842cdd2514b9d75175efc0f9f19672e8d88538d32355f2e1",
  "compiler.wasm":
    "d8a36ee14ecb1221e11c09a91448a28c5406761c0c76f63f797ef9ff2827b904",
  "COPYING.txt":
    "20e50fe7aae3e56378ebf0417d9de904f55a0e61e4df315333e632a4d3555d95",
};
const cache = ".cache/tcc";
function read(dir, name) {
  const bytes = readFileSync(join(dir, name));
  if (createHash("sha256").update(bytes).digest("hex") !== hashes[name])
    throw Error("Unexpected compiler asset: " + name);
  return bytes;
}
export function workerSource() {
  const glue = read(cache, "compiler.mjs").toString();
  const wasm = read(cache, "compiler.wasm").toString("base64");
  return [
    glue,
    'const compilerBytes = Uint8Array.from(atob("' +
      wasm +
      '"), c=>c.charCodeAt(0));',
    readFileSync("runtime/worker.mjs", "utf8"),
  ].join("\n");
}
export function localPreview() {
  const html = readFileSync("dist/preview.html", "utf8");
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const digest = createHash("sha256").update(script).digest("base64");
  const policy =
    "default-src 'none'; worker-src blob:; script-src 'sha256-" +
    digest +
    "' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'";
  const preview = html.replace(
    "<head>",
    '<head><meta http-equiv="Content-Security-Policy" content="' +
      policy +
      '">',
  );
  const worker = Buffer.from(workerSource()).toString("base64");
  const tag =
    '<script id="offline-compiler" type="application/octet-stream">' +
    worker +
    "</script>";
  mkdirSync("local-preview", { recursive: true });
  writeFileSync("local-preview/COPYING.txt", read(cache, "COPYING.txt"));
  writeFileSync(
    "local-preview/index.html",
    preview.replace('<div id="root">', tag + '<div id="root">'),
  );
}
if (process.argv[1]?.endsWith("/tools/compiler.mjs")) {
  if (process.argv[2] === "preview") localPreview();
  else {
    const dir = process.argv[2];
    if (!dir)
      throw Error("Supply the local tinyc-web 0.5.25 compiler directory.");
    mkdirSync(cache, { recursive: true });
    for (const name in hashes)
      writeFileSync(join(cache, name), read(dir, name));
    console.log("Verified and staged local compiler assets.");
  }
}
