# Changelog

All notable changes to **Sticky Editor Associations** are documented here.

## [0.2.0] — 2026-06-20

- New `stickyEditorAssociations.openExternally` setting: globs for files that
  should not open inside VS Code at all, but be handed to the OS default
  application (e.g. open `.pptx` in PowerPoint, `.xlsx` in Excel). Targets the
  binary/Office formats VS Code can't render and that an agent file-link
  otherwise dead-ends on.
- Watches the tab model (`window.tabGroups.onDidChangeTabs`) in addition to the
  active-text-editor signal, so it also catches files that open in the binary
  placeholder or a custom editor (which never become a text editor). Closes the
  tab once the file is handed off.
- Reconciles already-open matching tabs at activation.

## [0.1.0] — 2026-06-15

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
