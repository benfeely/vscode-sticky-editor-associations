# Sticky Editor Associations — working notes

A small VS Code extension that makes `workbench.editorAssociations` stick. When
an extension opens a file via `window.showTextDocument` (bypassing VS Code's
editor resolver) and lands you in the plain text editor against your
associations, this reopens it in the editor you actually configured. See
[README.md](README.md) for the user-facing story.

## Layout

- `extension.js` — the whole extension (CommonJS, no bundler). Two behaviors:
  reopen-in-associated-editor (reactive, driven by `onDidChangeActiveTextEditor`)
  and open-externally (hands OS-native files like `.pptx` to the default app via
  the tab model).
- `glob.js` — compiles an `editorAssociations` glob into an anchored,
  case-insensitive `RegExp` (`*`, `**`, `?`, `{a,b}`, `[…]`). Mirrors how VS Code
  matches these globs.
- `test/glob.test.js` — standalone test for the glob matcher (no VS Code, no
  framework).
- `skill/share-a-file/` — a companion Claude Code skill shipped for users; not
  part of the extension runtime.

## Loop

- **Test:** `npm test` (runs `node test/glob.test.js`). Adjust the case table in
  that file when you touch glob semantics.
- **Package:** `npx @vscode/vsce package` → `.vsix`. There is no compile step;
  `main` points straight at `extension.js`.
- **Install a local build:** `code --install-extension sticky-editor-associations-<version>.vsix`.
- **Iterate:** open the folder in VS Code and press `F5` for an Extension
  Development Host.

## Conventions

- **Zero runtime dependencies, plain JavaScript, CommonJS `require`.** Keep it
  that way — no TypeScript, no bundler, no `node_modules` shipped.
- **Config-driven, never hardcode file types.** Behavior is scoped entirely by
  the user's `workbench.editorAssociations` and the two
  `stickyEditorAssociations.*` settings (`enabled`, `openExternally`). New
  behavior should read from config, not bake in globs.
- **React safely.** The extension can only act *after* a file has opened, so
  every reopen/close is guarded: never disrupt a dirty editor, and only close a
  source tab once the associated editor has actually opened.
- **Keep `test/`, `skill/`, and repo metadata out of the `.vsix`** — see
  `.vscodeignore`.
- When you add a setting or change behavior, update `README.md`, `CHANGELOG.md`,
  and bump `version` in `package.json`.
