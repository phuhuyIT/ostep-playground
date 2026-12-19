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

The Homework tab has 281 activities across 37 chapters. Filter by section or search by chapter, tool and prompt. My work lists saved drafts and reviews. Numbered links remain stable. Section links such as `#/chapters/45/homework/code/1` and `#/chapters/45/homework/simulation/1` distinguish restarted numbering.

The [workbook](src/homework/assignments.txt) adds 133 simulation, 89 coding and 22 measurement activities to the original 37. Each entry includes a paraphrase, source page, hint and self-review criteria. Use the linked PDF for full constraints and the authors’ repository for original inputs and programs. Commands are editable starting points. Upstream versions and flags still need validation.

Run Python tools and system programs on your own machine. The web app never submits code or traces to a server. The optional [capture helper](kits/capture.py) runs a command you supply locally and records up to 24 KB of standard output. Review the command and files before running them. Import the resulting JSON into that question, or paste a text excerpt. Only store nonsensitive data in your browser. Use Export notes for a plain-text copy of workbook answers and evidence.

Chapters 16 and 22 include in-browser trace checks. Selected questions have numeric keys. Other workbook comparisons check text against a reference you provide. A self-review mark records your own assessment. For measurement plots, enter up to 500 rows of label,value without a header. Chapter 19 includes a [Linux timing example](kits/tlb.c).

The original activities include the following chapters.

- Chapter 4 covers process states. Compare switching and I/O completion policies.
- Chapter 5 covers process trees. Predict parent relationships or reconstruct a valid sequence of actions. The eight Unix programming questions use local workbooks.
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

The UI test runs the production build, then exercises the standalone HTML in jsdom. To produce both the static app and standalone preview without testing, run `npm run build`. The preview contains the JavaScript, styles and original SVG landscape. External references, upstream tools and trace downloads require connectivity unless already available locally.

For reference regeneration, inspect a local copy of the authors' scheduling tool, then run `python3 tools/fixtures.py /path/to/cpu-sched/scheduler.py`. Review changed fixtures before accepting them. See [Chapter 7 evidence](research/chapters/ch07.md).

## Project map

- [Catalog](src/catalog.ts) and [navigation](src/main.tsx) provide direct hash links for static hosting.
- [Experiment models](src/experiments/) define inputs, event columns and expected results. [Visual traces](src/visual.tsx) supplement the accessible tables.
- [Models and prompts](src/model.ts) and [activity views](src/labs.tsx) provide experiments and answer checks. Keep new models independent of the view and add hand-worked cases in tests.
- [Coverage](reports/coverage.md) tracks reviewed sources separately from experiments. The supplied indexes are provisional.
- [Current status](STATUS.md) lists remaining work and environment constraints.

Prompts paraphrase the linked chapter. The project has no affiliation with the textbook authors. The app uses React, React DOM and Lucide icons. Review dependency notices, licensing and accessibility before public distribution. No textbook PDF or upstream simulator is bundled.
