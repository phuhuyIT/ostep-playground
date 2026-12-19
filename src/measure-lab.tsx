import React, { useState } from "react";
import starter from "../kits/measure.c?raw";
import { measurement, parseSamples } from "./measure";
type Draft = Record<string, string>;
export function Measurement({
  store,
}: {
  store: (key: string, start: Draft) => readonly [Draft, (next: Draft) => void];
}) {
  const useDraft = store;
  const [draft, set] = useDraft("measure.linux.v1", {});
  const [error, report] = useState(false);
  const source = draft.code ?? starter;
  const [show, toggle] = useState(false);
  const data = draft.raw ? parseSamples(draft.raw) : null;
  const [metric, select] = useState(0);
  const rows =
    data?.samples.map(([zeros, us, total, round]) => [
      total / data.calls,
      round / data.rounds / 2,
      zeros,
      us,
    ]) ?? [];
  const values = rows.map((row) => row[metric]);
  const labels = [
    "Zero-byte read (ns)",
    "Pipe handoff (ns)",
    "Zero deltas per 10,000",
    "Smallest positive delta (µs)",
  ];
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return (
    <div className="lab">
      <aside className="panel">
        <small>Book homework · Local measurement</small>
        <h2>Linux timing lab</h2>
        <p>{measurement[0].prompt}</p>
        <p>
          Review the starter, download it and run these commands on Linux.
          Import the resulting JSON below.
        </p>
        <pre className="log">
          cc -O2 -Wall measure.c -o measure{"\n"}./measure &gt; samples.json
        </pre>
        <a
          className="primary"
          download="measure.c"
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(source)}
        >
          Download measure.c
        </a>
        <p>
          The parent and child share CPU affinity. Seven trials each include
          10,000 timer pairs, 100,000 reads and 5,000 pipe round trips by
          default.
        </p>
      </aside>
      <section className="panel">
        <h2>Timing evidence</h2>
        <details>
          <summary>Edit Linux starter</summary>
          <textarea
            aria-label="Measurement source"
            spellCheck={false}
            value={source}
            onChange={(e) => set({ ...draft, code: e.target.value })}
          />
        </details>
        <label>
          Import samples.json
          <input
            type="file"
            accept="application/json,.json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              try {
                if (file.size > 32768) throw Error();
                const raw = await file.text();
                parseSamples(raw);
                set({ ...draft, raw });
                report(false);
              } catch {
                report(true);
              }
            }}
          />
        </label>
        {error && (
          <p role="alert">
            Invalid measurement file. Any previous valid samples are preserved.
          </p>
        )}
        {data && (
          <>
            <p>
              {data.os} · {data.arch} · CPU {data.cpu} · {data.calls} calls ·{" "}
              {data.rounds} rounds
            </p>
            <label>
              Metric
              <select value={metric} onChange={(e) => select(+e.target.value)}>
                {labels.map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <p>
              Median ·{" "}
              {((sorted[mid] + sorted[sorted.length - 1 - mid]) / 2).toFixed(2)}
            </p>
            {values.map((v, i) => (
              <div className="row measure" key={i}>
                <small>Trial {i + 1}</small>
                <meter
                  value={v}
                  max={Math.max(...values, 1)}
                  aria-label={"Trial " + (i + 1)}
                />
                <b>{v.toFixed(2)}</b>
              </div>
            ))}
            <details>
              <summary>Raw samples</summary>
              <pre className="log">{JSON.stringify(data, null, 2)}</pre>
            </details>
          </>
        )}
        <label>
          Environment, method and interpretation
          <textarea
            value={draft.notes ?? ""}
            onChange={(e) => set({ ...draft, notes: e.target.value })}
          />
        </label>
        <button onClick={() => toggle(!show)}>
          {show ? "Hide rubric" : "Review method"}
        </button>
        {show && (
          <p>
            Describe your machine and any virtualization. A zero delta means the
            timer could not distinguish two calls. A minimum positive delta of
            zero means none was observed. Compare the entire read batch against
            timer resolution. Divide pipe time by two handoffs per round. This
            includes IPC and system call overhead. Discuss trial variation and
            CPU affinity.
          </p>
        )}
      </section>
    </div>
  );
}
