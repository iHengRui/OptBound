# OptBound

**OptBound: A Unified Benchmark of Lower and Upper Complexity Bounds in Optimization**

OptBound is a static, paper-backed benchmark for comparing lower and upper complexity bounds across optimization settings. It is organized around Distributed Optimization (Decentralized and Centralized Optimization) and Stochastic Optimization (Minimization, Minimax, and Bilevel). The current table covers Decentralized Optimization.

Current data review: `manual_review_20260912` (September 12, 2026). Run `npm run sync:reviewed-data` to refresh the website data and PDF from the adjacent research workspace, then run `npm run audit && npm run build`.

Live site: https://optbound.reaslab.io/

## Open Questions

The selection page at `/topics/` lists 48 settings, their standard measures, literature status, estimated difficulty and assignments.

- Use `data/profile-assignments.json` to update the assignee names for a setting ID.
- `data/profiles-catalog.json` records setting tags, original table rows, measures, and IDs with pending profiles. Pending profiles without assignees are marked unavailable.
- `data/profile-bound-status.json` records reviewed comparisons for settings with applicable lower bounds. Settings without an applicable LB are marked open automatically. Matching up to logarithmic factors counts as matched, and conditional matches have a separate status.
- `data/profile-difficulty.json` contains provisional estimates of the work needed to prove matching bounds under the full setting. Ratings use 1 (direct adaptation), 2 (limited extension), 3 (substantial extension), 4 (major new technique), and 5 (open-ended research). Pending profiles are unrated.
- `npm run build` checks the settings and assignments and emits `/topics/index.html` for GitHub Pages. Keep profile files and archives out of the public directory.
