import React, { useRef, useState, useEffect } from "react";
import {
  Play,
  Square,
  RotateCcw,
  Download,
  ListChecks,
  ArrowRight,
} from "lucide-react";
import {
  challenges,
  compare,
  startRun,
  type Challenge,
  type ResponseData,
} from "./challenges";

const embedded = document.getElementById("offline-compiler");
export const hasCompiler = !!(
  embedded || document.querySelector('meta[name="local-c"]')
);
export function Projects() {
  return (
    <>
      <h1>C labs</h1>
      <p>
        Playground challenges · Edit and test C functions locally in your
        browser.
      </p>
      {[...challenges]
        .sort((a, b) => a.chapter - b.chapter)
        .map((lab) => (
          <a key={lab.id} className="entry row" href={"#/projects/" + lab.id}>
            <b>Chapter {lab.chapter}</b>
            {lab.title}
            <ArrowRight />
          </a>
        ))}
    </>
  );
}
type Result = ResponseData | { status: "compiling" };
export function Editor({
  lab,
  store,
}: {
  lab: Challenge;
  store: (
    key: string,
    initial: string,
  ) => readonly [string, (value: string) => void];
}) {
  const useDraft = store;
  const [source, set] = useDraft("code." + lab.id, lab.starter);
  const [savedChoice, saveChoice] = useDraft("test." + lab.id, "0");
  const choice =
    Number.isInteger(+savedChoice) && lab.cases[+savedChoice]
      ? +savedChoice
      : 0;
  const select = (value: number) => saveChoice(String(value));
  const [result, setResult] = useState<Result>();
  const [all, suite] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLPreElement>(null);
  const cancel = useRef<() => void>();
  useEffect(
    () => () => {
      cancel.current?.();
    },
    [],
  );
  const busy = result?.status === "running" || result?.status === "compiling";
  const tests = all ? lab.cases : [lab.cases[choice]];
  function edit(value: string) {
    set(value);
    setResult(undefined);
  }
  function run(full: boolean) {
    if (busy || cancel.current) return;
    suite(full);
    setResult({ status: "compiling" });
    let url = "";
    try {
      if (embedded)
        url = URL.createObjectURL(
          new Blob(
            [
              Uint8Array.from(atob(embedded.textContent!), (c) =>
                c.charCodeAt(0),
              ),
            ],
            { type: "text/javascript" },
          ),
        );
      const worker = new Worker(url || "/local-compiler.mjs", {
        type: "module",
      });
      let finished = false;
      const stop = startRun(
        worker,
        {
          entry: lab.entry,
          source,
          inputs: (full ? lab.cases : [lab.cases[choice]]).map((c) => c.args),
        },
        (msg) => {
          if (msg.status !== "running") {
            finished = true;
            if (url) URL.revokeObjectURL(url);
            cancel.current = undefined;
          }
          setResult(msg);
        },
      );
      if (!finished) cancel.current = stop;
    } catch {
      if (url) URL.revokeObjectURL(url);
      setResult({
        status: "unavailable",
        detail:
          "Web Workers are unavailable here. Try the local development site in a modern browser.",
      });
    }
  }
  function jump(line: number) {
    const start =
      source.split("\n", line - 1).join("\n").length + (line > 1 ? 1 : 0);
    const el = editor.current!;
    el.focus();
    el.setSelectionRange(
      start,
      start + (source.split("\n")[line - 1]?.length ?? 0),
    );
    el.scrollTop = Math.max(0, (line - 4) * 22);
  }
  const line =
    result?.status === "compile"
      ? Number(result.detail.match(/answer\.c:(\d+)/)?.[1])
      : 0;
  const labels = {
    compiling: "Compiling…",
    running: "Running…",
    compile: "Compilation failed",
    runtime: "Runtime error",
    unavailable: "Runner unavailable",
    timeout: "Timed out",
    cancelled: "Cancelled",
    ok: "Test results",
  };
  return (
    <>
      <a href="#/projects">← All C labs</a>
      <h1>{lab.title}</h1>
      <div className="lab code">
        <aside className="panel">
          <small>Chapter {lab.chapter} · Playground challenge</small>
          <h2>Function contract</h2>
          <p>{lab.task}</p>
          <a href={"#/chapters/" + lab.chapter + "/sim"}>Open simulator ↗</a>
          <hr />
          <label>
            Sample test
            <select
              disabled={busy}
              value={choice}
              onChange={(e) => {
                select(+e.target.value);
                setResult(undefined);
              }}
            >
              {lab.cases.map(({ name }, i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <p>Expected output</p>
          <pre className="log">{summarize(lab.cases[choice].expected)}</pre>
          <hr />
          <small>
            Browser C · Functions only. No headers, files, network calls or main
            function. Each run has five seconds. Source stays in this browser.
          </small>
          <p>
            <small>
              TinyCC via tinyc-web 0.5.25 · <a href="./COPYING.txt">License</a>
            </small>
          </p>
        </aside>
        <section className="panel code-panel">
          <div className="spread">
            <strong>answer.c</strong>
            <div className="row">
              <a
                download={lab.id + ".c"}
                href={
                  "data:text/plain;charset=utf-8," +
                  encodeURIComponent(
                    source.replace(/[\uD800-\uDFFF]/gu, "\ufffd"),
                  )
                }
                className="icon"
                aria-label="Download C source"
                title="Download C source"
              >
                <Download />
              </a>
              <button
                className="icon"
                aria-label="Reset starter"
                title="Reset starter"
                disabled={busy}
                onClick={() => {
                  if (confirm("Replace your current draft with the starter?"))
                    edit(lab.starter);
                }}
              >
                <RotateCcw />
              </button>
            </div>
          </div>
          <div className="editor">
            <pre ref={gutter} aria-hidden>
              {source
                .split("\n")
                .map((_, i) => i + 1)
                .join("\n")}
            </pre>
            <textarea
              ref={editor}
              aria-label="C source"
              wrap="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              readOnly={busy}
              value={source}
              onChange={(e) => edit(e.target.value)}
              onScroll={(e) => {
                gutter.current!.scrollTop = e.currentTarget.scrollTop;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  run(false);
                }
              }}
            />
          </div>
          <div className="tools">
            <button
              className="primary"
              disabled={busy}
              onClick={() => run(false)}
            >
              <Play />
              Run
            </button>
            <button disabled={busy} onClick={() => run(true)}>
              <ListChecks />
              Run tests
            </button>
            <button disabled={!busy} onClick={() => cancel.current?.()}>
              <Square />
              Stop
            </button>
          </div>
          <div className="results" role="status">
            {!result ? (
              <small>
                Run a sample with Ctrl or ⌘ + Enter, or check all{" "}
                {lab.cases.length} tests.
              </small>
            ) : (
              <>
                <strong>{labels[result.status]}</strong>
                {"detail" in result && result.detail && (
                  <pre className="log">{result.detail}</pre>
                )}
                {!!line && (
                  <button onClick={() => jump(line)}>Go to line {line}</button>
                )}
                {result.status === "ok" &&
                  tests.map((t, i) => {
                    const actual = result.outputs[i];
                    const diff = compare(t.expected, actual);
                    return (
                      <div className="case" key={t.name}>
                        <b>
                          {diff < 0 ? "Passed" : "Retry"} · {t.name}
                        </b>
                        {diff !== -1 && (
                          <p>
                            {lab.id === "schedule"
                              ? "Tick " + diff + " · "
                              : ""}
                            Expected {t.expected[diff] ?? "end of trace"},
                            received {actual[diff] ?? "no output"}.
                          </p>
                        )}
                        <code>Output · {summarize(actual)}</code>
                        {lab.id === "schedule" && diff !== -1 && (
                          <a
                            href={
                              "#/chapters/7/case/" +
                              lab.cases.indexOf(t) +
                              "/" +
                              diff
                            }
                          >
                            Replay first difference
                          </a>
                        )}
                      </div>
                    );
                  })}
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
function summarize(a: number[]) {
  return (
    a.slice(0, 30).join(" ") +
    (a.length > 30 ? " … (" + a.length + " ticks)" : "")
  );
}
