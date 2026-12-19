# OSTEP Playground

An independent, English-language study companion for students using [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/). Early development preview.

Open **dist/preview.html** after building for a single-file preview. For development, use Node 22.21 or newer and Python 3.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Try Chapter 7, enter a partial answer in Homework, replay the workload, then return to the question. The simulator is temporary. Drafts, bookmarks and the selected theme use browser storage. Storage on file URLs varies by browser. Use a stable local origin for persistent work.

## Optional local C labs

The [local compiler setup](runtime/README.md) enables three original C challenges for scheduling, relocation and paging. Open local-preview/index.html after `npm run build:local` with staged compiler assets. The standard build stays independent of the compiler.

## Homework

The Homework tab contains 17 questions across three chapters. Enter a partial answer and return later from the same browser.

- Chapter 7 covers scheduling. Compare response and turnaround for three policies.
- Chapter 15 covers relocation. Replay individual addresses and plot the fraction that passes the bounds check.
- Chapter 18 covers paging. Size linear tables, translate addresses and record configuration checks.

The [relocation](research/chapters/ch15.md) and [paging](research/chapters/ch18.md) records explain the reference scenarios and fixture generation.

## Checks

```sh
npm run typecheck
npm test
npm run test:parity
npm run test:ui
npm run coverage:book
```

The UI test runs the production build, then exercises the standalone HTML in jsdom. To produce both the static app and standalone preview without testing, run `npm run build`. The preview contains the JavaScript, styles and original SVG landscape. Only external reading links require connectivity.

For reference regeneration, inspect a local copy of the authors' scheduling tool, then run `python3 tools/fixtures.py /path/to/cpu-sched/scheduler.py`. Review changed fixtures before accepting them. See [Chapter 7 evidence](research/chapters/ch07.md).

## Project map

- [Catalog](src/catalog.ts) and [navigation](src/main.tsx) provide direct hash links for static hosting.
- [Models and prompts](src/model.ts) and [activity views](src/labs.tsx) provide experiments and answer checks. Keep new models independent of the view and add hand-worked cases in tests.
- [Coverage](reports/coverage.md) tracks reviewed sources separately from experiments. The supplied indexes are provisional.
- [Current status](STATUS.md) lists remaining work and environment constraints.

Prompts paraphrase the linked chapter. The project has no affiliation with the textbook authors. The app uses React, React DOM and Lucide icons. Review dependency notices, licensing and accessibility before public distribution. No textbook PDF or upstream simulator is bundled.
