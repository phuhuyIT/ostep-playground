import React, { useState } from "react";
import {
  relocation,
  solutions,
  gradeAddress,
  fraction,
  type Trace,
} from "./relocation";
import { runs, samples } from "./traces.json";
type Draft = Record<string, string>;
export function AddressHomework({
  n,
  store,
}: {
  n: number;
  store: (key: string, initial: Draft) => readonly [Draft, (d: Draft) => void];
}) {
  const useDraft = store;
  const [draft, save] = useDraft("ch15.question." + n, {});
  const [checked, check] = useState(false),
    [shown, reveal] = useState(false),
    [hint, toggle] = useState(false);
  const task = relocation[n - 1];
  const index = task.indices.includes(Number(draft.run))
    ? Number(draft.run)
    : task.indices[0];
  const trace = runs[index];
  function update(key: string, value: string) {
    save({ ...draft, [key]: value });
    check(false);
    if (key === "run") reveal(false);
  }
  const expected = trace ? solutions(n, trace) : [];
  const key = (i: number) => index + "." + i;
  const states = expected.map((value, i) =>
    gradeAddress(draft[key(i)] ?? "", value),
  );
  const problem = states.findIndex((x) => x !== "correct");
  const largest = trace?.addresses.indexOf(Math.max(...trace.addresses));
  const path = "#/chapters/15/replay/" + n + "/" + index + "/";
  const scalar = n === 2 || n === 3;
  return (
    <div className="lab">
      <aside className="panel">
        <h2>Question {n} of 5</h2>
        <div className="numbers">
          {relocation.map((_, i) => (
            <a
              key={i}
              className={i + 1 === n ? "active" : ""}
              href={"#/chapters/15/homework/" + (i + 1)}
            >
              {i + 1}
            </a>
          ))}
        </div>
        <p>{task.prompt}</p>
        <small>Simulation · Book homework, paraphrased</small>
        <hr />
        {task.indices.length > 1 && (
          <label>
            Workload
            <select
              value={index}
              onChange={(e) => update("run", e.target.value)}
            >
              {task.indices.map((i) => (
                <option key={i} value={i}>
                  Seed {runs[i].seed} · {runs[i].size / 1024} KiB virtual
                </option>
              ))}
            </select>
          </label>
        )}
        <button onClick={() => toggle(!hint)}>
          {hint ? "Hide hint" : "Hint"}
        </button>
        {hint && <p>{task.hint}</p>}
      </aside>
      {n === 5 ? (
        <Sweep draft={draft} update={update} />
      ) : (
        <section className="panel">
          <h2>
            Seed {trace.seed} · {trace.addresses.length} addresses
          </h2>
          <p>
            {trace.size} virtual bytes · {trace.physical} physical bytes
          </p>
          <div className="registers">
            <div>
              Base <strong>{trace.base}</strong>
            </div>
            <div>
              Limit <strong>{trace.limit}</strong>
            </div>
          </div>
          {scalar ? (
            <>
              <p>Original virtual addresses</p>
              <div className="va-list">
                {trace.addresses.map((v, i) => (
                  <a key={i} href={path + i} title="Replay this address">
                    {v}
                  </a>
                ))}
              </div>
              <p>
                {n === 2
                  ? "Keep this list fixed. Setting a limit at generation time can change the random sequence."
                  : "Check the entire allocated range, even if the trace touches only some bytes."}
              </p>
            </>
          ) : (
            <p>
              Enter a decimal or hexadecimal physical address, or type{" "}
              <b>fault</b>. Open a virtual address to replay it.
            </p>
          )}
          <table>
            <thead>
              <tr>
                <th>{scalar ? "Register" : "Virtual"}</th>
                <th>{scalar ? "Bytes" : "Physical or fault"}</th>
                {shown && <th>Answer</th>}
              </tr>
            </thead>
            <tbody>
              {expected.map((answer, i) => {
                const label = scalar
                  ? n === 2
                    ? "Minimum limit"
                    : "Maximum base"
                  : "Address " + trace.addresses[i];
                return (
                  <tr key={key(i)}>
                    <th>
                      {scalar ? (
                        label
                      ) : (
                        <a aria-label={"Replay " + label} href={path + i}>
                          {trace.addresses[i]} ↗
                        </a>
                      )}
                    </th>
                    <td>
                      <input
                        aria-label={label}
                        value={draft[key(i)] ?? ""}
                        onChange={(e) => update(key(i), e.target.value)}
                        aria-invalid={checked && states[i] !== "correct"}
                      />
                    </td>
                    {shown && <td>{answer ?? "Fault"}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <button className="primary" onClick={() => check(true)}>
            Check
          </button>
          <button onClick={() => reveal(!shown)}>
            {shown ? "Hide answers" : "Reveal answers"}
          </button>
          {checked && (
            <p role="status">
              {problem === -1
                ? "All answers for this workload are correct."
                : (scalar ? "Your register value" : "Row " + (problem + 1)) +
                  (states[problem] === "empty"
                    ? " is blank."
                    : " needs another look.")}{" "}
              {problem !== -1 && (
                <a href={path + (scalar ? largest : problem)}>Replay address</a>
              )}
            </p>
          )}
          {shown && (
            <p>
              {n === 2
                ? "Add one to the largest virtual address."
                : n === 3
                  ? "Subtract the segment length from physical memory size."
                  : "Translate only addresses below the limit. Add the base to each of those addresses."}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
function Sweep({
  draft,
  update,
}: {
  draft: Draft;
  update: (k: string, v: string) => void;
}) {
  const [show, set] = useState(false);
  const selected = samples.filter(([t]) => draft["seed" + t.seed] === "yes");
  const rows = samples[0].map(({ limit }, i) => ({
    limit,
    mean:
      selected.reduce((sum, series) => sum + fraction(series[i]), 0) /
      selected.length,
  }));
  return (
    <section className="panel">
      <h2>Valid addresses by limit</h2>
      <p>
        Choose seeds to plot 100 addresses per limit for each run. The graph
        averages the selected runs.
      </p>
      <div className="seeds">
        {samples.map(([t]) => (
          <button
            key={t.seed}
            aria-pressed={selected.includes(samples[t.seed - 1])}
            onClick={() =>
              update(
                "seed" + t.seed,
                draft["seed" + t.seed] === "yes" ? "no" : "yes",
              )
            }
          >
            Seed {t.seed}
          </button>
        ))}
      </div>
      {selected.length > 0 && (
        <>
          <figure className="plot">
            <svg
              viewBox="0 0 400 212"
              role="img"
              aria-label="Mean fraction of valid addresses versus byte limit. Values follow in the table."
            >
              {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                <g key={f}>
                  <path
                    d={"M42 " + (178 - f * 160) + "h330"}
                    stroke="currentColor"
                    opacity=".22"
                  />
                  <text x="36" y={182 - f * 160} textAnchor="end">
                    {100 * f}%
                  </text>
                  <text x={42 + 330 * f} y="201" textAnchor="middle">
                    {f * 1024}
                  </text>
                </g>
              ))}
              <polyline
                points={rows
                  .map(
                    ({ mean }, i) =>
                      42 + (330 * i) / 8 + "," + (178 - mean * 160),
                  )
                  .join(" ")}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
              />
              {rows.map(({ mean, limit }, i) => (
                <circle
                  key={limit}
                  r="4"
                  cx={42 + (330 * i) / 8}
                  cy={178 - mean * 160}
                  fill="var(--accent)"
                />
              ))}
            </svg>
            <figcaption>Limit in bytes · mean valid percentage</figcaption>
          </figure>
          <details>
            <summary>View measured values</summary>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Limit</th>
                    {selected.map(([t]) => (
                      <th key={t.seed}>Seed {t.seed}</th>
                    ))}
                    <th>Mean</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ limit, mean }, i) => (
                    <tr key={limit}>
                      <th>{limit}</th>
                      {selected.map((s) => (
                        <td key={s[0].seed}>
                          {Math.round(100 * fraction(s[i]))}%
                        </td>
                      ))}
                      <td>{(100 * mean).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
      {selected.length < 2 && (
        <p>Select at least two seeds to compare samples.</p>
      )}
      <label>
        Explain your result
        <textarea
          value={draft.notes ?? ""}
          onChange={(e) => update("notes", e.target.value)}
        />
      </label>
      <button onClick={() => set(!show)}>
        {show ? "Hide rubric" : "Show self-review rubric"}
      </button>
      {show && (
        <p>
          With a uniform draw, exactly L of 1024 possible addresses pass for
          limit L. The expected fraction is L / 1024. Compare both endpoints and
          one interior value across seeds. Explain why finite samples can
          differ.
        </p>
      )}
    </section>
  );
}
export function memoryReplay(q: number, idx: number, row: number) {
  if (
    !relocation[q - 1]?.indices.includes(idx) ||
    !Number.isInteger(row) ||
    runs[idx].addresses[row] === undefined
  )
    return;
  const t = runs[idx];
  return {
    ...t,
    address: t.addresses[row],
    back: "#/chapters/15/homework/" + q,
  };
}
export function MemoryMap({
  base,
  limit,
  address,
  stage,
  physical,
  size,
}: {
  base: number;
  limit: number;
  address: number;
  stage: number;
  physical?: number;
  size?: number;
}) {
  const virtual = Math.max(size ?? 0, limit, address + 1, 1);
  const total = Math.max(physical ?? 0, base + limit, 1);
  function bar(name: string, capacity: number, start: number, marker?: number) {
    return (
      <div className="memory-row">
        <strong>{name}</strong>
        <div className="memory-bar">
          <span
            style={{
              left: (start / capacity) * 100 + "%",
              width: (limit / capacity) * 100 + "%",
            }}
          />
          {marker !== undefined && (
            <i style={{ left: (marker / capacity) * 100 + "%" }} />
          )}
        </div>
        <div className="spread">
          <small>0</small>
          <small>{capacity - 1}</small>
        </div>
      </div>
    );
  }
  return (
    <div>
      {bar("Virtual window", virtual, 0, address)}
      {bar(
        "Physical window",
        total,
        base,
        stage === 2 && address < limit ? base + address : undefined,
      )}
      <small>
        Shading marks the segment. The vertical line marks the selected byte.
      </small>
    </div>
  );
}
