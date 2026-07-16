---
name: wrap
description: "Use when: the user explicitly asks to finish or close the session with phrases like 'wrap it up', 'okay, wrap it up', 'you're done', 'that's a wrap', 'we're done', 'land the plane', '/wrap', or asks for a session closeout. Performs a comprehensive end-of-session sweep: track follow-up work in beads, preserve useful knowledge, run a short retrospective, and finish git hygiene (commit + push)."
---

# Wrap

Run the full session wrap-up protocol. This is the deliberate, high-accountability version of end-of-session hygiene: sweep the conversation, preserve what should survive, track unfinished work in beads, reflect on how the session went, and close the repo state cleanly.

**Do not self-activate.** Only run this skill when the user clearly asks to finish, close, or wrap the session. A completed task is not enough. Wait for an explicit signal.

## When To Activate

Activate only for explicit close-out language:

- "wrap it up" / "okay, wrap it up"
- "you're done" / "that's a wrap" / "we're done"
- "land the plane" / "that's it for now" / "/wrap"
- Any direct request to close out the session

Do not activate when:

- The current task appears complete but the user has not said they are done
- The user shifts into casual language that might be a goodbye
- You merely want to summarize progress

## Inputs

- `--quick` — Run only sweep plus session close. Skip deep documentation and retrospective unless something important happened.
- `--skip-push` — Commit or stage as appropriate, but do not push. Use when the user wants to review locally first.

## Operating Principles

- Preserve the user's intent and the project's future continuity.
- Prefer updating existing beads issues over creating duplicates.
- Create issues only for real follow-up work, unresolved questions, blockers, or deferred decisions.
- Keep documentation changes close to where the knowledge belongs (`docs/`, the relevant `CLAUDE.md`/`AGENTS.md`, or a skill).
- Do not invent certainty. If something is unclear, record it as an open question.
- Stage specific files only; do not blanket-stage.
- Do not silently discard or revert user changes.

## Phase 1: Sweep

Review the conversation and working tree for anything that should survive the session.

Look for:

- Deferred work, unresolved questions, incomplete threads
- Blockers and dependencies
- Abandoned artifacts from superseded approaches
- Side discoveries worth preserving
- Follow-up opportunities the user mentioned but did not pursue
- Any changed files, generated artifacts, or scratch files that need a decision

For each item, decide the right destination:

- **beads issue** for trackable work (`bd create`)
- **beads note** on an existing issue for updates to known work
- **`docs/`** (living spec) or a **dated decision record** in `docs/plans/` for durable knowledge
- **`bd remember`** for compact, reusable agent context
- **Final summary only** for short-lived context

Before creating issues, check for likely duplicates (`bd list`, `bd ready`). When creating an issue, include a clear title, context from the session, acceptance criteria or next action, and relevant files.

For short, single-task sessions, keep this phase lightweight. For long or complex sessions, sweep systematically.

## Phase 2: Document

Capture technical or project knowledge that should not live only in chat.

Preserve:

- Decisions and rationale (a new dated record in `docs/plans/` — don't edit old ones; write a new one that supersedes)
- New patterns or conventions (a living spec in `docs/`, and bump any version it carries)
- Non-obvious problem→solution pairs and failed approaches with why they failed
- Operational commands or environment facts
- Any update that changes a source-of-truth doc (`CLAUDE.md`, `AGENTS.md`, `docs/`)

Skip this phase if the session was discussion-only and produced no durable knowledge.

## Phase 3: Retrospective

Reflect on how the session went, with special attention to trust and instruction quality.

Check for:

- Trust-damaging actions or near misses
- Incorrect assumptions and context gaps
- Places where instructions were missing, stale, or misleading
- Repeated friction that should be fixed
- Positive patterns worth reinforcing

Apply low-risk, clearly warranted improvements (a concise `bd remember`, a small instruction fix). For judgment-dependent improvements, file a beads issue instead of making unilateral changes. Trust-related issues always get full attention, even in a quick wrap.

## Phase 4: Session Close

Run mechanical close-out for the repo.

Before staging anything, capture the current git state and distinguish this session's intended changes from pre-existing or unrelated worktree changes. Do not stage, revert, or clean unrelated files. If unrelated changes remain after wrap, list them under Carried Forward.

This repo's policy is **push-on-close** (see `AGENTS.md`). Typical sequence:

```bash
git status
git diff --stat
git add <specific-files>
git commit -m "<descriptive message>"
git pull --rebase
git push
git status   # confirm "up to date with origin"
```

With `--skip-push`, stop after commit and report the push as carried forward. With `--quick`, avoid unnecessary documentation or retrospective edits.

Before committing, verify only intended files are staged, scratch/generated files are intentionally kept or ignored, and the commit message describes the actual work. After pushing, verify the working tree is clean (or remaining changes are explicitly carried forward) and the branch is up to date with origin.

## Presenting Results

Present one consolidated wrap-up, not separate phase reports:

```markdown
## Session Wrap-Up

### Work Tracked
- beads issues created or updated, with IDs and short descriptions

### Knowledge Captured
- memories written, docs updated, or decisions recorded, with locations

### Improvements Applied
- instruction changes, skill updates, retrospective fixes

### Committed And Pushed
- commit SHA, files/areas included, push status

### Carried Forward
- remaining work, ordered by priority; blockers or open questions
```

## The Principle

Wrap is the agent's final act of accountability for a session. The next agent or the user should be able to understand what happened, what changed, what was decided, and what still needs attention without reconstructing the whole conversation. If it matters after the session ends, it belongs in beads, documentation, `bd remember`, or git.
