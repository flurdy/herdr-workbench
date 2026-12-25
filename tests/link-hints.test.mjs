import assert from "node:assert/strict";
import test from "node:test";

import { ALPHABET, extractLinks, labelLinks, pageRows, readLinks } from "../mods/link-hints/links.js";

test("named targets keep exact punctuation and share canonical deduplication with plain text", () => {
  const targets = ["https://EXAMPLE.org", "https://example.org/", "https://example.net/issue?tag=a,b!", "http://localhost:8080/view#part"];
  assert.deepEqual(extractLinks("Preview · https://example.org/ and (www.example.com/docs).", targets), [
    targets[0], targets[2], targets[3], "https://www.example.com/docs",
  ]);
});

test("rejects malformed, misleading and non-web destinations, not just unknown protocols", () => {
  const bad = [null, 9, "", "file:///tmp/www.example.com", "javascript:https://example.org", "ftp://example.org",
    "www.example.org", "https://", "https:///missing", "https://good.example@other.example/", "https://x:99999",
    "https://bad.example/\npath", "https://bad.example/a b", "https://bad.example/\u202ecod.exe", "https://x\\example.org"];
  assert.deepEqual(extractLinks("Label", [...bad,"https://ok.example/path"]), ["https://ok.example/path"]);
});

test("only observes the selected terminal and keeps the visible screen on observer errors", async () => {
  const hc = async args => {
    assert.deepEqual(args, ["read", "--json", "--lines", "0", "desk/t9"]);
    return { code: 0, stdout: JSON.stringify({ text: "Preview and www.example.net" }) };
  };
  const exec = async (cmd, args, opts) => {
    assert.equal(cmd, "python3");
    assert.deepEqual(args, ["-IB", "/app/mods/link-hints/observe.py", "desk/t9"]);
    assert.ok(opts.timeout > 0 && opts.timeout <= 5000);
    return { code: 0, stdout: '["https://example.org/demo"]' };
  };
  const visible = "https://www.example.net";
  const read = observe => readLinks("desk/t9", hc, observe, "/app");
  assert.deepEqual((await read(exec)).map(l => l.url), ["https://example.org/demo", visible]);
  for (const observe of [
    async () => { throw Error("timeout"); },
    async () => ({ code: 1, stdout: '["https://failed.example"]' }),
    async () => ({ code: 0, stdout: "bad JSON" }),
    async () => ({ code: 0, stdout: "{}" }),
  ]) {
    assert.deepEqual(await read(observe), [{ hint: "s", url: visible }]);
  }
});

test("keeps web links only, in screen order and once each", () => {
  const screen = [
    "see https://example.com/b then http://example.org/a",
    "again https://example.com/b, www.example.net/docs",
    "file:///etc/passwd javascript:alert(1) ftp://example.com https:// !echo hi",
  ].join("\n");
  assert.deepEqual(extractLinks(screen), [
    "https://example.com/b", "http://example.org/a", "https://www.example.net/docs",
  ]);
});

test("drops surrounding punctuation but keeps balanced brackets", () => {
  assert.deepEqual(extractLinks("(see http://example.net/wiki_(x))."), ["http://example.net/wiki_(x)"]);
  assert.deepEqual(extractLinks("[docs](https://example.com/a?b=1#c)!"), ["https://example.com/a?b=1#c"]);
  assert.deepEqual(extractLinks('"https://example.com/q", <https://example.com/r>…'), [
    "https://example.com/q", "https://example.com/r",
  ]);
});

test("no hint is the start of another", () => {
  for (const count of [1, ALPHABET.length, ALPHABET.length + 1, 300]) {
    const hints = labelLinks(Array.from({ length: count }, (_, i) => `https://example.com/${i}`)).map(l => l.hint);
    assert.equal(new Set(hints).size, count);
    assert.equal(new Set(hints.map(h => h.length)).size, 1);
  }
});

test("the selected row stays visible in long lists and short windows", () => {
  const rows = Array.from({ length: 40 }, (_, i) => i);
  for (const height of [60, 200, 800]) for (const at of [0, 20, 39]) {
    const { start, visible } = pageRows(rows, at, height);
    assert.ok(visible.includes(at));
    assert.equal(visible[0], start);
  }
  assert.deepEqual(pageRows([], 0, 800).visible, []);
});
