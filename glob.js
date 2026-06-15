// Compile a VS Code `editorAssociations` glob into an anchored, case-insensitive
// RegExp. Supports the syntax those globs actually use:
//   *      — any run of characters within a single path segment (no `/`)
//   **     — across segments; `**/` is segment-boundary-anchored (zero+ segments)
//   ?      — a single non-`/` character
//   {a,b}  — alternation
//   [a-z]  — a character class
// Matching is case-insensitive, mirroring how VS Code matches these globs on
// macOS/Windows. (A malformed pattern throws; callers treat that as "no match".)
function globToRegExp(glob) {
  let re = "^";
  let braceDepth = 0;
  let inClass = false;
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (inClass) {
      re += c; // pass character-class contents through verbatim
      if (c === "]") inClass = false;
      continue;
    }
    if (c === "*") {
      if (glob[i + 1] === "*") {
        i++;
        if (glob[i + 1] === "/") {
          i++;
          re += "(?:.*/)?"; // `**/` → zero or more whole path segments
        } else {
          re += ".*"; // trailing / standalone `**`
        }
      } else {
        re += "[^/]*"; // `*` → stays within one segment
      }
    } else if (c === "?") {
      re += "[^/]";
    } else if (c === "[") {
      inClass = true;
      re += "[";
    } else if (c === "{") {
      braceDepth++;
      re += "(?:";
    } else if (c === "}" && braceDepth > 0) {
      braceDepth--;
      re += ")";
    } else if (c === "," && braceDepth > 0) {
      re += "|";
    } else if ("\\^$.|+(){}".indexOf(c) !== -1) {
      re += "\\" + c; // escape regex metacharacters
    } else {
      re += c;
    }
  }
  return new RegExp(re + "$", "i");
}

module.exports = { globToRegExp };
