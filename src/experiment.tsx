import React, { useState, useEffect, useRef } from "react";
import type { Experiment } from "./experiments/types";
import { ActivityView } from "./visual";
export function ExperimentLab({ lab, id }: { lab: Experiment; id: number }) {
  const defaults = lab.fields.map((f) => f[f.length - 1] as number);
  const [values, set] = useState(defaults),
    [index, seek] = useState(0),
    [play, start] = useState(false);
  const [answer, edit] = useState(""),
    [feedback, check] = useState(false);
  const [saved, pin] = useState<number[]>();
  const [rows, result] = lab.simulate(...values);
  const end = index === rows.length;
  const current = rows[index - 1];
  const scroll = useRef<HTMLDivElement>(null);
  function reset(next: number[]) {
    set(next);
    seek(0);
    start(false);
    check(false);
    edit("");
  }
  function step(next: number) {
    start(false);
    seek(next);
  }
  useEffect(() => {
    if (!play) return;
    if (end) {
      start(false);
      return;
    }
    const timer = setTimeout(() => seek(index + 1), 500);
    return () => clearTimeout(timer);
  }, [play, index, end]);
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [index]);
  return (
    <div className="lab">
      <aside className="panel">
        <small>Playground challenge</small>
        <h2>Experiment</h2>
        <p>{lab.description}</p>
        {lab.fields.map(([name, options, max], i) => {
          const change = (value: number) =>
            reset(values.map((v, j) => (j === i ? value : v)));
          return (
            <label key={name}>
              {name}
              {Array.isArray(options) ? (
                <select
                  value={values[i]}
                  onChange={(e) => change(Number(e.target.value))}
                >
                  {options.map((x, j) => (
                    <option key={j} value={j}>
                      {x}
                    </option>
                  ))}
                </select>
              ) : (
                <>
                  <output className="reading">{values[i]}</output>
                  <input
                    aria-label={name}
                    type="range"
                    min={options}
                    max={max}
                    value={values[i]}
                    onChange={(e) => change(Number(e.target.value))}
                  />
                </>
              )}
            </label>
          );
        })}
        <button onClick={() => pin(values)}>Pin settings</button>
        <button onClick={() => reset(defaults)}>Defaults</button>
        {saved && (
          <div className="snapshot">
            <small>
              {saved
                .map((v, i) => {
                  const [name, options] = lab.fields[i];
                  return (
                    name + " · " + (Array.isArray(options) ? options[v] : v)
                  );
                })
                .join(", ")}
            </small>
            <br />
            <button onClick={() => reset(saved)}>Restore pinned</button>
            <button onClick={() => pin(undefined)}>Clear</button>
          </div>
        )}
      </aside>
      <section className="panel">
        <h2>Make a prediction</h2>
        <label>
          {lab.predict}
          <input
            inputMode="text"
            placeholder="Your estimate"
            value={answer}
            onChange={(e) => {
              edit(e.target.value);
              check(false);
            }}
          />
        </label>
        <button onClick={() => check(true)}>Check</button>
        {feedback && (
          <p role="status">
            {!answer.trim()
              ? "Enter a number."
              : Number(answer) === result
                ? "Correct. Step through to see why."
                : "Try again. Follow the events below."}
          </p>
        )}
        <hr />
        <div className="tools">
          <button
            className="primary"
            disabled={end}
            onClick={() => step(index + 1)}
          >
            Step
          </button>
          <button disabled={end} onClick={() => start(!play)}>
            {play ? "Pause" : "Play"}
          </button>
          <button disabled={index === 0} onClick={() => step(index - 1)}>
            Back
          </button>
          <button onClick={() => step(0)}>Restart</button>
          <button onClick={() => step(rows.length)}>Run to end</button>
        </div>
        <div className="row">
          <input
            type="range"
            aria-label="Event"
            min={0}
            max={rows.length}
            value={index}
            onChange={(e) => step(Number(e.target.value))}
          />
          <small>
            {index}/{rows.length}
          </small>
        </div>
        <ActivityView id={id} rows={rows.slice(0, index)} values={values} />
        {current ? (
          <div className="readouts">
            {current.map((value, i) => (
              <div key={i}>
                <small>{lab.columns[i]}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        ) : (
          <p>Step to inspect the first event, or run to see the full trace.</p>
        )}
        {end && (
          <div className="outcome" role="status">
            <b>
              {lab.predict} · {result}
            </b>
            {saved && (
              <p>
                Pinned result · {lab.simulate(...saved)[1]} · Change{" "}
                {result - lab.simulate(...saved)[1]}
              </p>
            )}
          </div>
        )}
        <div className="table-scroll events" ref={scroll}>
          <table>
            <thead>
              <tr>
                <th>#</th>
                {lab.columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, index).map((row, i) => (
                <tr key={i}>
                  <th>{i + 1}</th>
                  {row.map((value, j) => (
                    <td key={j}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
