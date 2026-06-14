# Editor Association Enforcer

A tiny VS Code extension that makes `workbench.editorAssociations` stick — even when another extension opens a file the "wrong" way.

## The problem

`workbench.editorAssociations` lets you pick which editor opens a file. For example, open every Markdown file in the rendered preview:

```jsonc
"workbench.editorAssociations": {
  "**/screenshots/*.md": "vscode.markdown.preview.editor"
}
```

This works when you open a file from the Explorer, Quick Open, or Source Control. **But it is silently ignored when an extension opens the file via `window.showTextDocument(uri)`** — that API bypasses VS Code's editor resolver and always gives you the plain text editor. Many extensions open file links that way (chat panels, "go to file" actions, log viewers), so your association doesn't apply and you land in source instead of your chosen editor.

This is a known, unresolved VS Code limitation:
- [microsoft/vscode#98473 — `showTextDocument`: option for CustomTextEditorProvider](https://github.com/microsoft/vscode/issues/98473)
- [microsoft/vscode#94408 — share "Reopen with" / editor associations](https://github.com/microsoft/vscode/issues/94408)

## What this does

It listens for a plain text editor becoming active. If your `editorAssociations` says that file should use a different editor, it reopens the file in the associated editor via the built-in `vscode.openWith` command — same editor group, no fuss.

- **Config-driven.** It honors *your* `workbench.editorAssociations` as-is. No hardcoded file types or folders — it's naturally scoped by whatever globs you set.
- **General.** Works for any editor association: the Markdown preview, the Hex editor, image editors, any custom editor.
- **Targeted.** Only files matching a non-text association are touched; everything else opens normally and stays editable.

## Example

With the association above, clicking a chat/file link to `screenshots/note.md` opens it directly in the rendered Markdown preview instead of source — while every other `.md` (plans, notes, code docs) still opens as editable text.

## Limitations

This extension can only **react** — it reopens the file *after* it has already opened in the plain text editor. VS Code hands each extension its own copy of the `vscode` API, so a companion extension cannot intercept another extension's `showTextDocument` call up front. In practice that means the source view paints for a moment before the swap. Reopening in place (e.g. `markdown.reopenAsPreview`) keeps that swap to a single tab and as quick as possible.

## Settings

| Setting | Default | Description |
|---|---|---|
| `editorAssociationEnforcer.enabled` | `true` | Reopen files in their associated editor when opened in a mismatched one. |

## Install (development)

No build step. Symlink or copy this folder into your VS Code extensions directory and reload:

```bash
ln -s "$(pwd)" ~/.vscode/extensions/benfeely.editor-association-enforcer-0.0.1
# then: Developer: Reload Window
```

## License

MIT
