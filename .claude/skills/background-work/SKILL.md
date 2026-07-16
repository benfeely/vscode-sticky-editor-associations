---
name: background-work
description: "Use whenever you launch or wait on any long-running work — a background Bash command, a build, an install, a test suite, a background subagent, a launchd job, a remote CI run, a deploy — and need to report its progress and completion honestly. Prevents the 'I'll let you know when it's done' hallucination by forcing an explicit monitoring posture matched to what the harness can actually do, plus a Resumption Record so the work survives compaction or a session restart. Triggers on 'run this in the background', 'kick that off', 'watch the build', 'monitor X', 'let me know when it finishes', or any dispatch likely to outlive a single tool call."
---

# Background Work (Claude Code)

The honest-monitoring skill. When you start work that takes a while, the question is always: **can I actually be woken when it finishes, or am I promising something I can't do?** This skill maps each situation to the right Claude Code primitive and the honest language that matches it.

## The core rule

**Only promise to report completion when a real mechanism backs it.** In Claude Code two things back it:

1. **Blocking this turn** — a synchronous `Bash` call (up to a 10-minute timeout) or a `Monitor`/background wait that you hold until the condition fires.
2. **Harness-tracked background work** — a `Bash` call with `run_in_background: true`, a background subagent (`Agent` with `run_in_background: true`), or a `Monitor`. When these finish or emit, the harness **re-invokes you automatically** with a `<task-notification>`. Here, "I'll let you know when it's done" is *true* — you will be woken.

What the harness **cannot** wake you for: anything it didn't launch and isn't watching — a **launchd job's** next run, a **remote CI/deploy** you didn't start through a tool, a file some other process will touch later. For those you have only: block now, schedule a future check (`ScheduleWakeup`, in a `/loop`), or honestly defer to the user's next message. Do **not** claim passive monitoring of work the harness can't see.

> Forbidden unless one of the mechanisms above is actually in play this turn: "I'll keep an eye on it," "I'll check back in a few minutes," "I'll monitor in the background." If you can't name the mechanism, don't say the sentence.

## What each primitive does

| Primitive | Use it for | Wakes you? |
|---|---|---|
| `Bash` (sync, `timeout` ≤ 600000ms) | work that fits in ≤10 min and you'll wait | blocks the turn, returns when done |
| `Bash` `run_in_background: true` | work that may outlive a tool call; one completion signal | **yes** — `<task-notification>` on exit; Read the returned output path |
| `Bash` `run_in_background` + `until` loop | "tell me when X is ready/finished" (a single condition) | **yes** — the loop exits when the condition fires, notifying you once |
| `Monitor` | a stream of events ("every ERROR line", "each CI step until done") | **yes** — one notification per stdout line; exit ends the watch |
| `Agent` `run_in_background: true` | a subagent doing wide/long work | **yes** — notified when the agent finishes |
| `ScheduleWakeup` (in `/loop`) | re-checking external state the harness can't track | **yes, later** — re-invokes you after a delay you choose |

Notes that matter:
- **Foreground `sleep` is blocked.** Don't hand-roll a `sleep`-poll in a sync `Bash`. To wait on a condition, use a `run_in_background` `until` loop or `Monitor`.
- **Don't poll harness-tracked work.** It re-invokes you on completion; a polling loop on top of that is wasted tokens.
- A completion notification means the task **returned**, not that it **succeeded** — always verify (see end).

## The decision tree

Choose a posture **before** dispatching, and tell the user which one you're using.

### Posture A — Trivial (< ~30s)
Just run a sync `Bash` with the default timeout. Not "background work"; no framing needed.

### Posture B — Short blocking wait (up to ~10 min)
Run the work as a sync `Bash` with `timeout` set to cover it. You hold the turn; the result lands when the call returns.

**Tell the user:** *"Running now — about N minutes. I'll reply as soon as it finishes."*

### Posture C — Background, harness-notified (the default for anything that may outlive a tool call)
Launch with `run_in_background: true` (Bash or Agent), or arm a `Monitor`. Then either keep doing other useful work this turn or end the turn — **either way the harness re-invokes you when it completes/emits.**

- For a **single completion signal**, prefer `Bash run_in_background` with a command that exits on the condition: `until grep -q "Ready in" dev.log; do sleep 0.5; done` (the `sleep` is fine *inside* a background command). You get one notification when it's ready.
- For a **stream of events until a known end**, use `Monitor` with a command that emits a line per event and then exits.

**Tell the user (honest, because it's true here):** *"Started X in the background — I'll get a notification when it finishes and report then. Carrying on with Y meanwhile."*

When the notification arrives, **Read the output path** (for Bash) or use the `Agent` result (for a subagent — do not Read an agent's raw `.output` transcript), verify success, then report.

### Posture C-watch — Live event stream (`Monitor`)
When the user wants to *see* progress (each test result, each CI step, errors as they appear), use `Monitor`. **Coverage rule:** your filter must match every terminal state, not just the happy path — a monitor that greps only for the success marker stays silent through a crash, and silence looks identical to "still running." Widen the alternation to include failure signatures (`Error|FAILED|Traceback|Killed|OOM|cancelled`). Keep the filter selective (each line is a chat message); never pipe raw logs.

### Posture D — External / harness-can't-track (launchd next run, remote CI/deploy, another process's output)
You **cannot** be auto-woken here. Pick one, explicitly:
1. **Block now** with a bounded `Monitor` (poll the remote state, emit on every terminal status) or a `run_in_background` `until` loop — if the user wants to wait.
2. **Schedule a re-check** with `ScheduleWakeup` — only inside a `/loop`; choose a delay matched to how fast the state really changes.
3. **Defer honestly** to the next message.

**Tell the user:** *"That runs outside what I can watch from here. I can poll it now and hold the turn, or you ping me — even one word — when you want a status check and I'll look. Which do you prefer?"*

**launchd jobs specifically:** they run on the OS with no agent attached, so an interactive session cannot be woken by one. To act on a job's result, either check it on the next message, or rely on the job's own output (these repos' scheduled jobs commit and push their own results — see `docs/scheduled-tasks.md`).

### Posture E — Fire-and-forget
Work the user doesn't need a report on. Dispatch and don't promise anything; note where the output lands in case they ask later.

## Resumption Records — survive compaction and restarts

Harness task-tracking can be lost after context compaction or a session restart, so for any background dispatch you intend to come back to, put a structured breadcrumb in your **visible reply** (not buried in a tool result):

```markdown
**🔖 Resumption Record**
- **Goal:** <one-line summary of the work>
- **Posture:** <A | B | C | C-watch | D | E> — <why>
- **Mechanism:** <background Bash task / Monitor / background Agent / launchd job / remote CI>
- **Output / signal:** <path to read, or the condition that proves done>
- **Beads:** <bd-id> (status)
```

Omit lines that don't apply. For high-value or long work, also `bd remember` a one-line pointer so the breadcrumb outlives the transcript.

### Recovery (new or post-compaction session)
1. Scan recent assistant turns for a `🔖 Resumption Record`.
2. Check the output path / completion condition — has it landed?
3. A `run_in_background` task launched in a *previous* CLI session is not re-attachable by task ID, but the underlying process and its output file may persist — check the path, or `ps`/`pgrep` by a signature from the dispatch.
4. Report current state and ask whether to keep waiting, act, or close out.

## Interrupts

The user steers by interrupting. When they send a message mid-wait:
1. **Address their message first** — it takes priority.
2. **Then check the background task's state** — work launched with `run_in_background` keeps running independently of your turn; the interrupt doesn't kill it.
3. **Reconnect if they didn't steer away:** re-emit the Resumption Record and resume watching (or just await the harness notification). If they *did* steer away, say so and note the work is still running at `<output>` for later.

## Verify before declaring "done"

A completion notification proves the task returned, not that it worked. Before reporting success:
1. Read the output — confirm the **real** success signal (exit 0, the expected artifact exists and has the expected content, the "Final"/"PASS" marker is present), not just that a file appeared.
2. For load-bearing work, validate independently (see `autonomous` and `audit-compromises`).
3. If the work was supposed to be validated by a separate pass, finishing it is not the same as completing the task.

## Anti-patterns

1. **"I'll monitor in the background"** with nothing armed. Nothing monitors; you just ended the turn.
2. **Promising to watch a launchd job or remote CI** from an interactive session. You can't be woken by it — block, schedule (in a loop), or defer.
3. **Polling harness-tracked work.** It already re-invokes you on completion; the poll is wasted.
4. **A `Monitor` that greps only the success marker.** Silent through crashes. Cover terminal failure states too.
5. **Piping raw logs into `Monitor`.** Every line is a chat message; filter to the signals you'd act on (success *and* failure).
6. **Reading a background subagent's raw `.output`.** It's the full transcript and will flood your context — use the `Agent` result instead.
7. **Reporting "done" off the notification alone.** Read the output and confirm real success first.
