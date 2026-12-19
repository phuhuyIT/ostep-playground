import { useState } from "react";
import { difference, sampleRows, type Task } from "./tasks";
import { baseRepo, readEvidence, saveFile } from "./work";
import capture from "../../kits/capture.py?raw";
import { hits, translate, segments, pages } from "./trace";
import tlb from "../../kits/tlb.c?raw";
import "./workbook.css";

type Store = <T>(key: string, initial: T) => readonly [T, (v: T) => void];
const keys: Record<string, string> = {
  "ch08.sim.q05": "200",
  "ch16.sim.q02": "19 108 20 107",
  "ch20.sim.q01": "1 1",
  "ch10.sim.q01": "30",
};
function Trace({
  segment,
  store,
  id,
}: {
  segment: boolean;
  store: Store;
  id: string;
}) {
  const presets = segment ? segments : pages;
  const [d, save] = store("trace." + id, {
    raw: presets[0].join(" "),
    size: "3",
    policy: "FIFO",
    answer: "",
  });
  const [status, set] = useState("");
  function edit(update: Partial<typeof d>) {
    save({ ...d, ...update });
    set("");
  }
  function grade(reveal: boolean) {
    try {
      if (!/^\d+(?:[\s,]+\d+)*$/.test(d.raw.trim()))
        throw Error("Enter nonnegative integers separated by spaces.");
      const stream = d.raw
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (stream.length > 256 || !stream.every(Number.isSafeInteger))
        throw Error("Use up to 256 safe integers.");
      const result = segment
        ? stream.map(translate)
        : hits(stream, Number(d.size), d.policy);
      const expected = result.join(" ");
      const mismatch = difference(d.answer.toUpperCase(), expected);
      set(
        reveal
          ? expected
          : mismatch < 0
            ? "Every step matches."
            : "Check step " + (mismatch + 1) + ".",
      );
    } catch (e) {
      set(String(e));
    }
  }
  return (
    <details>
      <summary>Practice this trace in the browser</summary>
      <p>
        {segment
          ? "Use the Q1 layout with two 20-byte segments. Enter a physical address or F for a fault."
          : "Start with empty frames. Enter H for a hit or M for a miss."}{" "}
        Separate answers with spaces.
      </p>
      {presets.map((row, i) => (
        <button key={i} onClick={() => edit({ raw: row.join(" ") })}>
          Seed {i}
        </button>
      ))}
      <label>
        {segment ? "Virtual addresses" : "Page references"}
        <input value={d.raw} onChange={(e) => edit({ raw: e.target.value })} />
      </label>
      {!segment && (
        <>
          <label>
            Frames
            <input
              type="number"
              min="1"
              max="64"
              value={d.size}
              onChange={(e) => edit({ size: e.target.value })}
            />
          </label>
          <label>
            Policy
            <select
              value={d.policy}
              onChange={(e) => edit({ policy: e.target.value })}
            >
              {["FIFO", "LRU", "MRU", "OPT"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </>
      )}
      <label>
        Trace answer
        <input
          value={d.answer}
          onChange={(e) => edit({ answer: e.target.value })}
        />
      </label>
      <button onClick={() => grade(false)}>Check trace</button>{" "}
      <button onClick={() => grade(true)}>Reveal trace</button>
      <p role="status">{status}</p>
    </details>
  );
}
function Chart({ raw }: { raw: string }) {
  if (!raw.trim()) return null;
  try {
    const rows = sampleRows(raw);
    const scale = Math.max(...rows.map((r) => Math.abs(r.value))) || 1;
    const values = rows.map((r) => r.value);
    return (
      <div className="plot">
        <p>
          Min {Math.min(...values)} · Mean{" "}
          {values.reduce((s, n) => s + n / rows.length, 0).toPrecision(5)} · Max{" "}
          {Math.max(...values)}
        </p>
        {rows.map(({ label, value }, i) => (
          <div className="sample" key={i}>
            <span>{label}</span>
            <div>
              <div
                style={{
                  width: (Math.abs(value) / scale) * 50 + "%",
                  marginLeft:
                    (value < 0 ? 50 + (value / scale) * 50 : 50) + "%",
                }}
              />
            </div>
            {value}
          </div>
        ))}
      </div>
    );
  } catch (e) {
    return <p role="alert">{String(e)}</p>;
  }
}
export function Workbook({
  task,
  store,
  index,
  labels,
}: {
  task: Task;
  store: Store;
  index: number;
  labels: string[];
}) {
  const { section, chapter, number, id, tool } = task;
  const code = section === "Code";
  const sim = section === "Simulation";
  const command =
    (task.command.match(/^\S+\.py\b/) ? "python3 " : "") + task.command;
  const [draft, set] = store("work." + id, {
    answer: "",
    source: "",
    output: "",
    env: "",
    cmd: command || (chapter === 19 ? "./tlb 64 1000" : ""),
    samples: "",
    reference: "",
    done: false,
  });
  const [error, warn] = useState("");
  const [checked, check] = useState(false);
  const [review, show] = useState(false);
  const [busy, pending] = useState(false);
  const url = "#/chapters/" + chapter + "/homework/";
  const expected = keys[id] || draft.reference;
  const mismatch = difference(draft.answer, expected);
  const edit = (patch: Partial<typeof draft>) => {
    set({ ...draft, ...patch, done: false });
    check(false);
  };
  async function load(file: File, source = false) {
    pending(true);
    warn("");
    try {
      if (file.size > 128000) throw Error("Choose a file up to 128 KB.");
      const raw = await file.text();
      if (!raw.trim() || raw.includes("\0"))
        throw Error("Choose a nonempty text file.");
      if (source) edit({ source: raw });
      else if (file.name.endsWith(".json")) {
        const data = readEvidence(raw, task);
        edit({ output: data.output, cmd: data.command, env: data.environment });
      } else edit({ output: raw });
    } catch (e) {
      warn(String(e));
    } finally {
      pending(false);
    }
  }
  const upload = (source = false) => (
    <label>
      Replace {source ? "source" : "output"} from file
      <input
        type="file"
        accept={source ? ".c,.h,.s,.py,.txt" : ".txt,.json,.log,.csv"}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void load(file, source);
          e.target.value = "";
        }}
      />
    </label>
  );
  return (
    <section className="workbook" data-question={id}>
      <div className="spread">
        <a href="#/homework">All homework</a>
        <select
          aria-label="Question"
          value={index}
          onChange={(e) => (location.hash = url + e.target.value)}
        >
          {labels.map((l, i) => (
            <option key={i} value={i + 1}>
              {l}
            </option>
          ))}
        </select>
        <div className="row">
          {index > 1 && <a href={url + (index - 1)}>← Previous</a>}
          {index < labels.length && <a href={url + (index + 1)}>Next →</a>}
        </div>
      </div>
      <h2>
        {section} · Question {number}
      </h2>
      <p>{task.prompt}</p>
      <details>
        <summary>Hint</summary>
        <p>{task.hint}</p>
      </details>
      <fieldset disabled={busy}>
        <div className="workgrid">
          <div>
            <h3>{sim ? "Prediction" : "Your work"}</h3>
            {(chapter === 16 || chapter === 22) && (
              <Trace id={id} segment={chapter === 16} store={store} />
            )}
            {chapter === 19 && (
              <details>
                <summary>Page timing example for Linux</summary>
                <p>
                  Compile the example and run it with page count and trial
                  count. Paste the output into the plot for nanoseconds per
                  touch.
                </p>
                <pre>cc -O2 -Wall tlb.c -o tlb{"\n"}./tlb 64 1000</pre>
                <button onClick={() => saveFile("tlb.c", tlb)}>
                  Download tlb.c
                </button>
              </details>
            )}
            {code && (
              <>
                <label>
                  Source code
                  <textarea
                    spellCheck={false}
                    value={draft.source}
                    placeholder="Write a solution or open a local source file."
                    onChange={(e) => edit({ source: e.target.value })}
                  />
                </label>
                {upload(true)}
                <button
                  disabled={!draft.source}
                  onClick={() => saveFile(id + ".c", draft.source)}
                >
                  Download source
                </button>
              </>
            )}
            <label>
              {sim ? "Predicted result" : "Observations and explanation"}
              <textarea
                value={draft.answer}
                placeholder={
                  keys[id]
                    ? "Enter numbers in order, separated by spaces."
                    : "Record your reasoning and results here."
                }
                onChange={(e) => edit({ answer: e.target.value })}
              />
            </label>
            {!keys[id] && (
              <details>
                <summary>Compare with a known result</summary>
                <label>
                  Expected text from your reference run
                  <textarea
                    value={draft.reference}
                    onChange={(e) => edit({ reference: e.target.value })}
                  />
                </label>
              </details>
            )}
            {expected.trim() && (
              <>
                <button
                  disabled={!draft.answer.trim()}
                  onClick={() => check(true)}
                >
                  {keys[id] ? "Check numbers" : "Compare words"}
                </button>
                {checked && (
                  <p role="status">
                    {mismatch < 0
                      ? "Matches " +
                        (keys[id] ? "the numeric key." : "your reference.")
                      : "First difference at position " + (mismatch + 1) + "."}
                  </p>
                )}
              </>
            )}
            <details onToggle={(e) => show(e.currentTarget.open)}>
              <summary>Self-review criteria</summary>
              <p>{task.review}</p>
            </details>
            <button
              aria-pressed={draft.done}
              disabled={!draft.done && (!review || !draft.answer.trim())}
              onClick={() => set({ ...draft, done: !draft.done })}
            >
              {draft.done ? "✓ Reviewed · Reopen" : "Mark self-reviewed"}
            </button>
            <p>
              Write an answer and open the criteria to mark your review. Drafts
              stay in this browser.
            </p>
            <button
              onClick={() =>
                saveFile(
                  id + "-notes.txt",
                  [
                    task.prompt,
                    draft.answer,
                    draft.source,
                    draft.env,
                    draft.cmd,
                    draft.output,
                    draft.samples,
                  ].join("\n\n"),
                )
              }
            >
              Export notes
            </button>
          </div>
          <div>
            <h3>Local experiment</h3>
            <p>
              {tool ? (
                <>
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={baseRepo + "/tree/master/" + tool}
                  >
                    Open {tool} ↗
                  </a>{" "}
                  and follow its README.{" "}
                </>
              ) : null}
              {sim
                ? "Run the Python tool locally. Record your prediction before checking the output."
                : code
                  ? "Build and test on your own Unix system. This editor saves text only."
                  : "Collect real measurements locally. Record units and system details."}
            </p>
            <label>
              Command
              <input
                value={draft.cmd}
                onChange={(e) => edit({ cmd: e.target.value })}
              />
            </label>
            <details>
              <summary>Capture a local run</summary>
              <p>
                Save the helper in your working directory. Review the command
                before running it in your terminal. Import the resulting JSON
                below. For interactive programs or large traces, paste a short
                excerpt instead.
              </p>
              <button
                onClick={() =>
                  saveFile("capture.py", capture.replace("QUESTION_ID", id))
                }
              >
                Download capture.py
              </button>
              <pre>python3 capture.py {draft.cmd || "./your-program"}</pre>
            </details>
            <label>
              Environment and units
              <input
                value={draft.env}
                onChange={(e) => edit({ env: e.target.value })}
              />
            </label>
            {upload()}
            {error && <p role="alert">{error}</p>}
            <label>
              Local output
              <textarea
                spellCheck={false}
                value={draft.output}
                onChange={(e) => edit({ output: e.target.value })}
              />
            </label>
            <details open={section === "Measurement"}>
              <summary>Plot measurements</summary>
              <label>
                One label and value per line
                <textarea
                  value={draft.samples}
                  placeholder={"1 page,3.4\n2 pages,3.6"}
                  onChange={(e) => edit({ samples: e.target.value })}
                />
              </label>
              <Chart raw={draft.samples} />
            </details>
          </div>
        </div>
      </fieldset>
    </section>
  );
}
