// Standalone test for the glob matcher (no VS Code, no test framework).
// Run: node test/glob.test.js
const assert = require("assert");
const { globToRegExp } = require("../glob");

const cases = [
  // [glob, subject, shouldMatch]
  ["*.md", "note.md", true],
  ["*.md", "NOTE.MD", true], // case-insensitive, like VS Code
  ["*.md", "a/note.md", false], // `*` stays within one segment
  ["**/screenshots/*.md", "/u/x/screenshots/n.md", true],
  ["**/screenshots/*.md", "screenshots/n.md", true], // `**/` matches zero segments
  ["**/screenshots/*.md", "/u/x/myscreenshots/n.md", false], // segment boundary (the bug we fixed)
  ["**/screenshots/*.md", "/u/x/screenshots/sub/n.md", false], // `*` not across `/`
  ["*.{svg,png}", "icon.png", true],
  ["*.{svg,png}", "icon.svg", true],
  ["*.{svg,png}", "icon.gif", false],
  ["{a,{b,c}}.md", "b.md", true], // nested braces
  ["{a,{b,c}}.md", "d.md", false],
  ["[0-9]*.md", "3x.md", true],
  ["[0-9]*.md", "x3.md", false],
  ["a?c.md", "abc.md", true],
  ["a?c.md", "a/c.md", false], // `?` is not `/`
  ["**/*.svg", "/deep/nested/path/a.svg", true],
  ["a,b.md", "a,b.md", true], // a comma OUTSIDE braces is literal
  ["a,b.md", "aXb.md", false],
];

let failures = 0;
for (const [glob, subject, expect] of cases) {
  const got = globToRegExp(glob).test(subject);
  if (got !== expect) {
    failures++;
    console.error(`FAIL  ${glob}  vs  ${subject}  → got ${got}, expected ${expect}`);
  }
}
assert.strictEqual(failures, 0, `${failures} glob case(s) failed`);

// Malformed patterns must throw — the contract that lets the caller treat a bad
// pattern as "no match" (it wraps globToRegExp(...).test(...) in try/catch).
for (const bad of ["{", "{a,b", "[", "[abc", "a[b"]) {
  assert.throws(() => globToRegExp(bad), `expected ${JSON.stringify(bad)} to throw`);
}

console.log(`glob: all ${cases.length} match cases + malformed-pattern contract passed`);
