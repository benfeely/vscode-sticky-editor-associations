#!/usr/bin/env bash
# copilot-context.sh — adapter that lets GitHub Copilot run the SAME hook scripts
# Claude Code runs, from .github/hooks/*.json.
#
# Why it exists (all verified empirically 2026-07-14, Copilot CLI 1.0.70):
#   - Copilot injects hook output ONLY when stdout is {"additionalContext": "..."}.
#     Plain stdout and Claude's {"hookSpecificOutput": …} envelope are silently ignored.
#   - Hooks fire only when the repo is in Copilot's trusted folders (otherwise they are
#     silently skipped — see docs/copilot-harness.md for the trust setup step).
#   - The hook's stdin payload carries "initial_prompt" for headless one-shots
#     (`copilot -p …`) and not for interactive sessions.
#
# Behavior: run the wrapped command, wrap its stdout for Copilot. Skip entirely —
# no context injection — when the session is a headless one-shot (initial_prompt
# present) or WS_NO_HOOKS=1 is exported by a calling script (delegate.sh). Headless
# runs are delegated work; the Director's charter and memory dumps must never leak
# into them (same reason Claude's SubagentStart pipe never targets subprocesses).
#
# If the wrapped command emits Claude's hookSpecificOutput envelope (pipe-role.sh
# does), the inner additionalContext is unwrapped and re-wrapped for Copilot.
#
# Claude Code never runs this file; it reads .claude/settings.json directly. This
# adapter exists so one set of hook scripts serves both harnesses. Parity map:
# docs/copilot-harness.md.
set -uo pipefail

[ "${WS_NO_HOOKS:-0}" = "1" ] && exit 0

payload="$(cat 2>/dev/null || true)"
if PAYLOAD="$payload" python3 -c '
import json, os, sys
try:
    p = json.loads(os.environ.get("PAYLOAD") or "{}")
except Exception:
    sys.exit(1)
sys.exit(0 if p.get("initial_prompt") else 1)
' 2>/dev/null; then
  exit 0
fi

out="$("$@" 2>/dev/null)" || true
[ -z "${out:-}" ] && exit 0

OUT="$out" python3 -c '
import json, os
out = os.environ["OUT"]
try:
    j = json.loads(out)
    inner = j.get("hookSpecificOutput", {}).get("additionalContext")
    if inner is not None:
        out = inner
except Exception:
    pass
print(json.dumps({"additionalContext": out}))
'
