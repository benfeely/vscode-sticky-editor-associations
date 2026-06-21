// Sticky Editor Associations
// --------------------------
// VS Code's `workbench.editorAssociations` decides which editor opens a file
// (e.g. *.md in the rendered Markdown preview). But when an extension opens a
// file via `window.showTextDocument` it BYPASSES the editor resolver and you
// get the plain text editor instead — your association is ignored. This is a
// documented VS Code gap (microsoft/vscode#98473, #94408).
//
// This extension reconciles that after the fact: when a plain text editor
// becomes active for a file your associations map to another editor, it reopens
// the file in the associated editor — morphing the tab in place when the target
// editor supports it. It honors YOUR config, so it is naturally scoped by
// whatever globs you set.
//
// Limitation (by VS Code design): a companion extension can only REACT. Each
// extension is handed its own copy of the `vscode` API, so we cannot intercept
// another extension's `showTextDocument` call up front — the source view paints
// briefly before we swap it. Reopening in place keeps that swap to one tab.

const vscode = require("vscode");
const cp = require("child_process");
const { globToRegExp } = require("./glob");

/** Return the associated editor viewType for a uri per workbench.editorAssociations,
 *  or undefined if none applies (or the association is the plain text editor). */
function associatedViewType(uri) {
  const cfg =
    vscode.workspace.getConfiguration("workbench").get("editorAssociations") ||
    {};
  const path = uri.path; // always forward-slash
  const base = path.split("/").pop() || "";
  for (const pattern of Object.keys(cfg)) {
    const viewType = cfg[pattern];
    if (!viewType || viewType === "default") continue; // text editor is fine
    // Patterns containing a slash match the path; otherwise the basename
    // (mirrors how VS Code matches editorAssociations globs).
    const subject = pattern.indexOf("/") !== -1 ? path : base;
    try {
      if (globToRegExp(pattern).test(subject)) return viewType;
    } catch (_) {
      /* ignore a malformed pattern */
    }
  }
  return undefined;
}

function isEnabled() {
  return (
    vscode.workspace
      .getConfiguration("stickyEditorAssociations")
      .get("enabled") !== false
  );
}

/** True if `uri` matches one of the `stickyEditorAssociations.openExternally`
 *  globs — files the user wants handed to the OS default app, not opened in
 *  VS Code at all. Glob/subject matching mirrors associatedViewType. */
function shouldOpenExternally(uri) {
  const globs = vscode.workspace
    .getConfiguration("stickyEditorAssociations")
    .get("openExternally");
  if (!Array.isArray(globs) || globs.length === 0) return false;
  const path = uri.path; // forward-slash
  const base = path.split("/").pop() || "";
  for (const pattern of globs) {
    if (!pattern) continue;
    const subject = pattern.indexOf("/") !== -1 ? path : base;
    try {
      if (globToRegExp(pattern).test(subject)) return true;
    } catch (_) {
      /* ignore a malformed pattern */
    }
  }
  return false;
}

/** Launch a file in the OS default application, outside VS Code. Best effort. */
function launchExternally(fsPath) {
  try {
    if (process.platform === "darwin") {
      cp.spawn("open", [fsPath], { detached: true, stdio: "ignore" }).unref();
    } else if (process.platform === "win32") {
      // `start` is a cmd builtin; the empty "" is its window-title argument.
      cp.spawn("cmd", ["/c", "start", "", fsPath], {
        detached: true,
        stdio: "ignore",
      }).unref();
    } else {
      cp.spawn("xdg-open", [fsPath], { detached: true, stdio: "ignore" }).unref();
    }
  } catch (_) {
    /* best effort; nothing else we can do */
  }
}

/** The resource uri behind a tab, across the input types that carry one
 *  (text, custom/binary editors, notebooks). */
function tabResourceUri(tab) {
  const input = tab && tab.input;
  if (input && input.uri && typeof input.uri.toString === "function") {
    return input.uri;
  }
  return undefined;
}

// Some editors expose a command that reopens the active text editor AS that
// editor IN PLACE — morphing the single tab from source to the target editor.
// Prefer it when known; otherwise fall back to openWith + close-the-source.
const IN_PLACE_REOPEN = {
  "vscode.markdown.preview.editor": "markdown.reopenAsPreview",
};

/** Close the plain-text tab(s) for `uriString`, but ONLY once the associated
 *  (non-text) editor has actually opened for it — so a failed/no-op reopen can
 *  never strand the user with the source closed and nothing shown. */
function closeTextTab(uriString) {
  try {
    const tabs = vscode.window.tabGroups.all.flatMap((g) => g.tabs);
    const associatedOpened = tabs.some(
      (t) =>
        !(t.input instanceof vscode.TabInputText) &&
        t.input &&
        typeof t.input.uri?.toString === "function" &&
        t.input.uri.toString() === uriString,
    );
    if (!associatedOpened) return;
    for (const t of tabs) {
      if (
        t.input instanceof vscode.TabInputText &&
        t.input.uri.toString() === uriString
      ) {
        vscode.window.tabGroups.close(t);
      }
    }
  } catch (_) {
    /* Tabs API unavailable, or the tab is already gone */
  }
}

function activate(context) {
  // URIs whose reopen is currently in flight — a cheap re-entrancy guard so a
  // reopen we triggered can't be re-processed (and a future text-like custom
  // editor can't loop). Cleared the moment the reopen settles, so distinct user
  // re-clicks of other files are never suppressed.
  const inFlight = new Set();

  const handle = (editor) => {
    if (!editor || !isEnabled()) return;
    const uri = editor.document.uri;
    if (uri.scheme !== "file") return;
    if (editor.document.isDirty) return; // never disrupt unsaved edits

    const key = uri.toString();
    if (inFlight.has(key)) return;

    const viewType = associatedViewType(uri);
    if (!viewType) return; // no association, or it's the plain text editor

    inFlight.add(key);
    const done = () => inFlight.delete(key);

    const inPlaceCmd = IN_PLACE_REOPEN[viewType];
    // The in-place morph (single tab, no flicker) targets the ACTIVE editor, not
    // a uri — so only fire it while THIS just-activated editor is still active.
    // If focus already moved, fall back to the uri-explicit openWith path, which
    // can never act on the wrong file. (A sub-tick race remains between this
    // check and the async command running; it's inherent to the no-uri command,
    // bounded to one macrotask, and worst-case only re-targets another markdown
    // editor — VS Code exposes no uri-targeted in-place reopen.)
    if (inPlaceCmd && vscode.window.activeTextEditor === editor) {
      Promise.resolve(vscode.commands.executeCommand(inPlaceCmd)).then(done, done);
    } else {
      Promise.resolve(
        vscode.commands.executeCommand("vscode.openWith", uri, viewType, editor.viewColumn),
      )
        .then(() => closeTextTab(key))
        .then(done, done);
    }
  };

  context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(handle));
  // Reconcile an editor that's already active when we activate.
  if (vscode.window.activeTextEditor) handle(vscode.window.activeTextEditor);

  // --- Open-externally ---------------------------------------------------
  // Files mapped to the OS default app (e.g. *.pptx) never open in a *text*
  // editor, so onDidChangeActiveTextEditor never sees them. Watch the tab model
  // instead — it fires for every editor kind (binary placeholder, custom
  // editors, notebooks) — and hand a matching file to the OS, then close its tab.
  const handleExternal = (tab) => {
    if (!isEnabled()) return;
    const uri = tabResourceUri(tab);
    if (!uri || uri.scheme !== "file") return;
    if (!shouldOpenExternally(uri)) return;
    const key = uri.toString();
    if (inFlight.has(key)) return;
    inFlight.add(key);
    launchExternally(uri.fsPath);
    Promise.resolve(vscode.window.tabGroups.close(tab)).then(
      () => inFlight.delete(key),
      () => inFlight.delete(key),
    );
  };

  if (vscode.window.tabGroups && vscode.window.tabGroups.onDidChangeTabs) {
    context.subscriptions.push(
      vscode.window.tabGroups.onDidChangeTabs((e) => {
        for (const tab of e.opened) handleExternal(tab);
      }),
    );
    // Reconcile any matching tab already open when we activate.
    for (const g of vscode.window.tabGroups.all) {
      for (const tab of g.tabs) handleExternal(tab);
    }
  }
}

function deactivate() {}

module.exports = { activate, deactivate };
