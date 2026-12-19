import React, { useState, useEffect } from "react";
import {
  schedule,
  check,
  pages,
  translate,
  interleave,
  policies,
  questions,
  type Policy,
} from "./model";
import { MemoryMap, type memoryReplay } from "./memory";
type Draft = Record<string, string>;
export function Homework({
  n,
  store,
}: {
  n: number;
  store: (
    key: string,
    initial: Draft,
  ) => readonly [Draft, (value: Draft) => void];
}) {
  const useDraft = store;
  const [draft, set] = useDraft("question." + n, {});
  const [hint, hints] = useState(false),
    [show, reveal] = useState(false),
    [checked, grade] = useState(false);
  const question = questions[n - 1];
  const field = (key: string) => ({
    value: draft[key] ?? "",
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      set({ ...draft, [key]: e.target.value });
      grade(false);
    },
  });
  const rows = policies.slice(0, n === 3 ? 3 : 2).flatMap((policy) =>
    schedule(question.jobs, policy).metrics.map((values, i) => ({
      label: policy + " · J" + i,
      values,
    })),
  );
  const errors = rows
    .flatMap(({ values, label }) =>
      values.map((x, j) => ({
        name: label + " " + (j ? "turnaround" : "response"),
        status: check(draft[label + j] ?? "", x),
      })),
    )
    .filter((x) => x.status !== "correct");
  return (
    <div className="lab">
      <aside className="panel">
        <h2>Question {n} of 7</h2>
        <div className="numbers">
          {questions.map((_, i) => (
            <a
              key={i}
              className={i + 1 === n ? "active" : ""}
              href={"#/chapters/7/homework/" + (i + 1)}
            >
              {i + 1}
            </a>
          ))}
        </div>
        <p>{question.prompt}</p>
        <small>Simulation · Book homework, paraphrased</small>
        <hr />
        <a className="primary" href={"#/chapters/7/replay/" + n}>
          Replay workload
        </a>
        <button onClick={() => hints(!hint)}>
          {hint ? "Hide hint" : "Hint"}
        </button>
        {hint && <p>{question.hint}</p>}
      </aside>
      <section className="panel">
        <h2>{question.rubric ? "Your explanation" : "Your calculations"}</h2>
        {question.rubric ? (
          <>
            <p>
              Include your inputs and observations. Compare with the rubric when
              ready.
            </p>
            <textarea aria-label="Your explanation" {...field("notes")} />
            {show && <p>{question.rubric}</p>}
          </>
        ) : (
          <>
            <p>All jobs arrive at time zero. Enter times in seconds.</p>
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Response</th>
                  <th>Turnaround</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ label, values }) => (
                  <tr key={label}>
                    <th>{label}</th>
                    {values.map((v, j) => (
                      <td key={j}>
                        <input
                          aria-label={label + (j ? " turnaround" : " response")}
                          inputMode="decimal"
                          {...field(label + j)}
                          aria-invalid={
                            checked &&
                            check(draft[label + j] ?? "", v) !== "correct"
                          }
                        />
                        {show && <b> {v}</b>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="primary" onClick={() => grade(true)}>
              Check
            </button>
            {checked && (
              <p role="status">
                {errors.length
                  ? errors[0].name +
                    (errors[0].status === "empty"
                      ? " is blank."
                      : " needs another look.")
                  : "All values are correct."}
              </p>
            )}
          </>
        )}
        <button onClick={() => reveal(!show)}>
          {show
            ? "Hide"
            : question.rubric
              ? "Show self-review rubric"
              : "Reveal answers"}
        </button>
      </section>
    </div>
  );
}
const list = (s: string) => s.trim().split(/[ ,]+/).map(Number);
export function Simulation({
  id,
  q,
  replay,
  schedulerCase,
  initialTick = 0,
}: {
  schedulerCase?: { args: number[] };
  initialTick?: number;
  id: number;
  q: number;
  replay?: ReturnType<typeof memoryReplay>;
}) {
  const [time, seek] = useState(initialTick),
    [running, play] = useState(false),
    [speed, pace] = useState(2);
  const [jobs, edit] = useState(
    schedulerCase
      ? schedulerCase.args.slice(1).join(", ")
      : id === 7 && q
        ? questions[q - 1].jobs.join(", ")
        : "3, 2, 1",
  );
  const [quantum, setQ] = useState(String(schedulerCase?.args[0] ?? 1)),
    [policy, choose] = useState<Policy>(
      [1, 2, 4, 6].includes(q) ? "SJF" : "RR",
    );
  const [predict, guess] = useState(-1),
    [compare, toggle] = useState(false);
  const [base, move] = useState(String(replay?.base ?? 1000)),
    [limit, bound] = useState(String(replay?.limit ?? 100)),
    [address, setAddress] = useState(String(replay?.address ?? 99));
  const [refs, access] = useState("1, 2, 3, 1, 4, 2"),
    [slots, resize] = useState("3"),
    [lru, change] = useState(false);
  const [order, run] = useState("ABABAB");
  const [names, link] = useState(["notes", "copy"]);
  const reset = () => {
    play(false);
    seek(0);
    guess(-1);
  };
  const input = (label: string, value: string, update: (v: string) => void) => (
    <label>
      {label}
      <input
        value={value}
        onChange={(e) => {
          reset();
          update(e.target.value);
        }}
      />
    </label>
  );
  const lengths = list(jobs),
    sequence = list(refs);
  let length = 0,
    view: React.ReactNode,
    controls: React.ReactNode;
  if (id === 7) {
    controls = (
      <>
        {input("Job lengths in seconds", jobs, edit)}
        <label>
          Policy
          <select
            value={policy}
            onChange={(e) => {
              reset();
              if (!Number.isInteger(+quantum) || +quantum < 1 || +quantum > 500)
                setQ("1");
              choose(e.target.value as Policy);
            }}
          >
            {policies.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        {policy === "RR" && input("Quantum in seconds", quantum, setQ)}
        <p>All jobs arrive at time zero. Ties follow input order.</p>
        <button onClick={() => toggle(!compare)}>
          {compare ? "Hide comparison" : "Compare policies"}
        </button>
      </>
    );
    try {
      if (!/^\d+(?:[ ,]+\d+)*$/.test(jobs.trim()) || !/^\d+$/.test(quantum))
        throw Error();
      const { trace, metrics } = schedule(lengths, policy, Number(quantum));
      length = trace.length;
      const visible = trace.slice(0, time);
      view = (
        <>
          <h2>CPU timeline</h2>
          <p>
            {policy === "RR"
              ? "Round robin cycles through unfinished jobs."
              : policy === "SJF"
                ? "Shortest job first runs each job to completion."
                : "First in, first out follows the input order."}
          </p>
          <div className="trace">
            {visible.slice(-48).map((job, i) => (
              <span key={i} className={"job j" + job}>
                J{job}
                <small>{Math.max(0, time - 48) + i}</small>
              </span>
            ))}
            {!time && "Step to reveal the first job."}
          </div>
          <p role="status">
            {time > 0 &&
              "At second " + (time - 1) + ", J" + trace[time - 1] + " ran. "}
            {predict >= 0 &&
              (predict === trace[time - 1]
                ? "Correct prediction."
                : "You predicted J" + predict + ".")}
          </p>
          {time < length && (
            <div className="row choices">
              Predict next{" "}
              {lengths.map((v, i) => (
                <button
                  disabled={
                    running || visible.filter((x) => x === i).length === v
                  }
                  key={i}
                  onClick={() => {
                    guess(i);
                    seek(time + 1);
                  }}
                >
                  J{i}
                </button>
              ))}
            </div>
          )}
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th>Left</th>
                <th>Response</th>
                <th>Turnaround</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map(([r, t], i) => (
                <tr key={i}>
                  <th>
                    <span className={"job j" + i}>J{i}</span>
                  </th>
                  <td>{lengths[i] - visible.filter((x) => x === i).length}</td>
                  <td>{r < time ? r : "—"}</td>
                  <td>{t <= time ? t : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {compare && (
            <>
              <h3>Mean times in seconds · RR quantum {quantum}</h3>
              {policies.map((p) => {
                const results = schedule(lengths, p, +quantum).metrics;
                return (
                  <p key={p}>
                    <b>{p}</b> ·{" "}
                    {["response", "turnaround"]
                      .map(
                        (label, i) =>
                          label +
                          " " +
                          (
                            results.reduce((s, r) => s + r[i], 0) /
                            results.length
                          ).toFixed(2),
                      )
                      .join(" · ")}
                  </p>
                );
              })}
            </>
          )}
        </>
      );
    } catch {
      view = (
        <p role="alert">
          Enter one to six whole job lengths and a quantum between 1 and 500.
        </p>
      );
    }
  } else if (id === 15 || id === 18) {
    const paging = id === 18;
    controls = (
      <>
        {input("Virtual address", address, setAddress)}
        {paging ? (
          <p>Four pages of 64 bytes map to frames 3, 1, 5 and 2.</p>
        ) : (
          <>
            {input("Base", base, move)}
            {input("Limit (length)", limit, bound)}
          </>
        )}
      </>
    );
    const page = Math.floor(+address / 64),
      offset = +address % 64,
      frame = [3, 1, 5, 2][page];
    const result = paging
      ? frame === undefined
        ? null
        : frame * 64 + offset
      : translate(+base, +limit, +address);
    const valid = [address, base, limit].every(
      (v) => /^\d+$/.test(v) && +v <= 999999,
    );
    length = valid ? 2 : 0;
    view = (
      <>
        <h2>Address lookup</h2>
        {valid ? (
          <div className="steps">
            {!paging && (
              <MemoryMap
                base={+base}
                limit={+limit}
                address={+address}
                stage={time}
                physical={replay?.physical}
                size={replay?.size}
              />
            )}
            <b>Virtual · {address}</b>
            {time > 0 && (
              <b>
                {paging
                  ? "Page " + page + " · offset " + offset
                  : address + (result === null ? " ≥ " : " < ") + limit}
              </b>
            )}
            {time === 2 && (
              <b>
                {result === null
                  ? "Address fault"
                  : (paging
                      ? "Frame " + frame + " × 64 + " + offset
                      : base + " + " + address) +
                    " = " +
                    result +
                    " physical"}
              </b>
            )}
          </div>
        ) : (
          <p>Use whole numbers from 0 to 999999.</p>
        )}
      </>
    );
  } else if (id === 22) {
    controls = (
      <>
        {input("Page references", refs, access)}
        {input("Frames (1–8)", slots, resize)}
        <button
          onClick={() => {
            change(!lru);
            reset();
          }}
        >
          Switch to {lru ? "FIFO" : "LRU"}
        </button>
      </>
    );
    const valid =
      sequence.length <= 32 &&
      /^\d+(?:[ ,]+\d+)*$/.test(refs.trim()) &&
      sequence.every((x) => x <= 999) &&
      /^[1-8]$/.test(slots);
    const trace = valid ? pages(sequence, +slots, lru ? "LRU" : "FIFO") : [];
    length = trace.length;
    view = (
      <>
        <h2>{lru ? "Least recently used" : "First in, first out"}</h2>
        {valid ? (
          <ol>
            {trace.slice(0, time).map((r, i) => (
              <li key={i}>
                Page {r.page} · {r.hit ? "Hit" : "Fault " + r.faults}
                {r.evicted != null ? " · Evict " + r.evicted : ""}{" "}
                <b>[ {r.frames.join(" | ")} ]</b>
              </li>
            ))}
            {!time && "All frames are empty."}
          </ol>
        ) : (
          "Enter up to 32 pages from 0 to 999 and 1–8 frames."
        )}
      </>
    );
  } else if (id === 26) {
    controls = (
      <>
        <p>
          Two threads each add one to a shared counter. Choose A or B for each
          instruction.
        </p>
        {input("Instruction order", order, (v) => run(v.toUpperCase()))}
        {["AAABBB", "ABABAB"].map((o) => (
          <button
            key={o}
            onClick={() => {
              reset();
              run(o);
            }}
          >
            {o}
          </button>
        ))}
      </>
    );
    const trace =
      order.length === 6 &&
      order.split("A").length === 4 &&
      order.split("B").length === 4
        ? interleave(order)
        : [];
    length = trace.length;
    view = (
      <>
        <h2>Shared counter · {trace[time - 1]?.shared ?? 0}</h2>
        {length ? (
          <table>
            <thead>
              <tr>
                <th>Instruction</th>
                <th>A</th>
                <th>B</th>
                <th>Shared</th>
              </tr>
            </thead>
            <tbody>
              {trace.slice(0, time).map((r, i) => (
                <tr key={i}>
                  <th>{r.action}</th>
                  <td>{r.a}</td>
                  <td>{r.b}</td>
                  <td>{r.shared}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Use three As and three Bs.</p>
        )}
        {time === 6 &&
          (trace[5].shared === 1
            ? "Both threads loaded zero. The last store overwrote the first increment."
            : "The second load saw the first store.")}
      </>
    );
  } else {
    controls = (
      <>
        <p>Two filenames share one inode. No process has the file open.</p>
        {names.map((name) => (
          <button
            key={name}
            onClick={() => link(names.filter((x) => x !== name))}
          >
            Unlink {name}
          </button>
        ))}
        <button onClick={() => link(["notes", "copy"])}>Restore both</button>
      </>
    );
    view = (
      <>
        <h2>
          Inode 42 · {names.length} {names.length === 1 ? "link" : "links"}
        </h2>
        <div className="steps">
          {names.map((name) => (
            <b key={name}>{name} → inode 42 → Hello, world!</b>
          ))}
          {!names.length &&
            "The final link is gone. The inode and data blocks can be reclaimed."}
        </div>
      </>
    );
  }
  useEffect(() => {
    if (!running) return;
    if (time >= length) {
      play(false);
      return;
    }
    const t = setTimeout(() => seek(time + 1), 1000 / speed);
    return () => clearTimeout(t);
  }, [time, running, length, speed]);
  return (
    <div className="lab">
      <aside className="panel">
        <h2>Experiment</h2>
        {schedulerCase ? (
          <a className="primary" href="#/projects/schedule">
            Back to C lab
          </a>
        ) : q ? (
          <a
            className="primary"
            href={replay?.back ?? "#/chapters/7/homework/" + q}
          >
            Back to question {q}
          </a>
        ) : (
          <small>Playground challenge</small>
        )}
        {controls}
      </aside>
      <section className="panel">
        {length > 0 && (
          <div className="play">
            <div className="row choices">
              <button
                className="primary"
                disabled={time === length}
                onClick={() => {
                  play(false);
                  guess(-1);
                  seek(time + 1);
                }}
              >
                Step
              </button>
              <button
                disabled={time === length}
                onClick={() => {
                  guess(-1);
                  play(!running);
                }}
              >
                {running ? "Pause" : "Run"}
              </button>
              <button
                disabled={!time}
                onClick={() => {
                  play(false);
                  guess(-1);
                  seek(time - 1);
                }}
              >
                Back
              </button>
              <button onClick={reset}>Restart</button>
              <select
                aria-label="Steps per second"
                value={speed}
                onChange={(e) => pace(+e.target.value)}
              >
                {[1, 2, 5, 20].map((x) => (
                  <option key={x} value={x}>
                    {x}/s
                  </option>
                ))}
              </select>
            </div>
            <div className="row">
              <input
                type="range"
                aria-label="Seek"
                min="0"
                max={length}
                value={time}
                onChange={(e) => {
                  play(false);
                  guess(-1);
                  seek(+e.target.value);
                }}
              />
              {time}/{length}
            </div>
          </div>
        )}
        {view}
      </section>
    </div>
  );
}
