export const lotteryTasks = [
  {
    prompt:
      "Work out the winning job at each draw for the three-job runs with seeds 1, 2 and 3.",
    hint: "Take each draw modulo the live ticket total. Remove all tickets of a completed job.",
  },
  {
    prompt:
      "Compare two ten-tick jobs with one ticket and 100 tickets. How often does job 0 run before job 1 finishes?",
    hint: "Each early draw gives job 0 about one chance in 101. Look for at least one early win across the first ten draws.",
  },
  {
    prompt:
      "Give two 100-tick jobs 100 tickets each. Measure how far apart their finish times are across seeds.",
    hint: "Equal tickets give equal chances at each draw. Short-term service can still be uneven.",
  },
  {
    prompt:
      "Repeat the equal-ticket study with larger quanta. What happens to the completion gap?",
    hint: "Each win grants a longer turn. Compare the same seeds and consider how many draws remain.",
  },
  {
    prompt:
      "Plot mean fairness versus job length. Compare lottery with stride scheduling and suggest another experiment.",
    hint: "For two equal jobs, stride alternates turns. Explain the effect of fewer draws at short lengths and consider changing the ticket ratio.",
  },
];
export function drawJobs(jobs: number[][], draws: number[], q: number) {
  const left = jobs.map((j) => j[0]),
    finish = jobs.map(() => 0);
  const events: {
    draw: number;
    total: number;
    ticket: number;
    owner: number;
  }[] = [];
  for (const draw of draws) {
    const total = jobs.reduce((sum, j, i) => sum + (left[i] ? j[1] : 0), 0);
    if (!total) break;
    const ticket = draw % total;
    let next = ticket;
    const owner = jobs.findIndex((j, i) => {
      if (left[i]) next -= j[1];
      return next < 0;
    });
    events.push({ draw, total, ticket, owner });
    left[owner] = Math.max(0, left[owner] - q);
    if (!left[owner]) finish[owner] = events.length * q;
  }
  if (left.some(Boolean)) throw Error("Insufficient draws");
  return { events, finish, winners: events.map((e) => e.owner).join("") };
}
