---
name: share-a-file
description: Use whenever you're about to surface a file, screenshot, image, chart, diagram, generated artifact, or any visual/content for the user to actually look at — "here, look at this", "let me show you", a screenshot you just captured, a report you generated. Encodes the one delivery model that works in this VS Code chat (a local markdown note they click to preview), the commit-on-demand GitHub flow for mobile/thick-client, and the graveyard of approaches that DON'T work — so no future session re-derives it. Triggers on producing any artifact you want a human to see, or on a complaint that an image/file/preview "doesn't open" or "won't render".
---

# Sharing a file so the user can actually see it

The Claude Code chat surfaces (VS Code extension, thick client, mobile) are hostile to images. After an exhaustive expedition (2026-06-14), exactly one model works well, plus a commit-on-demand path for other devices. Use this; don't re-explore the dead-ends listed at the bottom.

## The model — markdown-note-first (the default)

**Whatever you want to show, put it in a local markdown note and hand over one clickable `.md` link.** The user clicks it → it opens as a *rendered preview* in VS Code (screenshot embedded, narration around it). No git, no server, no cycles.

Steps:
1. Save any image to `screenshots/` (e.g. `screenshots/<topic>.png`).
2. Write a short note `screenshots/<topic>.md` that **embeds the image with a relative path** and narrates what it shows:
   ```markdown
   # <what this is>
   ![caption](<topic>.png)
   <a sentence or two of context>
   ```
   For non-image content (a table, a chunk of text, a diagram), the note just *is* that content. The note is the universal container.
3. Hand over a single link, using the literal label **VS Code**:
   > `<topic>` — [VS Code](screenshots/<topic>.md)
4. They click → rendered preview. Done. **Do not commit** unless asked.

This works because a relative `.md` link opens the local file, and the **Sticky Editor Associations** extension (see below) flips it from source to rendered preview automatically.

## Commit-on-demand — when it needs to travel (thick client / phone)

The VS Code link is **laptop-only** (the mobile/thick clients resolve repo-relative links to GitHub, which 404s until the file is committed). So:

- **Only when they ask** ("commit it", "push those", "I want to see it on my phone"): force-add and push the note + its image, then give the GitHub link.
- GitHub URLs are **deterministic by path**, so you *may* pre-write the link before committing — it just 404s until you push, then goes live at the same URL. Don't pre-commit eagerly; the user is in VS Code more often than not, and committing every screenshot wastes cycles + repo weight.
- **Markdown note on GitHub:** `https://github.com/<owner>/<repo>/blob/main/screenshots/<topic>.md` (renders the note + embedded image, with GitHub chrome).
- **Bare image, chrome-free, all surfaces:** append `?raw=true` to the blob URL, or use the `/raw/` path:
  `https://github.com/<owner>/<repo>/blob/main/screenshots/<topic>.png?raw=true`
  (This works for **private** repos via the logged-in session; `raw.githubusercontent.com` does NOT — it 404s without a token.)
- There is **no** chrome-free *rendered markdown* URL on GitHub. Chrome-free = images only.
- `screenshots/` is gitignored as scratch, so committing uses `git add -f`. Prune periodically (or move to a dedicated assets branch) if `main` gets noisy.

For a two-surface row when you know they'll want both: `<name>` — [VS Code](screenshots/<topic>.md) · [GitHub](<url>).

## The extension dependency (the magic that makes the link open as preview)

The VS Code link only opens as *rendered preview* (instead of raw source) because of a companion extension — **Sticky Editor Associations** (`sticky-editor-associations`; open-source at https://github.com/benfeely/vscode-sticky-editor-associations). It's installed in `~/.vscode/extensions/` (dev-installed via a symlink, or from the Marketplace once published) and reads `.vscode/settings.json`'s `workbench.editorAssociations` (`"**/screenshots/*.md": "vscode.markdown.preview.editor"`).

**If the user ever complains that notes open as source, or previews stopped working:** the fix is almost always "the extension isn't installed/loaded in this repo." Tell them: *"No worries — install the Sticky Editor Associations extension (and make sure this repo's `.vscode/settings.json` has the `screenshots/*.md` association), then reload the window."* For a new repo to get this behavior, it needs (a) the extension installed (global, one-time), (b) the `editorAssociations` entry in its `.vscode/settings.json`, (c) a gitignored `screenshots/` folder.

Note the extension can only *react* (reopen after the source paints), so there's a brief flash before the preview — that's a hard VS Code limit (per-extension API isolation; can't intercept the open). Don't try to "fix" the flash; it was thoroughly proven unfixable.

## Cross-surface cheat-sheet

| Surface | What works |
|---|---|
| VS Code (laptop) | `[VS Code](screenshots/note.md)` → preview (via the extension). No commit. |
| Thick client / mobile | GitHub link only (commit required). `?raw=true` for a bare image. |
| Immersive view | macOS Preview (`open <file>` — you run it; not clickable) or VS Code Zen Mode (`Cmd-K Z`) on an open preview. |

## The graveyard — do NOT re-try these (all proven dead 2026-06-14)

- **Inline images** `![](...)` (file/relative/`file://`/`data:`) → render as literal `[Image]`. Webview CSP blocks local `img-src`. (`http://localhost` *does* render inline but is laptop-only and rejected — needs a standing server, fails on mobile.)
- **`SendUserFile`** → no preview in the VS Code extension; a non-actionable "PNG" tile (can't open/download) on thick client + mobile. Useless. Don't use it to show images.
- **A chat link to a raw `.png`** (any scheme: relative, `file://`, `vscode://file/`) → does **nothing**. `showTextDocument` refuses to open a binary as text, so no editor opens, so there's nothing to react to.
- **`raw.githubusercontent.com`** on a private repo → 404 (needs a token). Use `?raw=true` on the github.com blob URL instead.
- **Monkey-patching `vscode.window.showTextDocument`** from a companion extension to intercept the open cleanly → impossible. VS Code gives each extension its own `vscode` API copy; you can't reach another extension's call. (This is why the extension can only react.)
- **A custom chat render component** (AG-UI-style) for images → not exposed to the agent; the chat only renders built-in tool types (e.g. AskUserQuestion cards).
- **GitHub chrome-free rendered markdown** → doesn't exist. Link the raw image instead.
