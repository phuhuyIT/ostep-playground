# Partial implementation

Stage 0 remains open. The source indexes were imported before implementing an independent preview to validate the interaction design. The online table of contents, PDF checksums, repository revisions and project classifications remain outstanding. Resume with ch01 and the book index. Reconcile ch07, ch15 and ch18 with a full reading and the pinned homework revision.

## Working preview

- Six experiments covering scheduling, relocation, paging, replacement, interleavings and hard links. These are optional playground activities.
- Chapter 7 Q1–7, Chapter 15 Q1–5 and Chapter 18 Q1–5. Numeric checks and self-review are separate. The two memory chapters use explicit traces generated with reconstructed upstream scripts. Further verification is required. The optional local build adds three executable C challenges. Companion project workspaces remain open.
- Search, topic filters, bookmarks, themes, direct links and local drafts. Replay restores answer values. Focus, scroll, experiment snapshots and export remain open.

## Verification and constraints

Node 22.21.0, npm 10.9.4, Python 3.12.3 on Linux x64. Used npm with cached dependencies because pnpm was unavailable. The sandbox blocked registry access, local socket binding, Chrome startup and the esbuild install script's subprocess check. Installed offline with lifecycle scripts disabled. The lockfile was generated from cached packages and needs cross-platform validation. Browser screenshots, accessibility review and live server checks are pending.

The production build, ten model tests, 30 scheduler cases, 11 relocation traces, 45 sampled valid-address counts, five page-table sizes, 40 paging translations, jsdom interaction checks and coverage generation passed locally. Use the README commands to repeat. The local worker suite passed 16 reference cases plus invalid programs, isolation, resource checks, cancellation, timeout and recovery. Editor tests ran with a Node worker adapter. See [runtime notes](runtime/README.md) for release gaps. Before release, complete the audit, remaining homework and projects, runtime isolation and testing, browser and mobile verification, licensing review and clean builds. No site has been published.
