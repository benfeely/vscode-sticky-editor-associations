# Sticky Editor Associations

> Make `workbench.editorAssociations` actually stick — even when another extension opens a file the wrong way.

You told VS Code to open `*.md` in the Markdown preview (or `*.svg` in an image editor). It works from the Explorer… but then some extension opens a file link and you land in raw source instead. **Sticky Editor Associations** fixes that: it notices a file that opened in the plain text editor against your settings and reopens it in the editor your `editorAssociations` actually specify.

## Why you might need it

`workbench.editorAssociations` lets you choose which editor opens a file:

```jsonc
"workbench.editorAssociations": {
  "**/screenshots/*.md": "vscode.markdown.preview.editor"
}
```

VS Code honors this from the Explorer, Quick Open, and Source Control. **But it's silently ignored when an extension opens a file via `window.showTextDocument(uri)`** — that API bypasses VS Code's editor resolver and always hands you the plain text editor. Chat panels, "go to file" actions, and log viewers all open files this way, so your association doesn't apply.

This is a known, unresolved VS Code limitation — [microsoft/vscode#98473](https://github.com/microsoft/vscode/issues/98473), [microsoft/vscode#94408](https://github.com/microsoft/vscode/issues/94408).

## What it does

It listens for a plain text editor becoming active. If your `editorAssociations` says that file belongs in a different editor, it reopens it there — morphing the tab **in place** for Markdown (via `markdown.reopenAsPreview`), or via `vscode.openWith` for any other association.

- **Config-driven** — honors *your* `editorAssociations` as-is. No hardcoded file types or folders; it's scoped by whatever globs you set (supports `*`, `**`, `?`, `{a,b}` and `[…]`, matched case-insensitively, like VS Code).
- **General** — the Markdown preview is the most-exercised path; any other associated editor (image viewers, the Hex editor, custom editors) is reopened via the built-in `vscode.openWith`.
- **Targeted** — only files matching a non-text association are touched; everything else opens normally and stays editable.

## Opening files outside VS Code (Office, binaries)

Some files have no useful VS Code editor at all — Word, Excel, PowerPoint, and other binaries just show a placeholder. When an agent or a file link hands you one, you usually want it in its **native app**, not stuck in a dead tab. Set `stickyEditorAssociations.openExternally` to a list of globs, and any matching file is handed to the OS default application and its VS Code tab is closed:

```jsonc
"stickyEditorAssociations.openExternally": [
  "**/*.docx",
  "**/*.xlsx",
  "**/*.pptx"
]
```

This watches the tab model directly (not just text editors), so it also catches files that land in the binary placeholder. Same reactive caveat as the preview swap: the placeholder shows for a moment before the file is handed off and the tab closes.

## Quick start

1. Install the extension.
2. Add an association in your User or Workspace `settings.json`:
   ```jsonc
   "workbench.editorAssociations": {
     "**/screenshots/*.md": "vscode.markdown.preview.editor"
   }
   ```
3. Reload the window. Now even a chat/file link to `screenshots/note.md` opens directly in the rendered Markdown preview — while every other `.md` still opens as editable source.

## Using with Claude Code (the original motivation)

This was built so AI coding agents can actually *show you things*. In the Claude Code VS Code chat, an agent can't render an image inline — but it **can** hand you a clickable link to a local markdown note that embeds the image. With Sticky Editor Associations, that link opens straight into the rendered preview instead of raw source.

The repo ships a companion **`share-a-file`** Claude Code skill ([`skill/share-a-file/SKILL.md`](skill/share-a-file/SKILL.md)) that teaches an agent the whole pattern: save content into a `screenshots/*.md` note, hand over one preview link, and — on request — commit it for a GitHub link that also works on mobile. Drop it into your `.claude/skills/` to give your agent the same ability.

## Settings

| Setting | Default | Description |
|---|---|---|
| `stickyEditorAssociations.enabled` | `true` | Reopen files in their associated editor when they open in a mismatched one. |
| `stickyEditorAssociations.openExternally` | `[]` | Globs for files to hand to the OS default app instead of opening in VS Code (e.g. `**/*.pptx`). |

## Limitations

This extension can only **react** — it reopens the file *after* it has already opened in the plain text editor. VS Code hands each extension its own copy of the `vscode` API, so a companion extension cannot intercept another extension's `showTextDocument` call up front. In practice the source view paints for a moment before the swap. For Markdown the swap is in place (single tab); other editors are reopened via `vscode.openWith` and the source tab is closed once the new one opens.

## Install from a local build

No build step — package the VSIX and install it:

```bash
git clone https://github.com/benfeely/vscode-sticky-editor-associations
cd vscode-sticky-editor-associations
npx @vscode/vsce package
code --install-extension sticky-editor-associations-0.1.0.vsix
```

To hack on it, open the folder in VS Code and press `F5` for an Extension Development Host. The glob matcher has a standalone test: `node test/glob.test.js`.

## License

MIT — see [LICENSE](LICENSE).
