export const forkTasks = [
  {
    prompt:
      "Predict the tree after each action for seed 10. Then change the seed or extend the trace.",
    hint: "A fork adds one edge from the process on the left to the new child.",
  },
  {
    prompt:
      "Compare final trees after 100 actions as the probability of a fork increases from 0.1 to 0.9.",
    hint: "A successful fork adds one process. An exit removes one process. The root cannot exit.",
  },
  {
    prompt: "Infer the most recent action from each consecutive pair of trees.",
    hint: "Identify the label that appeared or disappeared. Check the parent of a new process.",
  },
  {
    prompt:
      "Predict what happens to d and e when c exits. Compare default adoption with local reparenting.",
    hint: "In the default model descendants move to a. Local reparenting moves direct children to the exiting process’s parent.",
  },
  {
    prompt:
      "Construct the final tree from the full sequence of actions. Try multiple seeds.",
    hint: "Remove exited children and update parent links before continuing.",
  },
  {
    prompt:
      "Reconstruct one possible history from the final tree. Explain whether the history is unique.",
    hint: "A child that exits can leave no visible evidence. Extra fork and exit pairs can hide a different history.",
  },
];
export type Tree = Map<string, string>;
export function buildTree(ops: string[], local = false) {
  const tree: Tree = new Map([["a", ""]]);
  const used = new Set(["a"]);
  for (const op of ops) {
    const m = /^([a-zA-Z]{1,2})(?:\+([a-zA-Z]{1,2})|-)$/.exec(op);
    if (!m || !tree.has(m[1]))
      throw Error("Missing process or invalid action · " + op);
    const [, p, c] = m;
    if (c) {
      if (used.has(c)) throw Error("Choose a fresh name for " + c);
      tree.set(c, p);
      used.add(c);
    } else {
      if (p === "a") throw Error("The root cannot exit.");
      const descendants = [p];
      if (!local)
        for (const parent of descendants)
          for (const [child, owner] of tree)
            if (owner === parent) descendants.push(child);
      for (const [child, owner] of tree)
        if (descendants.includes(owner))
          tree.set(child, local ? tree.get(p)! : "a");
      tree.delete(p);
    }
  }
  return tree;
}
export function edges(tree: Tree) {
  return (
    [...tree]
      .filter(([id]) => id !== "a")
      .map(([id, parent]) => parent + "+" + id)
      .sort()
      .join(",") || "a"
  );
}
export function diagram(tree: Tree) {
  function lines(id: string, prefix: string): string[] {
    const children = [...tree].filter(([, parent]) => parent === id);
    return children.flatMap(([child], i) => {
      const last = i === children.length - 1;
      return [
        prefix + (last ? "└─ " : "├─ ") + child,
        ...lines(child, prefix + (last ? "   " : "│  ")),
      ];
    });
  }
  return ["a", ...lines("a", "")].join("\n");
}
