# Changelog

All notable changes to **Sticky Editor Associations** are documented here.

## [0.1.0] — 2026-06-14

Initial public release.

- Reopen a file in its `workbench.editorAssociations`-configured editor when an
  extension opens it via `window.showTextDocument` and bypasses VS Code's editor
  resolver.
- Config-driven: honors your existing `editorAssociations`, scoped by your own globs.
- In-place reopen for Markdown (`markdown.reopenAsPreview`, gated on the file
  still being the active editor); `vscode.openWith` + close-the-source for any
  other associated editor (only closes the source once the new editor opened).
- Glob matching mirrors VS Code: `*`, `**` (segment-anchored), `?`, `{a,b}`,
  `[…]`, case-insensitive. Standalone test in `test/glob.test.js`.
- `stickyEditorAssociations.enabled` setting (default `true`).
