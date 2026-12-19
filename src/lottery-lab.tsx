import React, { useState } from "react";
import { drawJobs, lotteryTasks } from "./lottery";
import { small, trials, study } from "./lottery.json";
type Draft = Record<string, string>;
export function LotteryLab({
  q,
  store,
}: {
  q: number;
  store: (key: string, start: Draft) => readonly [Draft, (next: Draft) => void];
}) {
  const useDraft = store;
  const [draft, set] = useDraft("lottery." + q, {});
  const [show, reveal] = useState(false),
    [checked, check] = useState(false),
    [hint, toggle] = useState(false);
  const task = lotteryTasks[q - 1];
  const seed = Number(draft.seed ?? (q === 1 ? 1 : 0)),
    quantum = Number(draft.quantum ?? 1);
  function edit(k: string, v: string) {
    set({ ...draft, [k]: v });
    check(false);
    if (["seed", "quantum"].includes(k)) reveal(false);
  }
  const jobs =
    q === 1
      ? small[seed - 1].jobs
      : q === 2
        ? [
            [10, 1],
            [10, 100],
          ]
        : [
            [100, 100],
            [100, 100],
          ];
  const runs =
    q === 5
      ? []
      : (q === 1
          ? [small[seed - 1].draws]
          : trials.slice(0, q === 2 ? 100 : 10)
        ).map((draws) => drawJobs(jobs, draws, quantum));
  const run = runs[q === 1 ? 0 : seed];
  const gap = (times: number[]) => Math.max(...times) - Math.min(...times);
  const expected =
    q === 1 ? run.winners : q === 5 ? "" : String(gap(run.finish));
  const field = seed + "-" + quantum;
  const prediction = (draft[field] ?? "").replace(/[ ,]/g, "");
  const series = study.map(({ length, first }) => [
    length,
    first.reduce((s, n) => s + n, 0) / (60 * length),
    1 - 1 / (2 * length),
  ]);
  return (
    <div className="lab">
      <aside className="panel">
        <h2>Question {q} of 5</h2>
        <div className="numbers">
          {lotteryTasks.map((_, i) => (
            <a
              key={i}
              href={"#/chapters/9/homework/" + (i + 1)}
              className={q === i + 1 ? "active" : ""}
            >
              {i + 1}
            </a>
          ))}
        </div>
        <p>{task.prompt}</p>
        <small>Book homework · Simulation, paraphrased</small>
        {q < 5 && (
          <label>
            Seed
            <select value={seed} onChange={(e) => edit("seed", e.target.value)}>
              {runs.length === 1
                ? [1, 2, 3].map((i) => <option key={i}>{i}</option>)
                : runs.map((_, i) => <option key={i}>{i}</option>)}
            </select>
          </label>
        )}
        {q === 4 && (
          <label>
            Quantum
            <select
              value={quantum}
              onChange={(e) => edit("quantum", e.target.value)}
            >
              {[1, 2, 4, 5, 10, 20, 25, 50, 100].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        )}
        <button onClick={() => toggle(!hint)}>Hint</button>
        {hint && <p>{task.hint}</p>}
      </aside>
      <section className="panel">
        {q === 5 ? (
          <>
            <h2>Fairness by job length</h2>
            <p>
              Mean ratio of first to last finish over 30 trials. Both jobs
              receive 100 tickets and a one-tick quantum. The horizontal scale
              is logarithmic.
            </p>
            <figure className="plot">
              <svg
                viewBox="0 0 410 210"
                role="img"
                aria-label="Lottery and stride fairness. Values are in the table below."
              >
                {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                  <g key={f}>
                    <text x="34" y={182 - f * 160} textAnchor="end">
                      {f}
                    </text>
                    <path
                      d={"M40 " + (178 - f * 160) + "h342"}
                      stroke="currentColor"
                      opacity=".2"
                    />
                  </g>
                ))}
                {[1, 10, 100, 1000].map((n, i) => (
                  <text key={n} x={40 + 114 * i} y="200" textAnchor="middle">
                    {n}
                  </text>
                ))}
                {[1, 2].map((i) => (
                  <polyline
                    key={i}
                    points={series
                      .map(
                        (pt) =>
                          40 +
                          114 * Math.log10(pt[0]) +
                          "," +
                          (178 - 160 * pt[i]),
                      )
                      .join(" ")}
                    fill="none"
                    stroke={i === 1 ? "var(--accent)" : "currentColor"}
                    strokeDasharray={i === 2 ? "5 4" : undefined}
                    strokeWidth={2.5}
                  />
                ))}
              </svg>
              <figcaption>
                Length in ticks · Solid lottery · Dashed stride
              </figcaption>
            </figure>
            <details>
              <summary>Compare values</summary>
              <table>
                <thead>
                  <tr>
                    <th>Length</th>
                    <th>Lottery</th>
                    <th>Stride</th>
                  </tr>
                </thead>
                <tbody>
                  {series.map(([n, l, s]) => (
                    <tr key={n}>
                      <th>{n}</th>
                      <td>{l.toFixed(4)}</td>
                      <td>{s.toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        ) : (
          <>
            <h2>
              Seed {seed} · Quantum {quantum}
            </h2>
            {jobs.map(([len, t], i) => (
              <p key={i}>
                Job {i} · {len} ticks · {t} tickets
              </p>
            ))}
            <details open={q === 1}>
              <summary>Random draws</summary>
              <pre className="log">
                {run.events.map((e) => e.draw).join(", ")}
              </pre>
            </details>
            <label>
              {q === 1
                ? "Winning job IDs in order, separated by spaces"
                : "Finish time gap in ticks"}
              <input
                value={draft[field] ?? ""}
                onChange={(e) => edit(field, e.target.value)}
              />
            </label>
            <button className="primary" onClick={() => check(true)}>
              Check
            </button>
            <button onClick={() => reveal(!show)}>
              {show ? "Hide run" : "Run and reveal"}
            </button>
            {checked && (
              <p role="status">
                {!prediction
                  ? "Enter a prediction."
                  : prediction === expected
                    ? "Correct."
                    : "Try again. Check the live ticket total after each finish."}
              </p>
            )}
            {show && (
              <>
                <p>
                  Finish times · {run.finish.join(", ")} · Gap {gap(run.finish)}{" "}
                  ticks
                </p>
                {q === 2 && (
                  <p>
                    Job 0 received an early turn in{" "}
                    {
                      runs.filter((r) => r.winners.slice(0, 10).includes("0"))
                        .length
                    }{" "}
                    of 100 seeds.
                  </p>
                )}
                {(q === 3 || q === 4) && (
                  <p>
                    Mean gap ·{" "}
                    {(
                      runs.reduce((a, b) => a + gap(b.finish), 0) / runs.length
                    ).toFixed(1)}{" "}
                    ticks across ten seeds.
                  </p>
                )}
                <div className="table-scroll events">
                  <table>
                    <thead>
                      <tr>
                        <th>Draw</th>
                        <th>Pool</th>
                        <th>Ticket</th>
                        <th>Job</th>
                      </tr>
                    </thead>
                    <tbody>
                      {run.events.map((e, i) => (
                        <tr key={i}>
                          <td>{e.draw}</td>
                          <td>{e.total}</td>
                          <td>{e.ticket}</td>
                          <td>{e.owner}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
        {q > 1 && (
          <>
            <label>
              Explain the comparison
              <textarea
                value={draft.notes ?? ""}
                onChange={(e) => set({ ...draft, notes: e.target.value })}
              />
            </label>
            <details>
              <summary>Self-review</summary>
              <p>
                {task.hint} Cite measured values and explain why one run is
                insufficient.
              </p>
            </details>
          </>
        )}
      </section>
    </div>
  );
}
