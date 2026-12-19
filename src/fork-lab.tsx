import React, { useState } from "react";
import { buildTree, diagram, edges, forkTasks } from "./fork";
import { short, long } from "./forks.json";
type Draft = Record<string, string>;
export function ForkLab({
  q,
  store,
}: {
  q: number;
  store: (key: string, start: Draft) => readonly [Draft, (next: Draft) => void];
}) {
  const useDraft = store;
  const [draft, set] = useDraft("fork." + q, {});
  const [show, reveal] = useState(false),
    [feedback, check] = useState(""),
    [hint, toggle] = useState(false);
  const task = forkTasks[q - 1],
    seed = Number(draft.seed ?? 0),
    prob = Number(draft.p ?? 7),
    local = draft.local === "yes";
  const actions =
    q === 4
      ? ["a+b", "b+c", "c+d", "c+e", "c-"]
      : q === 2
        ? long[prob - 1]
        : short[seed].slice(0, Number(draft.length ?? 5));
  const incremental = q === 1 || q === 3;
  const step = incremental
    ? Math.min(actions.length, Number(draft.step ?? 1))
    : actions.length;
  const ops = actions.slice(0, step),
    tree = buildTree(ops, local);
  const key = [seed, prob, local, step].join(".");
  const reverse = q === 3 || q === 6;
  const answer = draft[key] ?? "";
  function edit(k: string, v: string) {
    set({ ...draft, [k]: v });
    check("");
    reveal(false);
  }
  function grade() {
    const text = answer.replace(/\s/g, "");
    if (!text) return check("Enter a prediction first.");
    const parts = text.split(",");
    try {
      let correct = false;
      if (q === 2) correct = Number(text) === tree.size;
      else if (q === 3) correct = text === ops.at(-1);
      else if (q === 6)
        correct =
          parts.length === step && edges(buildTree(parts)) === edges(tree);
      else correct = parts.sort().join(",") === edges(tree);
      check(
        correct
          ? "Correct. Review your reasoning against the tree."
          : "Try again. Check each parent and the number of actions.",
      );
    } catch (e) {
      check((e as Error).message);
    }
  }
  return (
    <div className="lab">
      <aside className="panel">
        <h2>Question {q} of 6</h2>
        <div className="numbers">
          {forkTasks.map((_, i) => (
            <a
              key={i}
              href={"#/chapters/5/homework/" + (i + 1)}
              className={q === i + 1 ? "active" : ""}
            >
              {i + 1}
            </a>
          ))}
        </div>
        <p>{task.prompt}</p>
        <small>Book homework · Simulation, paraphrased</small>
        {q === 2 ? (
          <label>
            Fork probability · {prob / 10}
            <input
              type="range"
              min={1}
              max={9}
              value={prob}
              onChange={(e) => edit("p", e.target.value)}
            />
          </label>
        ) : q === 4 ? (
          <label>
            Adoption
            <select
              value={local ? "yes" : "no"}
              onChange={(e) => edit("local", e.target.value)}
            >
              <option value="no">Default</option>
              <option value="yes">Local parent (-R)</option>
            </select>
          </label>
        ) : (
          <>
            <label>
              Seed
              <select
                value={seed}
                onChange={(e) => edit("seed", e.target.value)}
              >
                {[10, 1, 2, 3].map((v, i) => (
                  <option key={v} value={i}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Actions · {actions.length}
              <input
                type="range"
                min={2}
                max={12}
                value={actions.length}
                onChange={(e) => edit("length", e.target.value)}
              />
            </label>
          </>
        )}
        <p>
          Start at a. The action a+b creates child b. The action b- removes b.
        </p>
        <button onClick={() => toggle(!hint)}>Hint</button>
        {hint && <p>{task.hint}</p>}
      </aside>
      <section className="panel">
        <h2>{reverse ? "Find the actions" : "Predict the tree"}</h2>
        {incremental && (
          <>
            <button
              disabled={step === 1}
              onClick={() => edit("step", String(step - 1))}
            >
              Previous
            </button>{" "}
            Step {step}/{actions.length}{" "}
            <button
              disabled={step === actions.length}
              onClick={() => edit("step", String(step + 1))}
            >
              Next
            </button>
          </>
        )}
        {q === 3 && (
          <>
            <h3>Before</h3>
            <pre className="log">{diagram(buildTree(ops.slice(0, -1)))}</pre>
            <h3>After</h3>
          </>
        )}
        <pre className="log">{reverse ? diagram(tree) : ops.join(", ")}</pre>
        <label>
          {q === 2
            ? "Living processes, including a"
            : q === 3
              ? "One action"
              : q === 6
                ? step + " comma-separated actions"
                : "Parent+child pairs, comma-separated, or a for root only"}
          <input value={answer} onChange={(e) => edit(key, e.target.value)} />
        </label>
        <button className="primary" onClick={grade}>
          Check
        </button>
        <button onClick={() => reveal(!show)}>
          {show ? "Hide" : "Reveal solution"}
        </button>
        {feedback && <p role="status">{feedback}</p>}
        {show && (
          <>
            <pre className="log">
              {reverse
                ? q === 3
                  ? ops.at(-1)
                  : ops.join(", ")
                : diagram(tree)}
            </pre>
            <p>
              {tree.size} living · {task.hint}
            </p>
          </>
        )}
        {[2, 4, 6].includes(q) && (
          <label>
            Compare your observations
            <textarea
              value={draft.notes ?? ""}
              onChange={(e) => set({ ...draft, notes: e.target.value })}
            />
          </label>
        )}
      </section>
    </div>
  );
}
