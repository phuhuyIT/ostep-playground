import React, { useState } from "react";
import { processes, processTrace, seeds } from "./process";
type Draft = Record<string, string>;
export function ProcessLab({
  q,
  store,
}: {
  q: number;
  store: (key: string, start: Draft) => readonly [Draft, (next: Draft) => void];
}) {
  const useDraft = store;
  const [draft, save] = useDraft("process." + q, {});
  const [tick, seek] = useState(0),
    [show, reveal] = useState(false),
    [checked, grade] = useState(false),
    [hint, toggle] = useState(false);
  const question = processes[q - 1];
  const seed = q === 8 ? Number(draft.seed ?? 1) : 0;
  const program =
    q === 8
      ? seeds[seed - 1]
      : (question?.program ?? draft.program ?? "I,CCCC");
  const changeable = !q || q === 8;
  const onIO = changeable ? draft.switch !== "end" : q !== 4;
  const immediate = changeable ? draft.resume === "now" : q === 7;
  const delay = q ? 5 : Number(draft.delay ?? 5);
  const id = [seed, onIO, immediate].join(".");
  function set(key: string, value: string) {
    save({ ...draft, [key]: value });
    grade(false);
    if (!key.startsWith("answer") && !key.startsWith("notes")) {
      seek(0);
      reveal(false);
    }
  }
  let trace: ReturnType<typeof processTrace> | undefined;
  try {
    trace = processTrace(program, onIO, immediate, delay);
  } catch {}
  const expected = q === 1 ? 100 : trace?.total;
  const answer = draft["answer" + id] ?? "";
  const ready = trace && tick === trace.total;
  const visible = trace?.rows.slice(0, tick) ?? [];
  const percent = (x: number) =>
    trace ? ((100 * x) / trace.total).toFixed(2) + "%" : "";
  return (
    <div className="lab">
      <aside className="panel">
        <h2>{q ? "Question " + q + " of 8" : "Process mix"}</h2>
        {q > 0 && (
          <>
            <div className="numbers">
              {processes.map((_, i) => (
                <a
                  className={i + 1 === q ? "active" : ""}
                  href={"#/chapters/4/homework/" + (i + 1)}
                  key={i}
                >
                  {i + 1}
                </a>
              ))}
            </div>
            <p>{question.prompt}</p>
            <small>Book homework · Paraphrased</small>
            <hr />
          </>
        )}
        {q === 8 && (
          <label>
            Seed
            <select value={seed} onChange={(e) => set("seed", e.target.value)}>
              {[1, 2, 3].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Processes
          <input
            value={program}
            readOnly={!!q}
            onChange={(e) => set("program", e.target.value.toUpperCase())}
          />
        </label>
        <p>
          C computes for one tick. I issues a request, waits {delay} ticks, then
          uses one CPU tick to finish. A comma starts a new process.
        </p>
        {!q && (
          <label>
            Device wait · {delay} ticks
            <input
              type="range"
              min="1"
              max="10"
              value={delay}
              onChange={(e) => set("delay", e.target.value)}
            />
          </label>
        )}
        <label>
          Switch
          <select
            disabled={!changeable}
            value={onIO ? "io" : "end"}
            onChange={(e) => set("switch", e.target.value)}
          >
            <option value="io">On I/O or exit</option>
            <option value="end">Only on exit</option>
          </select>
        </label>
        <label>
          After I/O
          <select
            disabled={!changeable}
            value={immediate ? "now" : "later"}
            onChange={(e) => set("resume", e.target.value)}
          >
            <option value="later">Wait for a turn</option>
            <option value="now">Run immediately</option>
          </select>
        </label>
      </aside>
      <section className="panel">
        <h2>Process states</h2>
        {trace ? (
          <>
            {q > 0 && (
              <>
                <label>
                  {q === 1 ? "CPU utilization (%)" : "Total elapsed ticks"}
                  <input
                    inputMode="numeric"
                    value={answer}
                    onChange={(e) => set("answer" + id, e.target.value)}
                  />
                </label>
                <label>
                  Predict the trace and explain your reasoning
                  <textarea
                    value={draft["notes" + id] ?? ""}
                    onChange={(e) => set("notes" + id, e.target.value)}
                  />
                </label>
                <button className="primary" onClick={() => grade(true)}>
                  Check number
                </button>
                <button onClick={() => toggle(!hint)}>Hint</button>
                <button onClick={() => reveal(!show)}>
                  {show ? "Hide solution" : "Reveal solution"}
                </button>
                {checked && (
                  <p role="status">
                    {!answer.trim()
                      ? "Enter a prediction."
                      : Number(answer) === expected
                        ? "Correct. Review your reasoning against the trace."
                        : "Try again. Count the idle ticks too."}
                  </p>
                )}
                {hint && (
                  <p>
                    Mark the tick when each device request completes. Check
                    whether another process can run during the wait.
                  </p>
                )}
                {show && (
                  <p>
                    {expected}
                    {q === 1 ? "%" : " ticks"}. {question.reason}
                  </p>
                )}
                <hr />
              </>
            )}
            <button
              className="primary"
              disabled={ready}
              onClick={() => seek(tick + 1)}
            >
              Step
            </button>
            <button disabled={ready} onClick={() => seek(trace.total)}>
              Run
            </button>
            <button disabled={!tick} onClick={() => seek(tick - 1)}>
              Back
            </button>
            <button onClick={() => seek(0)}>Restart</button>
            {ready && (
              <p role="status">
                {trace.total} ticks · CPU busy {percent(trace.cpu)} · I/O busy{" "}
                {percent(trace.io)}
              </p>
            )}
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Tick</th>
                    {trace.rows[0].map((_, i) => (
                      <th key={i}>PID {i}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row, i) => (
                    <tr key={i}>
                      <th>{i + 1}</th>
                      {row.map((state, j) => (
                        <td key={j}>
                          {state.startsWith("RUN:") ? (
                            <b className={"job j" + j}>
                              {state.slice(4).replace("io_done", "finish I/O")}
                            </b>
                          ) : (
                            state.toLowerCase()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p role="alert">
            Use 1–4 jobs of 1–12 letters C or I, separated by commas.
          </p>
        )}
      </section>
    </div>
  );
}
