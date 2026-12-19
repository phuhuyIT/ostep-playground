import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  HardDrive,
  KeyRound,
  Timer,
  Shuffle,
  Network,
  ShieldCheck,
  LockKeyhole,
  Users,
  Cable,
  Box,
  ArrowLeftRight,
  Database,
  LayoutGrid,
  ListTree,
  ChartNoAxesCombined,
  Workflow,
  Files,
  CircleGauge,
  FileCheck,
  Binary,
  MousePointerClick,
  CodeXml,
  Bookmark,
  BookOpen,
  Moon,
  Sun,
  Search,
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  MonitorPlay,
  Cpu,
  MemoryStick,
  Layers,
  Blocks,
  GitFork,
  FolderOpen,
  NotebookPen,
} from "lucide-react";
import { challenges } from "./challenges";
import { Editor, Projects, hasCompiler } from "./code";
import { catalog, book } from "./catalog";
import { questions } from "./model";
import { Simulation, Homework } from "./labs";
import "./style.css";
import { AddressHomework, memoryReplay } from "./memory";
import { PageHomework } from "./page-work";
import { pagingTasks } from "./paging";
import { LotteryLab } from "./lottery-lab";
import { lotteryTasks } from "./lottery";
import { ExperimentLab } from "./experiment";
import { experiments } from "./experiments/index";
import { ForkLab } from "./fork-lab";
import { forkTasks } from "./fork";
import { Measurement } from "./measure-lab";
import { measurement } from "./measure";
import { ProcessLab } from "./process-lab";
import { processes } from "./process";
import { relocation } from "./relocation";
import { Workbook } from "./homework/Workbook";
import { parseTasks, type Task } from "./homework/tasks";
import assignments from "./homework/assignments.txt?raw";
type Listing = { prompt: string; task?: Task };
const sets: Record<number, { page: number; tasks: Listing[] }> = {
  4: { page: 12, tasks: processes },
  5: { page: 13, tasks: forkTasks },
  6: { page: 16, tasks: measurement },
  9: { page: 14, tasks: lotteryTasks },
  7: { page: 13, tasks: questions },
  15: { page: 15, tasks: relocation },
  18: { page: 14, tasks: pagingTasks },
};

for (const [key, added] of Object.entries(parseTasks(assignments))) {
  const set = (sets[Number(key)] ??= { page: added[0].page, tasks: [] });
  set.tasks = [
    ...set.tasks,
    ...added.map((task) => ({ task, prompt: task.prompt })),
  ];
}
function label(num: number, i: number) {
  const task = sets[num].tasks[i].task;
  return num === 6
    ? "Measurement"
    : (task?.section ?? "Simulation") + " Q" + (task?.number ?? i + 1);
}
function workStatus(num: number, i: number, task?: Task) {
  const prefixes: Record<number, string> = {
    4: "process.",
    5: "fork.",
    7: "question.",
    9: "lottery.",
    15: "ch15.question.",
    18: "ch18.question.",
  };
  const key = task
    ? "work." + task.id
    : num === 6
      ? "measure.linux.v1"
      : prefixes[num] + (i + 1);
  try {
    const read = (k: string) =>
      sessionDrafts.get(k) ??
      JSON.parse(localStorage.getItem("os.v1." + k) ?? "null");
    const saved = read(key);
    return saved?.done
      ? "Self-reviewed"
      : saved || (task && read("trace." + task.id))
        ? "Draft"
        : "";
  } catch {
    return "";
  }
}
function AssignmentIndex() {
  const [filter, change] = useSaved("homework.search", "");
  const [kind, choose] = useSaved("homework.kind", "All");

  const term = filter.trim().toLowerCase();
  const matches = catalog.flatMap(([num, title, , , pdf]) => {
    if (!sets[num]) return [];
    const rows = sets[num].tasks.flatMap(({ prompt, task }, i) => {
      const name = label(num, i);
      const status = workStatus(num, i, task);
      if (
        kind === "My work" ? !status : kind !== "All" && !name.startsWith(kind)
      )
        return [];
      const match = /^(?:ch(?:apter)?\s*)?(\d+)$/.exec(term);
      if (
        match
          ? Number(match[1]) !== num
          : !["chapter " + num, title, name, prompt, task?.tool, task?.command]
              .join(" ")
              .toLowerCase()
              .includes(term)
      )
        return [];
      return [
        <a
          key={i}
          className="entry row"
          href={"#/chapters/" + num + "/homework/" + (i + 1)}
        >
          <b>
            {name}
            {status && <small> · {status}</small>}
          </b>
          {prompt}
          <ArrowRight />
        </a>,
      ];
    });
    return rows.length ? [{ num, title, rows, pdf }] : [];
  });
  return (
    <>
      <h1>Homework</h1>
      <p>
        Questions are paraphrased from OSTEP. Open the chapter PDF for full
        instructions.
      </p>
      <div className="row choices">
        {["All", "Simulation", "Code", "Measurement", "My work"].map((k) => (
          <button key={k} aria-pressed={kind === k} onClick={() => choose(k)}>
            {k}
          </button>
        ))}
      </div>
      <label>
        Search by chapter, topic or tool
        <input
          type="search"
          value={filter}
          onChange={(e) => change(e.target.value)}
          placeholder="Try 16, RAID or mlfq.py"
        />
      </label>
      <p role="status">
        {matches.reduce((n, m) => n + m.rows.length, 0)} activities across{" "}
        {matches.length} chapters
      </p>
      {matches.map(({ num, title, rows, pdf }) => (
        <details
          className="homework-group"
          key={num}
          open={!!term || kind !== "All"}
        >
          <summary>
            Chapter {num} · {title} ({rows.length})
          </summary>
          <a
            href={book + pdf + ".pdf#page=" + sets[num].page}
            target="_blank"
            rel="noreferrer"
          >
            Original homework ↗
          </a>
          {rows}
        </details>
      ))}
    </>
  );
}
const icons = [
  HardDrive,
  Blocks,
  Cpu,
  Workflow,
  GitFork,
  Timer,
  Cpu,
  Layers,
  Shuffle,
  LayoutGrid,
  CircleGauge,
  Files,
  MemoryStick,
  Box,
  MemoryStick,
  Blocks,
  Layers,
  Blocks,
  Timer,
  ListTree,
  ArrowLeftRight,
  Layers,
  Files,
  CircleGauge,
  Users,
  GitFork,
  Users,
  LockKeyhole,
  Database,
  Workflow,
  Users,
  LockKeyhole,
  MousePointerClick,
  ChartNoAxesCombined,
  HardDrive,
  Cable,
  HardDrive,
  Database,
  FolderOpen,
  ListTree,
  FolderOpen,
  FileCheck,
  Files,
  Database,
  Binary,
  HardDrive,
  Network,
  ArrowLeftRight,
  FolderOpen,
  Files,
  Network,
  ShieldCheck,
  LockKeyhole,
  KeyRound,
  Users,
  KeyRound,
  ShieldCheck,
];
const aliases: Record<number, string> = {
  4: "process-run.py",
  5: "fork.py process api wait",
  6: "syscall measurement context switch",
  7: "rr scheduler.py fifo sjf",
  8: "mlfq.py",
  9: "lottery.py stride",
  10: "multiprocessor cpu affinity",
  13: "address spaces",
  14: "malloc free memory api",
  15: "relocation.py",
  16: "segmentation",
  17: "free space malloc",
  18: "paging linear page tables",
  19: "translation lookaside buffer",
  21: "swapping",
  22: "replacement policy",
  23: "complete vm systems",
  26: "concurrency threads",
  27: "pthread join",
  30: "condition variables",
  32: "concurrency bugs",
  35: "persistence",
  36: "io devices",
  38: "redundant disk arrays",
  39: "file api directory",
  40: "file system implementation",
  41: "ffs fast file system",
  42: "fsck journaling",
  43: "lfs log structured",
  44: "ssd flash",
  45: "data integrity checksum",
  48: "distributed systems rpc",
  49: "network file system",
  50: "andrew file system",
  55: "access control",
  56: "cryptography",
};
const sessionDrafts = new Map<string, unknown>();
function useSaved<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => {
    if (sessionDrafts.has(key)) return sessionDrafts.get(key) as T;
    try {
      return (
        JSON.parse(localStorage.getItem("os.v1." + key) ?? "null") ?? initial
      );
    } catch {
      return initial;
    }
  });
  return [
    value,
    (next: T) => {
      set(next);
      sessionDrafts.set(key, next);
      try {
        localStorage.setItem("os.v1." + key, JSON.stringify(next));
      } catch {
        document.getElementById("notice")!.hidden = false;
      }
    },
  ] as const;
}
function App() {
  const [route, go] = useState(location.hash);
  const [dark, toggle] = useSaved("dark", false);
  const [saved, save] = useSaved<number[]>("saved", []);
  const [search, query] = useState("");
  const [filter, select] = useState("All topics");
  useEffect(() => {
    const change = () => {
      go(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const [, section, id, mode, question, run, row] = route.split("/");
  const item =
    section === "chapters"
      ? catalog.find((c) => c[0] === Number(id))
      : undefined;
  const challenge =
    hasCompiler && section === "projects"
      ? challenges.find((c) => c.id === id)
      : undefined;
  const set = item && sets[item[0]];
  const q =
    mode === "homework" && run && set
      ? set.tasks.findIndex(
          ({ task }, i) =>
            (
              task?.section ?? (item?.[0] === 6 ? "Measurement" : "Simulation")
            ).toLowerCase() === question &&
            (task?.number ?? i + 1) === Number(run),
        ) + 1
      : Number(question);
  const valid = !!set && Number.isInteger(q) && q > 0 && q <= set.tasks.length;
  const replay =
    mode === "replay" && item?.[0] === 15
      ? memoryReplay(q, Number(run), Number(row))
      : undefined;
  const schedulerCase =
    hasCompiler && item?.[0] === 7 && mode === "case" && Number.isInteger(q)
      ? challenges.find((c) => c.id === "schedule")?.cases[q]
      : undefined;
  const hw = valid && mode === "homework";
  const added = hw ? set.tasks[q - 1].task : undefined;
  const term = search.trim().toLowerCase();
  const chapterNumber = /^(?:ch(?:apter)?\s*)?(\d+)$/.exec(term);
  const shown = catalog.filter((c) => {
    const num = c[0],
      lab = hasCompiler && challenges.find((x) => x.chapter === num);
    const parts = [
      ...c,
      aliases[num],
      sets[num] ? "homework" : "",
      lab ? "c lab " + lab.title : "",
    ];
    return (
      (section !== "saved" || saved.includes(num)) &&
      (filter === "All topics" || filter === c[2]) &&
      (chapterNumber
        ? num === Number(chapterNumber[1])
        : parts.join(" ").toLowerCase().includes(term))
    );
  });
  const reset = () => {
    query("");
    select("All topics");
  };
  return (
    <div className={dark ? "dark shell" : "shell"}>
      <header>
        <div className="wrap bar">
          <a className="brand" href="#/" onClick={reset}>
            <svg width="36" height="34" viewBox="0 0 36 34" aria-hidden>
              <path
                fill="#7245ee"
                d="M4 0h28v4h4v21h-4v3H21v3h7v3H8v-3h7v-3H4v-3H0V4h4z"
              />
              <path fill="white" d="M9 9h4v6H9zm14 0h4v6h-4zm-10 9h10v3H13z" />
            </svg>
            OSTEP <span>Playground</span>
          </a>
          <nav>
            {[
              ["", "Explore"],
              ["simulators", "Simulators"],
              ["homework", "Homework"],
              ...(hasCompiler ? [["projects", "C labs"]] : []),
            ].map(([path, title]) => (
              <a
                key={path}
                href={"#/" + path}
                onClick={reset}
                className={
                  (item ? (hw ? "homework" : "simulators") : section || "") ===
                  path
                    ? "active"
                    : ""
                }
              >
                {title}
              </a>
            ))}
          </nav>
          <div className="row actions">
            <a
              aria-label="Saved activities"
              className={"icon " + (section === "saved" ? "active" : "")}
              href="#/saved"
              onClick={reset}
            >
              <Bookmark />
            </a>
            <button
              className="icon"
              aria-label="Switch theme"
              onClick={() => toggle(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <a className="book" href={book}>
              <BookOpen /> <span>Book</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </header>
      <main className="wrap">
        <p id="notice" role="alert" hidden>
          Browser storage unavailable. Changes last only while this page is
          open. Download your C source and copy your answers before closing or
          reloading.
        </p>
        {challenge ? (
          <Editor key={challenge.id} lab={challenge} store={useSaved} />
        ) : hasCompiler && section === "projects" ? (
          <Projects />
        ) : item ? (
          <>
            <div className="spread">
              <a href="#/" className="row">
                <ArrowLeft />
                Explore
              </a>
              <a
                href={
                  book +
                  item[4] +
                  ".pdf" +
                  (hw
                    ? "#page=" +
                      (added?.page ??
                        (item[0] === 4 && q === 8
                          ? 13
                          : item[0] === 18 && q === 5
                            ? 15
                            : set?.page))
                    : "")
                }
                className="row"
              >
                Chapter {id} <ArrowUpRight />
              </a>
            </div>
            <h1>{item[1]}</h1>
            {(set ||
              (hasCompiler &&
                challenges.some((c) => c.chapter === item[0]))) && (
              <div className="tabs">
                <a
                  className={!hw ? "active" : ""}
                  href={"#/chapters/" + id + "/sim"}
                >
                  Simulator
                </a>
                {set && (
                  <a
                    className={hw ? "active" : ""}
                    href={"#/chapters/" + id + "/homework/" + (valid ? q : 1)}
                  >
                    Homework
                  </a>
                )}
                {item[0] === 5 && !added && (
                  <a href="#/chapters/5/homework/7">Code homework</a>
                )}
                {hasCompiler &&
                  challenges
                    .filter((c) => c.chapter === item[0])
                    .map((c) => (
                      <a key={c.id} href={"#/projects/" + c.id}>
                        C lab
                      </a>
                    ))}
              </div>
            )}
            {added && set ? (
              <Workbook
                key={added.id}
                store={useSaved}
                task={added}
                index={q}
                labels={set.tasks.map((_, i) => label(added.chapter, i))}
              />
            ) : hw && item[0] === 9 ? (
              <LotteryLab key={q} q={q} store={useSaved} />
            ) : hw && item[0] === 6 ? (
              <Measurement store={useSaved} />
            ) : hw && item[0] === 5 ? (
              <ForkLab key={q} q={q} store={useSaved} />
            ) : item[0] === 4 ? (
              <ProcessLab key={route} q={hw ? q : 0} store={useSaved} />
            ) : hw ? (
              item[0] === 18 ? (
                <PageHomework key={q} n={q} store={useSaved} />
              ) : item[0] === 15 ? (
                <AddressHomework key={q} n={q} store={useSaved} />
              ) : (
                <Homework key={q} n={q} store={useSaved} />
              )
            ) : experiments[item[0]] ? (
              <ExperimentLab
                id={item[0]}
                key={route}
                lab={experiments[item[0]]}
              />
            ) : (
              <Simulation
                key={route}
                id={item[0]}
                q={
                  valid && mode === "replay" && (item[0] === 7 || replay)
                    ? q
                    : 0
                }
                schedulerCase={schedulerCase}
                initialTick={
                  schedulerCase && Number.isInteger(Number(run))
                    ? Math.min(
                        schedulerCase.expected.length,
                        Math.max(0, Number(run) + 1),
                      )
                    : 0
                }
                replay={replay}
              />
            )}
          </>
        ) : section === "homework" ? (
          <AssignmentIndex />
        ) : (
          <>
            <section className="hero">
              <h1>
                {section === "saved"
                  ? "Saved activities"
                  : section === "simulators"
                    ? "Simulators"
                    : "OSTEP Playground"}
              </h1>
              <p>Explore operating systems through hands-on experiments.</p>
              <label className="search">
                <Search />
                <input
                  type="search"
                  placeholder="Find a playground by chapter or topic"
                  aria-label="Find a playground"
                  value={search}
                  onChange={(e) => query(e.target.value)}
                />
              </label>
            </section>
            <div className="spread filters">
              <div className="row">
                {[
                  "All topics",
                  "Virtualization",
                  "Concurrency",
                  "Persistence",
                  "Distribution",
                  "Security",
                ].map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => select(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <small>
                {shown.length} {shown.length === 1 ? "chapter" : "chapters"}
              </small>
            </div>
            <div className="grid">
              {shown.map((c) => {
                const [num, title, , desc] = c,
                  i = catalog.indexOf(c),
                  Icon = icons[num - 1],
                  code =
                    hasCompiler && challenges.find((c) => c.chapter === num),
                  marked = saved.includes(num);
                return (
                  <article key={num} className={"tone" + (i % 6)}>
                    <a className="card" href={"#/chapters/" + num + "/sim"}>
                      <div className="art">
                        <div className="tile">
                          <Icon size={54} strokeWidth={1.7} />
                        </div>
                      </div>
                      <div className="copy">
                        <small>Chapter {num}</small>
                        <h2>{title}</h2>
                        <p>{desc}</p>
                      </div>
                    </a>
                    <button
                      aria-label={"Save " + title}
                      aria-pressed={marked}
                      className="mark icon"
                      onClick={() =>
                        save(
                          marked
                            ? saved.filter((x) => x !== num)
                            : [...saved, num],
                        )
                      }
                    >
                      <Bookmark fill={marked ? "currentColor" : "none"} />
                    </button>
                    <div className="links row">
                      <a href={"#/chapters/" + num + "/sim"}>
                        <MonitorPlay /> Simulator
                      </a>
                      {sets[num] && (
                        <a href={"#/chapters/" + num + "/homework/1"}>
                          <NotebookPen /> Homework
                        </a>
                      )}
                      {code && (
                        <a href={"#/projects/" + code.id}>
                          <CodeXml /> C lab
                        </a>
                      )}
                      <ArrowRight />
                    </div>
                  </article>
                );
              })}
            </div>
            {!shown.length && (
              <section className="panel">
                <h2>
                  {section === "saved" && !saved.length
                    ? "Bookmark a chapter to save it here."
                    : "No matching chapters"}
                </h2>
                <a href="#/" onClick={reset}>
                  Browse all chapters
                </a>
              </section>
            )}
          </>
        )}
        <footer>
          Independent student project · Early preview · Work stays in this
          browser
        </footer>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
