# Local C labs

The 15 challenges share one TinyCC toolchain. Their tests are original practice cases. These activities do not count toward assigned programming project coverage.

## Setup

Use Node 22.21 or newer on Linux with npm dependencies installed. From the repository root, stage a reviewed copy of the standalone tinyc-web 0.5.25 compiler. This command accepts a directory containing compiler.mjs, compiler.wasm and COPYING.txt. It checks SHA-256 digests before staging the files in .cache/tcc.

```sh
npm run compiler:setup -- /path/to/tcc
npm run dev
```

Open C labs in the navigation. The development server serves the compiler on demand from the same host. To test the local offline version, run the following commands.

```sh
npm run test:runtimes
npm run test:editor
```

The editor suite runs `npm run build:local`, which creates local-preview/index.html and the license file. Open the HTML locally and keep both files together. The offline preview carries a single embedded copy of the worker and compiler. Browsers that disable file storage will keep edits in memory during this page session. Download your source before closing the page. The ordinary build in dist has no compiler files or C lab links. The compiler source assets are untracked, and the build and tests do not import the archived demo application.

## Execution model

- Source and bounded test inputs go to a fresh module worker for each run. No submission endpoint or server-side execution exists. The 5-second timer is owned by the page. Stop, completion, navigation, errors and timeout terminate the worker.
- The runtime supports freestanding function exercises only. The 12 additional scalar exercises share the solve entry point. Each has a separate draft, signature with named arguments, cases and known-good test program. It passes the compiler its own Wasm bytes and uses the compiler's virtual filesystem. Each test creates a new Wasm instance with fixed memory. Allowed imports are memory, table, base offsets, memory copy and fill, and the tick callback for scheduling. The runner parses the compiler's JSON payload and never evaluates the generated wrapper as JavaScript.
- Limits include 16 KiB of source, 1 MiB of compiled wrapper, 4 MiB of declared program memory plus two 64 KiB pages and alignment, 256 table entries, 4096 output ticks per test and 2048 diagnostic characters. These limits do not cap the compiler's internal heap or browser process. The timer can be delayed by browser throttling.
- Grading happens in the app after the worker returns. Learners can inspect the tests. Results are for practice. Client-side checks are unsuitable for trusted certification.
- The runtime tests use Node worker threads. The editor suite uses jsdom and a Node worker adapter with the exact embedded worker payload. These checks do not validate browser CSP enforcement, layout or mobile performance.

## Public release work

Keep the local preview private. The compiler package is identified as [tinyc-web 0.5.25](https://www.npmjs.com/package/tinyc-web/v/0.5.25) in the supplied credits. The local asset set contains LGPL 2.1 text. Before distribution, verify the precise upstream revision, provenance, complete corresponding source and build scripts, replacement procedure, and notices for the compiler and glue. Review [upstream build materials](https://github.com/xnetsc/tinyc-in-one). Digest checks alone only establish a match to the staged version.

Test the served worker, CSP, failure recovery, memory pressure, network restrictions and accessibility in Chromium, Firefox and WebKit. Use an isolated runtime origin for public deployment if needed. The dev server is for local use only. Processes, files, threads and kernel work still need separate runtime adapters.
