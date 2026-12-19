# Partial implementation

Stage 0 remains open. The numbered chapter topics were cross-checked against the online book index. A complete reading pass, PDF checksums, upstream revision pins, appendix review and project classification are pending. Resume the systematic source review at ch01. Recheck the seven partial chapter records against pinned sources. See [coverage](reports/coverage.md).

## Working preview

- All 57 numbered chapters have original interactive experiments. These teaching models include simplifying assumptions. They do not establish assignment coverage.
- Homework includes 37 activities across chapters 4, 5, 6, 7, 9, 15 and 18. The Chapter 5 coding section, other chapter assignments and all companion project workspaces remain open. Numeric checks and self-review are distinct.
- The optional local build includes 15 original C challenges. Unix and xv6 execution require separate environments. The Chapter 6 Linux kit runs outside the browser and imports local JSON.
- Search, topic filters, bookmarks, themes, direct links and local homework drafts are available. Pinned settings in the experiment viewer last for that visit. Full replay focus restoration, scroll position and progress export are pending.

## Verification and constraints

Node 22.21.0, npm 10.9.4 and Python 3.12.3 on Linux x64. The sandbox blocked registry access, local socket binding, Chrome startup and the esbuild install script's subprocess check. Installed with npm from cached dependencies and lifecycle scripts disabled. Other platforms and actual browser rendering remain unverified.

The [README](README.md) lists test commands. Model tests cover all new experiment input ranges one control at a time and hand-worked cases. The parity suite covers 19 process runs, 30 scheduling runs, 12 lottery runs, 11 relocation traces, 45 valid-address counts, five page-table sizes and 40 translations. Several upstream fixtures came from scripts reconstructed from web text. Check against pinned raw files before release. The fork action generator is independently modeled and has no pinned parity fixture yet.

The UI checks exercise the production HTML in jsdom, including all chapter and homework routes. The Linux kit compiled with GCC and completed seven measurement trials. The local compiler suite covers 79 C cases plus broken starters, diagnostics, isolation, cancellation and recovery. The editor test uses a Node worker adapter. Before publication, review licensing, accessibility, mobile layouts, real-browser behavior and [compiler isolation](runtime/README.md). No site has been published.
