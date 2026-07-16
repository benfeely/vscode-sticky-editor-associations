---
name: domain-stewardship
description: "How to organize and steward content in a bench — an ordinary code/project repo worked on through a workshop. Covers what lives in workspace/ (domains, READMEs, keystone docs) and knowledge/ (the corpus + system-ref profiles, raw/derived/provenance discipline, lifecycle frontmatter, retrieval), plus materialize-artifacts-as-files and the did-it-land assertion. Read when adding a domain or corpus, deriving or citing knowledge, drafting an artifact, or running a write-side pipeline. A bench inherits its parent workshop's rituals, decision queue, and trust tiers — those live upstream, not here."
---

# Domain-content stewardship (bench)

How a bench organizes its content. A bench is a normal project repo worked on *through* a workshop — it has no Director, no decision queue, no trust-tier rituals of its own (those live in the parent workshop). What it does have is the same two content trees and the same discipline that keep them legible:

- **`workspace/`** — the work itself, organized by domain.
- **`knowledge/`** — captured external material and navigation maps the work draws on.

## Domain organization (`workspace/`)

- **Peer top-level domains.** Flat by default: `workspace/<Domain>/` siblings, one per area. Don't nest domains.
- **One README per domain** stating what belongs and what doesn't — the filing boundary.
- **A keystone doc per maturing domain** — one canonical strategic frame everything else in the domain cites. One home, one position; reference it, don't restate it.
- **Dated artifacts use ISO `YYYY-MM-DD`** in the filename so files sort and parse cleanly.
- **Bench domains are workspace content only** (folder + README + keystone) — never create Director/specialist scaffolding (agents, rulebooks, memory shelves) in a bench; that machinery lives in the parent workshop.
- **Materialize every drafted artifact as a file** in its owning domain, proactively — never leave a deliverable inline in chat. Inline-only drafts are lost work.

## Knowledge lifecycle (`knowledge/`)

Two complementary profiles; pick the one that matches what the source *is*. A repo can run both.

### Profile: `corpus` (captured external content)

```
knowledge/<name>/
├── YYYY/                     raw, immutable — captured source + real metadata, dated
├── derived/                  regenerable enrichment (summaries, topics, syntheses)
├── _manifest.jsonl           rebuildable index, one row per item
├── _index.tsv                flat lookup (id, date, title, path)
└── README.md                 the corpus's schema + what's in it
```

- **Raw is immutable** — never hand-edit under `YYYY/`; it's ground truth.
- **Derived is regenerable** — reproducible by re-running its derive step. Fix the step and regenerate; don't patch output. Regenerate only via the corpus's documented derive step; if no reproducible derive pipeline exists, don't overwrite derived docs or manifests — record the missing derive step instead.
- **Manifests are rebuilt, never authored** — a queryable substrate reconstructed from the files.

### Profile: `system-ref` (navigation maps)

```
knowledge/<name>/
├── README.md                 what this map covers and how to use it
└── relevant-sources.md       curated pointers + an append-only Discoveries log
```

- The **Discoveries log is append-only** — each entry dated as you learn where a thing lives. Append, never rewrite.

### Lifecycle frontmatter (every derived doc)

So freshness and ownership read from a scan, without opening the body. Copy this block:

```yaml
---
source: <origin — URL, channel, repo, or human>
derived_from: <path(s) to the raw/source this was built from>
last_verified: YYYY-MM-DD    # when last confirmed still true
review_after: YYYY-MM-DD     # go re-check by this date
owner_domain: <workspace domain that owns/uses this>
status: active               # active | stale | retired
---
```

`active` = trustworthy now. `stale` = past `review_after` or superseded, verify before relying. `retired` = kept for history, don't cite as current.

### Provenance (zero-fabrication, made structural)

Tag every derived or claimed value: `source` (verbatim) | `computed` (deterministically derived) | `speaker-claimed` (asserted, unverified) | `llm-derived` (model-inferred). A derived layer without provenance is incomplete. Never present an inference or a quoted claim as ground truth.

### Retrieval procedure

When answering from a corpus, follow this order — don't grep the whole tree blindly:

1. **Manifest-first** — shortlist from `_manifest.jsonl` / `_index.tsv`.
2. **Title** — narrow by title/topic.
3. **Full-text** — search inside the shortlist only.
4. **Derived before raw** — read derived first; drop to raw only for exact wording.
5. **Recency-gate** — prefer recent; check `status`/`last_verified`, discount `stale`, exclude `retired`.
6. **Cite** — name the file (and provenance tag) you drew from.

### Adding a corpus

`ws new-corpus <name>` (the generator) scaffolds the chosen profile's shell. It is **designed, not yet built** — until it ships, create the shell by hand from the structures above. Don't invoke a command that doesn't exist.

## Write-side pipelines: assert it landed

Any pipeline that writes (ingests, scores, commits, exports) asserts its **post-state against its input** before reporting success — rows-in vs rows-out, file exists and non-empty, count changed as expected. A run that "completed" but changed nothing is a failure, not a green. Never commit a false-green result.

## What a bench inherits from its workshop

Decision queue, trust tiers (Green/Amber/Red handoffs), knowledge-hygiene ritual cadence, and session-start stewardship behaviors live in the parent workshop, not the bench. Route human-needing calls and hygiene decisions up to it rather than reinventing them here. Same for **promotion events**: when a corpus insight should become a standing default, route it upstream to the parent workshop's decision queue as a promotion candidate — never silently change bench behavior.
