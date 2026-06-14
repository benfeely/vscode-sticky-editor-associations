// Editor Association Enforcer
// ---------------------------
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

/** Compile a VS Code editorAssociations glob into an anchored RegExp.
 *  Supports `*` (within a path segment), `**` (across segments) and `?`. */
function globToRegExp(glob) {
  let re = "^";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") {
        re += ".*";
        i++;
        if (glob[i + 1] === "/") i++; // consume the slash after **
      } else {
        re += "[^/]*";
      }
    } else if (c === "?") {
      re += "[^/]";
    } else if ("\\^$.|+()[]{}".indexOf(c) !== -1) {
      re += "\\" + c;
    } else {
      re += c;
    }
  }
  return new RegExp(re + "$");
}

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
      .getConfiguration("editorAssociationEnforcer")
      .get("enabled") !== false
  );
}

// Some editors expose a command that reopens the active text editor AS that
// editor IN PLACE — morphing the single tab from source to the target editor.
// Prefer it when known; otherwise fall back to openWith + close-the-source.
const IN_PLACE_REOPEN = {
  "vscode.markdown.preview.editor": "markdown.reopenAsPreview",
};

/** Close any plain-text tab for the given uri (leaves custom/preview tabs). */
function closeTextTab(uriString) {
  try {
    for (const group of vscode.window.tabGroups.all) {
      for (const tab of group.tabs) {
        if (
          tab.input instanceof vscode.TabInputText &&
          tab.input.uri.toString() === uriString
        ) {
          vscode.window.tabGroups.close(tab);
        }
      }
    }
  } catch (_) {
    /* Tabs API unavailable, or the tab is already gone */
  }
}

function activate(context) {
  // React to a text editor becoming active. We act synchronously so the command
  // targets exactly this (just-activated) editor; no debounce, so rapid repeat
  // opens each convert reliably. No loop: the reopened editor is a custom editor,
  // not a TextEditor, so this event won't re-fire for it.
  const handle = (editor) => {
    if (!editor || !isEnabled()) return;
    const uri = editor.document.uri;
    if (uri.scheme !== "file") return;
    if (editor.document.isDirty) return; // never disrupt unsaved edits

    const viewType = associatedViewType(uri);
    if (!viewType) return; // no association, or it's the plain text editor

    const inPlaceCmd = IN_PLACE_REOPEN[viewType];
    if (inPlaceCmd) {
      // Morph the active source tab into the target editor — single tab.
      vscode.commands.executeCommand(inPlaceCmd);
    } else {
      // General path: open the associated editor, then close the source tab.
      const key = uri.toString();
      Promise.resolve(
        vscode.commands.executeCommand("vscode.openWith", uri, viewType, editor.viewColumn)
      ).then(() => closeTextTab(key));
    }
  };

  context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(handle));
  // Reconcile an editor that's already active when we activate.
  if (vscode.window.activeTextEditor) handle(vscode.window.activeTextEditor);
}

function deactivate() {}

module.exports = { activate, deactivate };
