# OSTEP Playground

An independent, English-language study companion for students using [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/). Early development preview.

Open **dist/preview.html** after building for a single-file preview. For development, use Node 22.21 or newer and Python 3.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Try Chapter 7, enter a partial answer in Homework, replay the workload, then return to the question. The simulator is temporary. Drafts, bookmarks and the selected theme use browser storage. Storage on file URLs varies by browser. Use a stable local origin for persistent work.

## Explore

All 57 numbered chapters have an interactive experiment. Search by number, topic or tool name. In the new experiments, make a prediction and step through events. Pin a configuration to compare the result after changing a parameter. These are original practice models, including illustrative exercises for dialogue chapters. The [coverage report](reports/coverage.md) separates these from assigned work.

## Optional local C labs

The [local compiler setup](runtime/README.md) enables 15 original C challenges spanning scheduling, memory, concurrency, storage, distribution and access control. Open local-preview/index.html after `npm run build:local` with staged compiler assets. The standard build stays independent of the compiler.

## Homework

The Homework tab has 37 activities across seven chapters. Enter a partial answer and return later from the same browser.

- Chapter 4 covers process states. Compare switching and I/O completion policies.
- Chapter 5 covers process trees. Predict parent relationships or reconstruct a valid sequence of actions. The Unix coding section is still open.
- Chapter 6 includes an editable Linux [measurement kit](research/chapters/ch06.md) and a local results viewer.
- Chapter 7 covers scheduling. Compare response and turnaround for three policies.
- Chapter 9 covers lottery scheduling. Compare completion gaps across seeds and examine a fairness plot.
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
- [Experiment models](src/experiments/) define inputs, event columns and expected results. [Visual traces](src/visual.tsx) supplement the accessible tables.
- [Models and prompts](src/model.ts) and [activity views](src/labs.tsx) provide experiments and answer checks. Keep new models independent of the view and add hand-worked cases in tests.
- [Coverage](reports/coverage.md) tracks reviewed sources separately from experiments. The supplied indexes are provisional.
- [Current status](STATUS.md) lists remaining work and environment constraints.

Prompts paraphrase the linked chapter. The project has no affiliation with the textbook authors. The app uses React, React DOM and Lucide icons. Review dependency notices, licensing and accessibility before public distribution. No textbook PDF or upstream simulator is bundled.
