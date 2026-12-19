import { lab, range, type Registry, type Rows } from "./types.ts";
export const network: Registry = {
  47: lab(
    "Remote read latency",
    "Fetch blocks from a remote server. Compare sequential reads with a batch of concurrent requests on uncongested links.",
    [
      ["Blocks", 1, 12, 5],
      ["One-way delay", 1, 10, 3],
      ["Parallel requests", 1, 6, 2],
    ],
    "Block|Sent|Arrives|Returned",
    "Tick of last reply",
    (n, d, k) => {
      const rows = range(n).map((i) => {
        const t = Math.floor(i / k) * 2 * d;
        return [i, t, t + d, t + 2 * d];
      });
      return [rows, Math.ceil(n / k) * 2 * d];
    },
  ),
  48: lab(
    "Retries and duplicate requests",
    "Drop the first reply. Send the same request ID again and compare reading an unchanged file with incrementing a counter.",
    [
      ["Operation", ["Read", "Increment"], 1],
      ["Remember request IDs", ["No", "Yes"], 0],
      ["Lost replies", 1, 4, 1],
    ],
    "Request|Server action|Result|Reply",
    "Final counter starting from 10",
    (op, remember, lost) => {
      let value = 10;
      const rows = range(lost + 1).map((i) => {
        const repeat = i > 0 && remember;
        if (!repeat) value += op;
        return [
          "ID 7",
          repeat ? "Cached reply" : op ? "Increment" : "Read",
          value,
          i < lost ? "Dropped" : "Received",
        ];
      });
      return [rows, value];
    },
  ),
  49: lab(
    "NFS cache freshness",
    "Read once per tick. Another client updates the server before the selected read. Revalidate cached attributes on expiry.",
    [
      ["Cache lifetime", 1, 8, 4],
      ["Write at tick", 1, 8, 2],
    ],
    "Tick|Server|Client action|Read",
    "Stale reads in twelve ticks",
    (ttl, w) => {
      let stale = 0,
        seen = 1;
      const rows = range(12).map((t) => {
        const version = t < w ? 1 : 2;
        if (t % ttl === 0) seen = version;
        if (seen !== version) stale++;
        return [t, version, t % ttl ? "Cache" : "Revalidate", seen];
      });
      return [rows, stale];
    },
  ),
  50: lab(
    "AFS callbacks",
    "A client closes a modified file. Compare a reader that keeps its original snapshot open with one that reopens after invalidation.",
    [
      ["Reader", ["Keep open", "Reopen"], 1],
      ["Close at tick", 1, 6, 3],
    ],
    "Tick|Writer|Reader|Version read",
    "Version at the final read",
    (reopen, close) => {
      const rows = range(8).map((t) => [
        t,
        t === close ? "Close and publish" : t < close ? "Editing" : "Closed",
        t === close
          ? "Callback"
          : reopen && t > close
            ? "Fresh handle"
            : "Existing handle",
        reopen && t > close ? 2 : 1,
      ]);
      return [rows, reopen ? 2 : 1];
    },
  ),
  51: lab(
    "Replica acknowledgments",
    "A coordinator writes to three replicas with independent reply delays. Find the earliest time the selected acknowledgment rule is met.",
    [
      ["A delay", 1, 10, 8],
      ["B delay", 1, 10, 2],
      ["C delay", 1, 10, 5],
      ["Replies required", 1, 3, 2],
    ],
    "Replica|Reply tick|Acknowledged|State",
    "Commit tick",
    (a, b, c, n) => {
      const sorted = [a, b, c]
        .map((d, i) => ({ d, id: "ABC"[i] }))
        .sort((x, y) => x.d - y.d);
      return [
        sorted.map(({ d, id }, i) => [
          id,
          d,
          i + 1,
          i + 1 < n ? "Waiting" : "Committed",
        ]),
        sorted[n - 1].d,
      ];
    },
  ),
  52: lab(
    "Trust boundaries",
    "Route a fictional class submission through a browser, an API and a grader. Inspect which components receive a student identifier.",
    [
      ["Remove identity", ["Never", "At API", "At browser"], 1],
      ["Grader logs", ["Off", "On"], 0],
    ],
    "Component|Identifier|Submission",
    "Components receiving an identifier",
    (strip, logs) => {
      const nodes = [
        "Browser",
        "API",
        "Grader",
        ...(logs ? ["Grader log"] : []),
      ];
      const count = strip === 0 ? nodes.length : strip === 1 ? 2 : 1;
      return [
        nodes.map((node, i) => [
          node,
          i < count ? "Present" : "Removed",
          "Included",
        ]),
        count,
      ];
    },
  ),
  53: lab(
    "Least privilege",
    "Give a fictional report task only the operations it needs. The task must read input and write output.",
    [["Policy", ["Read only", "Task specific", "Administrator"], 2]],
    "Operation|Needed|Granted",
    "Unnecessary permissions granted",
    (p) => {
      const ops = [
        "Read input",
        "Write output",
        "Delete records",
        "Change roles",
      ];
      return [
        ops.map((op, i) => [
          op,
          i < 2 ? "Yes" : "No",
          i < [1, 2, 4][p] ? "Yes" : "No",
        ]),
        p === 2 ? 2 : 0,
      ];
    },
  ),
  54: lab(
    "Authentication factors",
    "Evaluate a fictional sign-in rule with simulated evidence. No credentials are collected.",
    [
      ["Knowledge proof", ["Absent", "Present"], 1],
      ["Device proof", ["Absent", "Present"], 0],
      ["Rule", ["Either proof", "Both proofs"], 1],
    ],
    "Check|Evidence|Decision",
    "Sign-in accepted (1 yes, 0 no)",
    (a, b, both) => {
      const accepted = both ? a * b : Math.max(a, b);
      return [
        [
          ["Knowledge", a, "Recorded"],
          ["Device", b, "Recorded"],
          ["Policy", both ? "Both" : "Either", accepted ? "Accept" : "Reject"],
        ],
        accepted,
      ];
    },
  ),
  55: lab(
    "Access matrix",
    "Look up the permission cell for two fictional users on a shared resource. Compare read and write decisions.",
    [
      ["Resource", ["Notes", "Gradebook"], 1],
      ["Operation", ["Read", "Write"], 0],
      ["Student role", ["Reader", "Editor"], 0],
    ],
    "Principal|Resource|Permissions|Decision",
    "Requests granted",
    (r, op, edit) => {
      const perms = [r ? "—" : edit ? "RW" : "R", "RW"];
      let grants = 0;
      const rows = perms.map((perm, i) => {
        const ok = perm.includes("RW"[op]);
        grants += Number(ok);
        return [
          i ? "Teacher" : "Student",
          r ? "Gradebook" : "Notes",
          perm,
          ok ? "Allow" : "Deny",
        ];
      });
      return [rows, grants];
    },
  ),
  56: lab(
    "Sharing keys in a group",
    "Compare pairwise secret provisioning with one public and private key pair per member. Count distinct keys in this simplified model.",
    [
      ["Members", 2, 14, 6],
      ["Model", ["Pairwise secrets", "Individual key pairs"], 0],
    ],
    "Members|New keys|Keys so far",
    "Total distinct keys",
    (n, pairs) => {
      let total = 0;
      const rows = range(n).map((i) => {
        const add = pairs ? 2 : i;
        return [i + 1, add, (total += add)];
      });
      return [rows, total];
    },
  ),
  57: lab(
    "Distributed trust decisions",
    "A fictional service accepts only identities from a trusted issuer, within their validity period and for the intended service.",
    [
      ["Issuer", ["Unknown", "Trusted"], 1],
      ["Current tick", 1, 12, 8],
      ["Target", ["Other service", "This service"], 1],
    ],
    "Check|Expected|Result",
    "Failed checks",
    (issuer, t, target) => {
      const pass = [!!issuer, t < 10, !!target];
      return [
        pass.map((p, i) => [
          ["Issuer", "Expiry", "Audience"][i],
          ["Trusted", "Before tick 10", "This service"][i],
          p ? "Pass" : "Fail",
        ]),
        pass.filter((x) => !x).length,
      ];
    },
  ),
};
