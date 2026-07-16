# docs/workshop/ — the workshop's operating documents

*Fleet-managed namespace. Everything in this directory is delivered and kept current by the workshop kit (`ws check` lists each artifact and its state); repos customize via `.ws/overlays/`, never silent edits. Root [`CHARTER.md`](../../CHARTER.md) — repository-owned, never kit-managed — is the authorization source: why this repo exists and what agents may do without asking.*

| Artifact | Ownership | What it is |
|---|---|---|
| [operations.md](operations.md) | fleet-managed, overlay-capable | Install, update, lifecycle, trust, git+beads wiring, charter delivery, diagnostics, recovery, provenance, and how to ask the fleet for help. Start here when something is broken. |
| conversation-protocol.md | fleet-managed, overlay-capable | How owner and agents work together: plan before non-trivial edits, research before inventing, verify delegated work, hand off cleanly. *(workshop profile only — not delivered to a bench)* |
| trust-policy.md | fleet-managed, overlay-capable | The GREEN/AMBER/RED trust tiers — what ships on mechanical gates, what needs independent review, what waits for the owner. *(workshop profile only — not delivered to a bench)* |
| decision-queue.md | fleet-managed, overlay-capable | Four-interrupts-only policy + the decision-queue conventions. *(workshop profile only — not delivered to a bench)* |
| model-fit.md | fleet-managed, overlay-capable | Which engine suits a task, reasoning-effort ceilings, shell-out mechanics. *(workshop profile only — not delivered to a bench)* |
| engine-registry.md | fleet-managed, overlay-capable | The engines available to this repo and usage preferences. *(workshop profile only — not delivered to a bench)* |
| [glossary.md](glossary.md) | fleet-managed, overlay-capable | Shared fleet vocabulary (workshop, bench, overlay, raw/derived, …). |

Not every artifact ships to every profile — a bench (ordinary project repo) receives the slim set; a workshop (coordinator repo) receives all of it. `ws check` in this repo is the authoritative list of what's managed here. Repo-specific documents (plans, domain content, decisions) live outside this directory and are never touched by the kit.
