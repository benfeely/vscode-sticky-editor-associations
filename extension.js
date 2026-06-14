// Editor Association Enforcer
// ---------------------------
// VS Code's `workbench.editorAssociations` setting tells the editor resolver
// which editor to use for a file (e.g. open *.md in the rendered markdown
// preview). But an extension that opens a file via `window.showTextDocument`
// BYPASSES the resolver and always gets the plain text editor — your
// association is silently ignored. This is a documented VS Code gap
// (microsoft/vscode#98473, #94408).
//
// This extension closes that gap: when a plain text editor becomes active for
// a file that your `editorAssociations` says should use a different editor, it
// reopens that file with the associated editor via the built-in
// `vscode.openWith` command. It honors YOUR config — no hardcoded rules — so it
// is naturally scoped by whatever globs you set.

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

function activate(context) {
  // Guard against re-acting on a uri we just reopened (belt-and-suspenders;
  // a custom editor isn't a TextEditor, so the active-editor event won't
  // normally re-fire for it).
  const reopening = new Set();

  const handle = (editor) => {
    if (!editor) return;
    if (vscode.workspace.getConfiguration("editorAssociationEnforcer").get("enabled") === false)
      return;

    const uri = editor.document.uri;
    if (uri.scheme !== "file") return; // ignore output/git/untitled/etc.
    if (editor.document.isDirty) return; // never disrupt unsaved edits

    const key = uri.toString();
    if (reopening.has(key)) return;

    const viewType = associatedViewType(uri);
    if (!viewType) return; // no association, or it's the plain text editor

    // We're in a plain TextEditor but the association wants another editor →
    // the resolver was bypassed. Reopen in the associated editor, same column.
    reopening.add(key);
    Promise.resolve(
      vscode.commands.executeCommand("vscode.openWith", uri, viewType, editor.viewColumn)
    ).then(
      () => setTimeout(() => reopening.delete(key), 1000),
      () => setTimeout(() => reopening.delete(key), 1000)
    );
  };

  context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(handle));
  // Catch an editor that's already active when we activate.
  if (vscode.window.activeTextEditor) handle(vscode.window.activeTextEditor);
}

function deactivate() {}

module.exports = { activate, deactivate };
