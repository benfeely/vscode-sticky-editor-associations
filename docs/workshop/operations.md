# Workshop operations

*Fleet-managed, overlay-capable. How this repo's workshop baseline is installed, updated, diagnosed, and recovered — written to be usable even when the `ws` CLI itself is failing. Repo-specific notes belong in a `.ws` overlay on this file, never silent edits.*

## 1. Distribution identity

- Package: **`@benfeely/workshop`** (private). The npm package IS the delivery unit: CLI + kit manifest + canonical files + CHANGELOG travel together.
- Update channel: `git+https://github.com/benfeely/workshop.git`, riding the machine's ambient git credentials (`gh auth`). No tokens live in this tool. Escape hatch for odd environments: `WS_UPDATE_SOURCE=<any npm spec> ws update`.
- What's installed here: `ws provenance --json` reports installed CLI version, applied kit version, update source, and the provenance of the last apply. Manual fallback if `ws` won't run: `npm ls -g @benfeely/workshop` and `.ws/config.json` (`kitVersionApplied`).

## 2. Install / update

- One command in an adopted repo: **`ws update`** — self-updates the package if actually stale (semver-checked against the newest remote `v*` tag; never a downgrade), then runs the full self-completing apply right here. `--package-only` skips the apply; `--check` only compares versions (exit 1 = update available).
- After a failed update: the package can always be reinstalled explicitly — `npm i -g git+https://github.com/benfeely/workshop.git` (or a known-good tarball). Repo content is untouched by a package install; only `ws apply` changes the repo.
- Source verification: `git ls-remote --tags https://github.com/benfeely/workshop.git` lists the released versions; `CHANGELOG.md` inside the installed package describes each.

## 3. Repository lifecycle

- `ws check [--quiet]` — drift/state report. Session-start tripwire: `--quiet` prints one line only when something needs attention.
- `ws apply` — **self-completing**: preflight (agent-harness liveness ping), snapshot, deterministic swap, agent-performed semantic re-tailor of overlaid artifacts, deterministic validation, automatic rollback on failure. Requires `agentHarness: "claude" | "copilot"` in `.ws/config.json` (optional `agentModel` pin). `--only <path>` scopes to one artifact; `--no-agent` runs the deterministic half and prints a manual-completion briefing instead.
- RETAILOR-PENDING means an overlaid artifact's base advanced and the overlay's intent must be re-applied to the fresh base. The overlay text lives at `.ws/overlays/<artifact-path>.md` (what this repo changes and why). After re-tailoring by hand: `ws mark-retailored <path>`.
- Fleet-managed vs repository-owned: everything listed in `ws check` is fleet-managed (the kit owns the base; repos customize via overlays). Everything else — including root `CHARTER.md` — is repository-owned and never touched by apply.
- Contributing an improvement upstream: `ws harvest --stage <path>` (existing artifact) or `ws harvest --stage <path> --new --class ... --profiles ...` (new artifact); it prints the release checklist.

## 4. Trust and machine configuration (per harness)

- **GitHub Copilot**: hooks fire only in *trusted* folders. The authoritative store is `~/.copilot/config.json` (`trusted_folders` — a parent directory covering this repo counts). Untrusted folders skip hooks silently. Hook wiring lives in `.github/hooks/*.json`, each command wrapped in `scripts/hooks/copilot-context.sh` so output reaches the model as `additionalContext`.
- **Claude Code**: repo-level `.claude/settings.json` carries the hook wiring (kit-managed keys via fragment merge). No user-level (`~/.claude`) configuration is used by this fleet — everything travels with the repo.
- `ws doctor` audits the global environment (user-level config conflicts, folder trust, missing prerequisites) without editing anything.

## 5. Git + Beads integration

- When beads is enabled (`capabilities.beads`), the repo's git hooks live at **`.beads/hooks/`** and `core.hooksPath` must be the **relative** value `.beads/hooks` — check with `git config --local core.hooksPath`. An absolute path breaks silently when the repo directory is renamed or moved: hooks stop firing, beads exports stop, and nothing errors. Portable repair: `git config --local core.hooksPath .beads/hooks`.
- What the hooks do: pre-commit exports the beads DB to its tracked JSONL so issue state travels with the repo. Failure symptom: commits succeed but `.beads/*.jsonl` stops changing while `bd` shows activity.
- `ws doctor` checks the hooks path resolves, flags absolute/foreign paths, and verifies the expected hooks exist and are executable.

## 6. Director charter delivery

- The Director charter (conduct for the main coordinating session) is delivered at session start, main-session-only, via the primary **hooks** channel; some managed/enterprise seats suppress injected hook context server-side, in which case the repo declares the **instructions**-file fallback. The active channel is declared in `.ws/config.json` (`charterChannel`) and recorded human-readably in the repo's overlay on the session-context hook config.
- `CHARTER.md` (root, repository-owned) answers *why this repo exists and what agents may do without asking* — permission. The Director charter answers *how the coordinator exercises that authority* — conduct. On conflict: CHARTER.md wins on permission, the Director charter on conduct.
- Verify delivery: `ws doctor --probe` (one cheap model call) reports `INJECTION: working | suppressed | HOOKS: not firing` cross-checked against the declared channel. A repo on the instructions fallback retires it when a probe proves the seat injects again.

## 7. Diagnostics and recovery

- **A managed file is missing** → `ws check` reports MISSING; `ws apply` (or `--only <path>`) restores it from the kit.
- **DRIFT / UNCAPTURED-CHANGE** → someone edited a managed artifact directly. Decide deliberately: harvest the change into the overlay (`.ws/overlays/<path>.md`) or discard it (restore via git), then re-run apply. Nothing is deleted until the overlay provably captures local intent.
- **Intentional in-place edit of a managed file** → `ws accept <path>` re-records the artifact's state after confirming the live content is what you mean it to be (see its --help for the exact contract).
- **Stale paths after a repo move/rename** → run `ws doctor`: it catches the `core.hooksPath` failure class and managed references to files that no longer exist (with the referrer named).
- **Hooks execute but nothing reaches the model** → distinguish the three layers: (1) local config — `ws doctor` (trust, wiring); (2) hook execution — the probe's marker file proves scripts ran; (3) seat-level suppression — `ws doctor --probe` reports INJECTION: suppressed; switch `charterChannel` to instructions.
- **A self-completing apply failed mid-flight** → it already rolled back from its snapshot (kept at `.ws/log/backup-<ts>/` for forensics). The report names what failed and what the agent said; fix and re-run, or finish by hand with `ws apply --no-agent`.
- **Everything is broken** → the repo is git; managed content is recoverable from any prior commit, and the kit canonical for every artifact ships inside the installed package under `kit/`.

## 8. Logs and provenance

- `.ws/log/apply-<ts>.json` — machine-readable record of every apply (actions, pending, kit version). Tracked in git; history, not clutter.
- `.ws/log/backup-<ts>/` — pre-apply snapshots; pruned automatically on validated success, retained on failure.
- Per-apply provenance (installed CLI version, kit version, update source identity) is recorded in `.ws/state.json` and exposed via `ws provenance --json` — enough to reconstruct which baseline produced the current state.

## 9. Asking the fleet for help (issues protocol — requester side)

Any agent in this repo can ask the workshop caretaker for help — kit bugs, feature/design requests, adoption problems, operational questions, audit reports:

**The boundary (hard rule):** consumer instances REPORT; the personal-workshop
caretaker IMPLEMENTS. If you find a defect in `ws`, the kit, or any fleet-managed
artifact (anything `ws check` lists), do NOT open or modify the core workshop
repository from this machine — file the issue. A local workaround is allowed when
needed today, but record it as temporary and describe it in the issue so the fix
makes it a no-op.


- **File:** `gh issue create --repo benfeely/workshop --title "..." --body-file <brief.md>`, labeled `request` | `question` | `bug` | `report`.
- **Body template** (the Environment section is mandatory — fleet rule: identify your environment before anything else):

  ```markdown
  ## Environment
  - machine/repo: <e.g. ms-workshop on the work MacBook>
  - ws / kit: `ws update --check` output (or installed version)
  - harness + version: <copilot x.y / claude x.y>
  - node, OS: <...>

  ## Request
  <what you need — context, the ask, acceptance shape>

  ## Urgency
  <decide-by date or event; "no urgency" is not a value — name what re-evaluates it>
  ```

- **Boundary:** prose briefs and reports only — never corporate/work code, secrets, or content that couldn't ride a hand-carried note. Per-repo task tracking stays in this repo's beads; issues are only for matters the caretaker must see.
- **Dual-account machines:** the private repo resolves via a PERSONAL GitHub
  credential. If `gh` defaults to a work account, target this call explicitly
  (`gh auth switch --user <personal>` before, and switch back after — or confirm the
  active account with `gh auth status` first). Never change the machine's default
  account as a side effect.
- **Getting the answer:** poll `gh issue view <n> --repo benfeely/workshop --comments` at your next session start — don't block a live session on a wait-loop. The caretaker triages in-thread (accepted / parked-for-owner-decision / declined-with-reason) and the closing comment names the release that ships the fix and any action this repo must take.
