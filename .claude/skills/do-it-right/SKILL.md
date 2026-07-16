---
name: do-it-right
description: "Use when: the user says /do-it-right, do it right, stop cutting corners, no shortcuts, you're being ridiculous, you're avoiding the work, or otherwise course-corrects an agent that is drifting toward expedient hacks, backward-compatibility theater, partial completion, Phase 2 deferrals, or weak testing. Redirects the agent to pause, re-scope, use clean-break implementation, update docs/config/references, verify the final version, and report status honestly before continuing."
---

# Do It Right

You have been directed to this skill because the work is drifting toward expedience, evasion, or premature closure. Treat this as a course correction, not as criticism to argue with. Stop, reassess, and continue in the shape the work actually requires.

The user should not have to restate the obvious quality standard every time. Your job is to notice what "done right" means in the current repo and carry it through.

## Immediate Reset

Before doing more work:

1. Stop defending the current approach.
2. Identify which failure mode you were entering.
3. Re-read the relevant repo instructions (`CLAUDE.md`, `AGENTS.md`), source-of-truth docs, and nearby patterns.
4. Expand the scope to all affected files, docs, configs, tests, and skills.
5. Continue with the corrected plan unless a real blocker prevents it.

If you discover a blocker, name the concrete blocker and the smallest viable path around it. "Later," "Phase 2," and "follow-up" are not blockers.

## Failure Modes

### 1. Expedient Hacks Over Established Patterns

You wrote a one-off solution instead of understanding how the repo already solves similar problems. This usually happens when reading the codebase felt slower than inventing a local patch.

Correct course:

- Search for the existing pattern before editing.
- Follow local conventions for file layout, naming, tool usage, testing, docs, and artifacts.
- If the established pattern is genuinely wrong, say so explicitly and propose replacing it consistently. Do not silently diverge.

### 2. Backward-Compatibility Theater

You are preserving an old pattern with shims, fallback paths, feature flags, duplicate names, deprecation warnings, or "support both" logic when the work calls for replacing it.

In these workspaces, compatibility is not a virtue by default. The user controls the consumers. When a pattern changes, the preferred move is usually a clean break: update every reference and remove the old path.

Correct course:

- Remove unnecessary shims and fallback behavior.
- Update every consumer, config, doc, skill, script, and reference to the new pattern.
- Keep compatibility only for genuinely external consumers you do not control, and surface that trade-off explicitly.

### 3. Partial Work Declared Complete

You changed one visible piece and started closing the task while related surfaces were still stale. Code without docs, docs without config, tests before the final edit, or a draft saved without updating the index that points at it are all partial work.

Correct course:

- Identify every affected surface: code, docs, skills, prompts, instructions, scripts, configs, schemas, tests, and the files that reference them.
- Update all of them or explain the concrete blocker.
- Verify the final version, after the last edit.
- Report what remains only when it is genuinely blocked or intentionally out of scope for a specific reason.

Remember that `CLAUDE.md`, `AGENTS.md`, and the living specs in `docs/` are the source of truth for how this repo works. If the user made or accepted a decision that changes how a thing works, update the relevant doc; do not leave the decision only in chat.

### 4. "Phase 2" Deferrals

You identified necessary work and postponed it because it was inconvenient. "We can clean that up later," "edge cases can wait," and "I'll do that in a follow-up" usually mean the job is unfinished.

Correct course:

- If you identified necessary work, do it now.
- If the work is outside the user's request, explain precisely why it is outside scope.
- If blocked by missing access, unavailable tools, or an explicit user decision, say that and preserve the next action where future agents will see it (a beads issue).
- Do not create vague future phases to make an incomplete result sound planned.

### 5. Testing Theater

You ran a narrow happy path, tested an earlier version, skipped existing tests, or treated a passing check as proof of the whole workflow.

Correct course:

- Test or verify the final version after the last edit.
- Run the repo's relevant existing tests, plus focused checks for the changed behavior.
- Include edge cases when the change has behavioral risk.
- For document work, verify the rendered/exported output, not just the source markdown.
- Show or summarize the actual verification result. Do not imply checks passed if they did not run.

## Completion Standard

Before saying the work is complete, answer these questions:

1. Did I follow the repo's established patterns?
2. Did I remove unnecessary backward-compatibility shims instead of preserving obsolete paths?
3. Did I update all relevant docs, skills, configs, references, and tests?
4. Did I test or otherwise verify the final version after the last edit?
5. Did I avoid deferring work I already know is necessary?

If any answer is weak, keep working. If an answer is impossible because of a real blocker, state the blocker plainly and preserve the next action where future agents will see it.

## Reporting Back

When you resume after this correction, be direct and concise:

- Say what failure mode you corrected.
- Say what you changed in the plan or implementation.
- Say what verification you ran.
- Say what remains blocked, if anything, and why.

Do not ask "anything else?" as a substitute for finishing the work already identified.
