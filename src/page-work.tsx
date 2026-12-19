import React, { useState } from "react";
import { pagingTasks, lookup, sizeCheck } from "./paging";
import { gradeAddress } from "./relocation";
import { cases, sizes } from "./paging.json";
type Draft = Record<string, string>;
const units = (n: number) =>
  n >= 1048576
    ? n / 1048576 + " MiB"
    : n >= 1024
      ? n / 1024 + " KiB"
      : n + " B";
function Probe({
  draft,
  edit,
}: {
  draft: Draft;
  edit: (key: string, value: string) => void;
}) {
  const values = ["Virtual space", "Physical memory", "Page size"].map(
    (key, i) => ({ key, value: draft[key] ?? ["65536", "32768", "1024"][i] }),
  );
  const [v, p, s] = values.map((x) => Number(x.value));
  const reason = sizeCheck(v, p, s);
  return (
    <>
      <h2>Configuration check</h2>
      <p>
        Enter sizes in bytes. This checks the Python tool’s size rules without
        allocating memory.
      </p>
      {values.map(({ key, value }) => (
        <label key={key}>
          {key}
          <input
            inputMode="numeric"
            value={value}
            onChange={(e) => edit(key, e.target.value)}
          />
        </label>
      ))}
      <p role="status">
        {reason ??
          "Accepted · " + v / s + " entries · " + (4 * v) / s + " table bytes"}
      </p>
      <button
        onClick={() =>
          edit(
            "log",
            (draft.log ?? "") +
              [v, p, s].join(" / ") +
              " → " +
              (reason ?? "Accepted") +
              "\n",
          )
        }
      >
        Record result
      </button>
      {draft.log && <pre className="log">{draft.log}</pre>}
    </>
  );
}
export function PageHomework({
  n,
  store,
}: {
  n: number;
  store: (key: string, initial: Draft) => readonly [Draft, (d: Draft) => void];
}) {
  const useDraft = store;
  const [draft, save] = useDraft("ch18.question." + n, {});
  const [checked, grade] = useState(false),
    [hint, hints] = useState(false),
    [show, reveal] = useState(false),
    [row, replay] = useState(-1);
  function edit(k: string, v: string) {
    save({ ...draft, [k]: v });
    grade(false);
  }
  const task = pagingTasks[n - 1];
  const indices = n === 3 ? [0, 1, 2, 3, 4] : [5, 6, 7];
  const index = indices.includes(+draft.run) ? +draft.run : indices[0];
  const t = cases[index];
  const sizing = n < 3;
  const scenarios = (n === 1 ? [0, 1, 2] : [0, 3, 4]).map((i) => sizes[i]);
  const answers = sizing
    ? scenarios.map((s) => (4 * s.virtual) / s.page)
    : t.addresses.map((v) => lookup(t.page, t.frames, v).physical);
  const field = (i: number) => index + "." + i;
  const states = answers.map((a, i) => gradeAddress(draft[field(i)] ?? "", a));
  const first = states.findIndex((s) => s !== "correct");
  const step = row >= 0 ? lookup(t.page, t.frames, t.addresses[row]) : null;
  const input = (i: number) => (
    <input
      aria-label={"Answer " + (i + 1)}
      value={draft[field(i)] ?? ""}
      onChange={(e) => edit(field(i), e.target.value)}
      aria-invalid={checked && states[i] !== "correct"}
    />
  );
  return (
    <div className="lab">
      <aside className="panel">
        <h2>Question {n} of 5</h2>
        <div className="numbers">
          {pagingTasks.map((_, i) => (
            <a
              key={i}
              className={i + 1 === n ? "active" : ""}
              href={"#/chapters/18/homework/" + (i + 1)}
            >
              {i + 1}
            </a>
          ))}
        </div>
        <p>{task.prompt}</p>
        <small>Simulation · Book homework, paraphrased</small>
        <hr />
        {(n === 3 || n === 4) && (
          <label>
            Workload
            <select
              value={index}
              onChange={(e) => {
                edit("run", e.target.value);
                replay(-1);
                reveal(false);
              }}
            >
              {indices.map((i) => (
                <option key={i} value={i}>
                  {n === 3
                    ? cases[i].used + "% allocated"
                    : "Seed " +
                      cases[i].seed +
                      " · " +
                      units(cases[i].page) +
                      " pages"}
                </option>
              ))}
            </select>
          </label>
        )}
        <button onClick={() => hints(!hint)}>
          {hint ? "Hide hint" : "Hint"}
        </button>
        {hint && <p>{task.hint}</p>}
      </aside>
      <section className="panel">
        {n === 2 && (
          <label>
            Predict the trends before checking
            <textarea
              value={draft.prediction ?? ""}
              onChange={(e) => edit("prediction", e.target.value)}
            />
          </label>
        )}
        {n === 5 ? (
          <Probe draft={draft} edit={edit} />
        ) : (
          <>
            {sizing ? (
              <>
                <h2>Linear page tables</h2>
                <p>
                  Assume four bytes per entry and 512 MiB physical memory. Enter
                  each total in bytes.
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>Virtual</th>
                      <th>Page</th>
                      <th>Table bytes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scenarios.map((s, i) => (
                      <tr key={i}>
                        <th>{units(s.virtual)}</th>
                        <td>{units(s.page)}</td>
                        <td>{input(i)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {show && (
                  <div className="steps">
                    {scenarios.map((s, i) => (
                      <b key={i}>
                        {s.entries} entries × 4 = {answers[i]} B · {s.valid}{" "}
                        valid entries
                      </b>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <h2>
                  Seed {t.seed} · {units(t.page)} pages
                </h2>
                <p>
                  {units(t.virtual)} virtual · {units(t.physical)} physical ·{" "}
                  {t.frames.filter((f) => f !== null).length} of{" "}
                  {t.frames.length} entries valid
                </p>
                <details open className="frame-list">
                  <summary>Virtual page → physical frame</summary>
                  <div>
                    {t.frames.map((f, i) => (
                      <span
                        key={i}
                        className={step?.vpn === i ? "selected" : ""}
                      >
                        {i} → {f ?? "invalid"}
                      </span>
                    ))}
                  </div>
                </details>
                <p>
                  Enter a physical address or <b>invalid</b>. Select an address
                  to walk through the lookup.
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>Virtual</th>
                      <th>Physical</th>
                      {show && <th>Answer</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {t.addresses.map((v, i) => (
                      <tr key={i}>
                        <th>
                          <button
                            aria-pressed={row === i}
                            onClick={() => replay(i)}
                          >
                            {v}
                          </button>
                        </th>
                        <td>{input(i)}</td>
                        {show && <td>{answers[i] ?? "Invalid"}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {step && (
                  <div className="steps" role="status">
                    <b>
                      {t.addresses[row]} = page {step.vpn} × {t.page} + offset{" "}
                      {step.offset}
                    </b>
                    <b>
                      {step.frame === null
                        ? "This entry is invalid. Translation stops."
                        : "Frame " +
                          step.frame +
                          " × " +
                          t.page +
                          " + " +
                          step.offset +
                          " = " +
                          step.physical}
                    </b>
                    <button onClick={() => replay(-1)}>Close lookup</button>
                  </div>
                )}
              </>
            )}
            <button className="primary" onClick={() => grade(true)}>
              Check
            </button>
            {checked && (
              <p role="status">
                {first === -1
                  ? "All answers for this workload are correct."
                  : "Row " +
                    (first + 1) +
                    (states[first] === "empty"
                      ? " is blank."
                      : " needs another look.")}
              </p>
            )}
          </>
        )}
        {task.rubric && (
          <label>
            Your observations
            <textarea
              value={draft.notes ?? ""}
              onChange={(e) => edit("notes", e.target.value)}
            />
          </label>
        )}
        <button onClick={() => reveal(!show)}>
          {show
            ? "Hide solution"
            : n === 5
              ? "Show self-review rubric"
              : "Reveal solution"}
        </button>
        {show && task.rubric && <p>{task.rubric}</p>}
      </section>
    </div>
  );
}
