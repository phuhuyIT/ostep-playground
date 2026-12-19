// The local packager prepends the pinned compiler factory and its Wasm bytes.
// Never execute the JS wrapper produced by TCC. Read its Wasm payload as data.
const signatures = {
  solve: "int solve(int, int, int)",
  schedule: "void schedule(int *, int, int)",
  translate: "int translate(int, int, int)",
  paging: "int paging(int, int, int)",
};
const message = (err) => String(err?.message ?? err).slice(0, 2048);
async function compile(source, entry) {
  if (!Object.hasOwn(signatures, entry)) throw Error("Unknown challenge");
  if (
    typeof source !== "string" ||
    source.includes("\0") ||
    new TextEncoder().encode(source).length > 16384
  )
    throw Error("Submit at most 16 KiB of C source without null bytes.");
  let log = "";
  function report(line) {
    if (log.length < 2048)
      log += (String(line) + "\n").slice(0, 2048 - log.length);
  }
  const cc = await Module({
    wasmBinary: compilerBytes,
    locateFile: (name) => name,
    noInitialRun: true,
    print: report,
    printErr: report,
  });
  cc.FS.writeFile(
    "/answer.c",
    source +
      '\n#line 1 "lab contract"\nextern ' +
      signatures[entry] +
      ";\nint main(void){return 0;}\n",
  );
  const args = ["tcc", "-nostdlib", "-o", "/output", "/answer.c"];
  const argv = cc._malloc(4 * (args.length + 1));
  args.forEach((arg, i) => {
    const data = new TextEncoder().encode(arg + "\0");
    const ptr = cc._malloc(data.length);
    cc.HEAPU8.set(data, ptr);
    cc.HEAPU32[argv / 4 + i] = ptr;
  });
  cc.HEAPU32[argv / 4 + args.length] = 0;
  try {
    if (cc._main(args.length, argv) !== 0) throw Error("Compilation failed.");
  } catch (err) {
    throw Error(log || message(err));
  }
  if (cc.FS.stat("/output").size > 1024 * 1024)
    throw Error("Compiled output exceeds 1 MiB.");
  const wrapper = cc.FS.readFile("/output", { encoding: "utf8" });
  const info = JSON.parse(
    wrapper
      .slice(wrapper.indexOf("] = ") + 4)
      .trim()
      .replace(/;$/, ""),
  );
  if (
    !Number.isSafeInteger(info.mem_size) ||
    info.mem_size < 0 ||
    info.mem_size > 4 * 1024 * 1024 ||
    !Number.isSafeInteger(info.table_size) ||
    info.table_size < 0 ||
    info.table_size > 256
  )
    throw Error("Reduce arrays or function count.");
  const program = new WebAssembly.Module(
    Uint8Array.from(atob(info.body), (c) => c.charCodeAt(0)),
  );
  const imports = new Map([
    ["memory", "memory"],
    ["__memory_base", "global"],
    ["__table_base", "global"],
    ["__indirect_function_table", "table"],
    ["memset", "function"],
    ["memcpy", "function"],
  ]);
  if (entry === "schedule") imports.set("tick", "function");
  for (const dep of WebAssembly.Module.imports(program)) {
    if (dep.module !== "env" || imports.get(dep.name) !== dep.kind)
      throw Error("Unsupported import: " + dep.name);
  }
  if (
    !WebAssembly.Module.exports(program).some(
      (e) => e.name === entry && e.kind === "function",
    )
  )
    throw Error("Define " + signatures[entry]);
  return { program, info, log };
}
function run({ program, info }, entry, args) {
  const pages = Math.ceil(info.mem_size / 65536) + 2;
  const memory = new WebAssembly.Memory({ initial: pages, maximum: pages });
  const bytes = new Uint8Array(memory.buffer);
  const ticks = [];
  const env = Object.create(null);
  Object.assign(env, {
    memory,
    __memory_base: 0,
    __table_base: 0,
    __indirect_function_table: new WebAssembly.Table({
      initial: info.table_size,
      maximum: info.table_size,
      element: "anyfunc",
    }),
    memset: (dest, val, len) => {
      bytes.fill(val, dest, dest + len);
      return dest;
    },
    memcpy: (dest, src, len) => {
      bytes.copyWithin(dest, src, src + len);
      return dest;
    },
    tick: (id) => {
      if (ticks.length >= 4096) throw Error("Output limit exceeded.");
      ticks.push(id);
    },
  });
  const exp = new WebAssembly.Instance(program, { env }).exports;
  exp.__tinyc_dylink_init(0);
  exp.__tinyc_dylink_swap_sp(info.mem_size);
  if (entry !== "schedule") return [exp[entry](...args)];
  const [quantum, ...jobs] = args;
  const start = (pages - 1) * 65536;
  new Int32Array(memory.buffer, start, jobs.length).set(jobs);
  exp.schedule(start, jobs.length, quantum);
  return ticks;
}
self.onmessage = async ({ data: { source, entry, inputs } }) => {
  let status = "compile";
  try {
    const compiled = await compile(source, entry);
    status = "runtime";
    self.postMessage({ status: "running" });
    const outputs = inputs.map((args) => run(compiled, entry, args));
    self.postMessage({ status: "ok", outputs, detail: compiled.log });
  } catch (err) {
    self.postMessage({ status, detail: message(err) });
  }
};
