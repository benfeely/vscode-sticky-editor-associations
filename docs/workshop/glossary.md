# Glossary

A small shared vocabulary so agents working across the sibling workspace repos use the same words for the same things. Part of the shared baseline (see [shared-baseline.md](shared-baseline.md)); kept identical across repos. These are workspace concepts, not a grand architecture — just the load-bearing terms.

- **Workspace** — A repo set up for AI-assisted work, plus the harness config (`.claude/`), instructions (`CLAUDE.md`, `AGENTS.md`), skills, and content under `workspace/`. Each sibling repo is one workspace with its own focus.

- **Agent identity** — The persona the agent takes in a given repo. It can have a name (e.g. trading's agent is "Cam"); the name is a friendly handle, not a behavior change. Identity is set in that repo's `CLAUDE.md`.

- **Skill** — A reusable capability the agent can discover and apply, living in `.claude/skills/<name>/SKILL.md`. The `description` decides when it triggers. Authored and improved with the `authoring-skills` skill.

- **Baseline / shared baseline** — The set of skills and process docs deliberately kept identical across the sibling repos so agents behave consistently. The manifest is [shared-baseline.md](shared-baseline.md). Sync is manual.

- **Beads (`bd`)** — The git-backed issue tracker used for *all* task tracking (not markdown TODOs). Also the durable cross-session memory via `bd remember` / `bd prime`. See `AGENTS.md`.

- **Knowledge — raw layer** — Captured source material stored exactly as received, with real metadata. Immutable. The ground truth a derived layer is built from.

- **Knowledge — derived layer** — Regenerable enrichment on top of raw (overviews, topics, entities, lessons). Always reproducible from raw by re-running the derive step. Never edited by hand in place of fixing the source.

- **Provenance** — A tag on every derived/claimed value marking where it came from (e.g. `source` | `computed` | `speaker-claimed` | `llm-derived`). The zero-fabrication rule made structural: never present an inference or a quoted claim as ground truth.

- **Materialize** — Save every drafted deliverable (a letter, plan, lesson, journal entry, watchlist, note) as a markdown file in a logical place, proactively. Inline-only drafts are lost work. (A standing rule in both repos' `CLAUDE.md`.)

- **Living spec** — A doc in `docs/` describing how a thing works *right now*; maintained as the thing changes. Distinct from a decision record.

- **Decision record** — A dated doc in `docs/plans/` capturing *why* a choice was made, on a date. Frozen — superseded by a new record, never edited in place. (Taxonomy in [README.md](README.md).)

- **Journal** — A dated log of entries kept where a repo uses one (e.g. trading's per-trader `journal/`). Records only what actually happened; same zero-fabrication discipline as everything else.

- **Scheduled job** — Recurring automation run locally via **launchd** on the always-on Mac (not remote routines). Conventions and the live list are in [scheduled-tasks.md](scheduled-tasks.md).

- **Model fit** — Choosing the engine (Claude model, MiniMax, gpt-5.x shell-out) whose cost/intelligence/taste profile suits a task; the rubric is [model-fit.md](model-fit.md). Distinct from quota *routing* (which provider given quota state, where a repo has that layer).

- **Intelligence** (fit axis) — How hard a problem an engine can carry *unsupervised*. Defined so dispatch prompts mean the same thing everywhere.

- **Taste** (fit axis) — An engine's judgment quality on user-facing surfaces: UI/UX, code quality, API design, copy. User-facing work needs high taste; bulk mechanical work doesn't.

- **Second opinion** — An independent review by a *different model family* (Copilot CLI / Codex CLI) via the `second-opinion` skill; treated as evidence to verify, never authority.
