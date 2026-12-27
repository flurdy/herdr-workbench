import assert from "node:assert/strict";
import test from "node:test";
import { inboxFacts } from "../mods/t3-inbox/facts.js";

const pi = { address: "t1", app: "pi", status: "blocked" };
function terminal(kind, msg, changes = {}) {
  return { ...pi, state: "live", report: { app: "pi", state: "blocked", kind, msg }, ...changes };
}
function frame(...terminals) {
  return inboxFacts(new Map(terminals.map(t => [t.address, t])), [], []);
}

test("the hover title follows the current Pi dialog and disappears on answer or exit", () => {
  const approval = terminal("permission", "Allow the demo?");
  const question = terminal("question", "Which colour?");
  const first = frame(approval)(pi);
  assert.equal(first.attention, "Approval");
  assert.equal(first.promptTitle, "Allow the demo?");
  const next = frame(question)(pi);
  assert.equal(next.attention, "Input");
  assert.equal(next.promptTitle, "Which colour?");
  assert.equal(frame({ ...question, status: "working" })(pi).promptTitle, null);
  assert.equal(frame({ ...question, state: "finished" })(pi).promptTitle, null);
  assert.equal(frame()(pi).promptTitle, null);
});

test("only the agent's own matching blocked report can supply a preview", () => {
  const helper = terminal("question", "Choose a map", { address: "t2", parent: pi.address });
  const facts = frame(terminal("permission", "Old", { status: "working" }), helper);
  assert.equal(facts(pi).promptTitle, null);
  assert.equal(facts(helper).promptTitle, "Choose a map");
  const current = terminal("permission", "Allow?");
  const stale = frame({ ...current, report: { ...current.report, state: "done" } })(pi);
  assert.equal(stale.promptTitle, null);
  assert.equal(stale.attention, null);
  for (const status of ["idle", "working", "done", "error"]) {
    assert.equal(frame(current)({ ...pi, status }).promptTitle, null);
  }
  assert.equal(frame(current)({ ...pi, app: "other" }).promptTitle, null);
  assert.equal(frame({ ...current, report: { ...current.report, app: "other" } })(pi).promptTitle, null);
  assert.equal(frame(terminal("auth", "Log in"))(pi).promptTitle, null);
  const failed = frame({ ...current, status: "error", report: { state: "error", msg: "Failed" } })(pi);
  assert.equal(failed.promptTitle, null);
  assert.equal(failed.attention, "Failed");
  assert.equal(failed.hasError, true);
});

test("missing, generic or empty messages leave only the Input label", () => {
  for (const msg of [undefined, null, 4, {}, "", "\x07\t", "Waiting for your answer", " Waiting  for your answer…\r\nDetails", "\nDetails"]) {
    const facts = frame(terminal("question", msg))(pi);
    assert.equal(facts.attention, "Input");
    assert.equal(facts.promptTitle, null);
  }
});

test("use only a short plain first line, stripping terminal controls and direction overrides", () => {
  const title = msg => frame(terminal("permission", msg))(pi).promptTitle;
  assert.equal(title(" \x1b[31mAllow\x1b[0m\t<demo>\x07\u202e?\r\nDetails"), "Allow <demo>?");
  assert.equal(title("Which?\u2028Details"), "Which?");
  assert.equal(title("🌍".repeat(96)), "🌍".repeat(96));
  assert.equal(title("🌍".repeat(1000)), "🌍".repeat(95) + "…");
});
