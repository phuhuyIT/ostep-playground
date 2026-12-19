import React from "react";
import { experiments } from "./experiments/index";
import type { Rows } from "./experiments/types";
export function ActivityView({
  id,
  rows,
  values,
}: {
  id: number;
  rows: Rows;
  values: number[];
}) {
  if (!rows.length) return null;
  if (id === 37) {
    const path = [values[0], ...rows.map((r) => Number(r[1]))];
    return (
      <figure className="plot">
        <svg
          viewBox="0 0 400 158"
          role="img"
          aria-label={"Head positions " + path.join(", ")}
        >
          {[0, 25, 50, 75, 99].map((c) => (
            <g key={c}>
              <path
                d={"M" + (20 + c * 3.6) + " 12v120"}
                stroke="currentColor"
                opacity=".18"
              />
              <text x={20 + c * 3.6} y={149} textAnchor="middle">
                {c}
              </text>
            </g>
          ))}
          <polyline
            fill="none"
            stroke="var(--accent)"
            strokeWidth={2.5}
            points={path
              .map((c, i) => [20 + c * 3.6, 14 + i * 22].join(","))
              .join(" ")}
          />
          {path.map((c, i) => (
            <circle
              key={i}
              cx={20 + c * 3.6}
              cy={14 + i * 22}
              r="4"
              fill="var(--accent)"
            />
          ))}
        </svg>
        <figcaption>Disk cylinder · requests from top to bottom</figcaption>
      </figure>
    );
  }
  if (id === 38) {
    const disks = Array.from({ length: values[0] }, (_, i) => i);
    const stripes = Array.from(new Set(rows.map((r) => r[1])));
    return (
      <div className="table-scroll">
        <table>
          <caption>Stripe placement · P marks parity</caption>
          <thead>
            <tr>
              {disks.map((d) => (
                <th key={d}>D{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stripes.map((s) => (
              <tr key={s}>
                {disks.map((d) => {
                  const data = rows.find((r) => r[1] === s && r[2] === d);
                  return (
                    <td key={d}>
                      {data ? (
                        <b className={"job j" + (Number(s) % 6)}>{data[0]}</b>
                      ) : rows.some((r) => r[1] === s && r[3] === d) ? (
                        "P"
                      ) : (
                        "·"
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if ([3, 8, 9, 10, 19, 36, 49].includes(id)) {
    const cells = id === 10 ? [0, 1] : [id === 3 ? 0 : 1];
    return (
      <div className="timeline">
        {cells.map((k) => (
          <div key={k}>
            <small>
              {id === 10
                ? "Core " + k
                : id === 19
                  ? "Translation lookups"
                  : id === 36
                    ? "CPU work"
                    : id === 49
                      ? "Client"
                      : "CPU ownership"}
            </small>
            <div className="lanes">
              {rows.flatMap((row, i) => {
                const [from, to] = String(row[0]).split("–").map(Number);
                const label = String(row[k]);
                const names: Record<string, string> = {
                  "Other work": "·",
                  "Read status": "R",
                  "Handle interrupt": "I",
                  "Warm cache": "W",
                  Idle: "–",
                  Hit: "H",
                  Miss: "M",
                  Cache: "C",
                  Revalidate: "R",
                };
                const color = ["A", "Hit", "Cache", "Read status"].includes(
                  label,
                )
                  ? 0
                  : ["B", "Miss", "Revalidate", "Handle interrupt"].includes(
                        label,
                      )
                    ? 1
                    : label === "C"
                      ? 2
                      : 5;
                return Array.from(
                  { length: id === 8 ? to - from : 1 },
                  (_, j) => (
                    <span
                      key={i + "-" + j}
                      className={"job j" + color}
                      title={label}
                    >
                      {names[label] ?? label}
                    </span>
                  ),
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (
    [
      1, 5, 6, 11, 14, 17, 20, 21, 23, 29, 31, 34, 35, 40, 41, 44, 46, 47, 50,
      51, 56,
    ].includes(id)
  ) {
    const index: Record<number, number> = { 34: 2, 51: 2 };
    const k = index[id] ?? rows[0].length - 1;
    const points = rows.map((row) => Number(row[k]));
    if (points.some((x) => !Number.isFinite(x) || x < 0)) return null;
    const max = Math.max(...points, 1);
    return (
      <>
        <small>
          {experiments[id].columns[k]} by event · 0 to {max}
        </small>
        <div className="mini-chart" aria-hidden="true">
          {points.map((v, i) => (
            <span
              key={i}
              style={{ height: (v / max) * 100 + "%" }}
              title={String(v)}
            />
          ))}
        </div>
      </>
    );
  }
  return null;
}
