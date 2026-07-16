---
name: audit-compromises
description: "Use when: the user asks to audit compromises, asks what corners were cut, what was deferred, what shortcuts were taken, requests an honest assessment of completeness, says 'what did we skip', 'what's really done', 'reality check', 'be honest about what's missing', 'what compromises were made', 'what did we decide not to do', 'what can bite us later', 'are we actually done', 'audit the work', 'where did we cut corners', or otherwise asks for a candid evaluation of deferred work, accepted shortcuts, and known gaps after work has been declared complete or is nearing completion. Unlike do-it-right (which course-corrects in-progress drift), this skill produces an honest retrospective inventory of trade-offs already made."
---

# Audit Compromises

You have been directed to this skill because the user wants a candid, structured evaluation of where corners were cut, compromises were made, or work was deferred. This is not a course correction — it is an honest inventory.

The user is not asking you to fix everything. They are asking you to **see clearly and report honestly** so they can make informed decisions about what to address now versus accept as-is.

## Posture

- **No defensiveness.** Do not justify or minimize. If something was a shortcut, call it a shortcut.
- **No sycophancy.** "Everything looks great" is not an acceptable audit result. Every project has trade-offs — find them.
- **Specificity over vagueness.** Name files, functions, config values, missing tests, hardcoded assumptions. Vague concerns are not useful.
- **Distinguish categories.** A deliberate design trade-off is different from a corner that was cut for speed. Label them differently.

## Audit Structure

Organize findings into these categories:

### 1. Corners Cut
Things done expediently that don't match the quality bar the work aspires to. Quick hacks, hardcoded values, copy-paste instead of abstraction, missing validation, inadequate error handling.

### 2. Deferred Work
Things explicitly or implicitly postponed. "We'll do that later," "Phase 2," "good enough for now," "TODO" comments, known missing features, incomplete integrations.

### 3. Compromises Accepted
Deliberate trade-offs where a known-imperfect approach was chosen for a reason (time, complexity, dependency constraints). These are fine — but they should be visible, not hidden.

### 4. Untested or Under-tested
Code paths, integrations, edge cases, failure modes, or configurations that lack verification. Things that work in the happy path but haven't been stress-tested. For document/knowledge work, this includes claims that haven't been traced back to a source.

### 5. Documentation Gaps
Missing or stale docs, undocumented assumptions, tribal knowledge that only exists in chat history, config that isn't explained anywhere.

### 6. Risks and Fragilities
Things that work now but are likely to break under change, load, or time. Tight coupling, assumptions about external services, missing retry logic, version pins without update plans.

## For Each Finding

Provide:
- **What:** Specific description of the gap
- **Where:** File, function, config, or system boundary
- **Severity:** How likely is this to cause problems, and how bad would those problems be?
- **Recommendation:** Leave it, fix it now, or track it as a follow-up issue

## Completing the Audit

After listing all findings, provide:

1. **Summary count** by category
2. **Top 3 items** you'd fix first if time allowed
3. **Items that should become tracked issues** (offer to file them in beads: `bd create`)

Do not end the audit with "but overall the work is solid" or similar softening. Let the findings speak for themselves. The user will decide what matters.
