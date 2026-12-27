import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { panelButtons } from "../mods/workspace-tabs/panel-buttons.js";

const layout = JSON.parse(readFileSync(new URL("../layouts/workbench.json", import.meta.url)));
const ids = ["files", "changes", "prs", "beads", "servers", "drafts", "usage"];
const panels = ids.map(id => ({ id }));
const labels = 70 + 92 + 64 + 78 + 88 + 82 + 78;
const icons = 7 * 32;

test("Look offers Auto by default and Icons only", () => {
  const option = layout.options.panel_buttons;
  assert.equal(option.kind, "choice");
  assert.equal(option.default, "auto");
  assert.deepEqual(option.choices, [
    { value: "auto", label: "Auto" },
    { value: "icons", label: "Icons only" },
  ]);
});

test("wide icon mode gives the label space back to tabs without losing any tools", () => {
  const auto = panelButtons(panels, 900, "auto");
  const compact = panelButtons(panels, 900, "icons");
  assert.deepEqual(compact.tools.map(([id]) => id), ids);
  assert.deepEqual(compact.tools, auto.tools);
  assert.ok(auto.showLabels && auto.visible);
  assert.ok(!compact.showLabels && compact.visible);
  assert.equal(compact.tabWidth - auto.tabWidth, labels - icons);
  assert.deepEqual(panelButtons(panels, 900), auto);
  assert.deepEqual(panelButtons(panels, 900, "unknown"), auto);
});

test("Auto falls back to icons and both modes hide the strip before squeezing the active tab", () => {
  assert.equal(panelButtons(panels, labels + 110, "auto").showLabels, true);
  assert.equal(panelButtons(panels, labels + 109, "auto").showLabels, false);
  for (const mode of ["auto", "icons"]) {
    const fit = panelButtons(panels, icons + 110, mode);
    assert.ok(fit.visible && !fit.showLabels);
    assert.equal(fit.tabWidth, 110);
    const narrow = panelButtons(panels, icons + 109, mode);
    assert.equal(narrow.visible, false);
    assert.equal(narrow.tabWidth, icons + 109);
    assert.deepEqual(narrow.tools, fit.tools);
  }
});

test("only available buttons cost width, regardless of stack order", () => {
  const subset = [{ id: "beads" }, { id: "files" }, { id: "changes" }];
  const auto = panelButtons(subset, 350, "auto");
  assert.deepEqual(auto.tools.map(([id]) => id), ["files", "changes", "beads"]);
  assert.equal(auto.tabWidth, 110);
  assert.equal(panelButtons(subset, 350, "icons").tabWidth, 350 - 3 * 32);
  assert.equal(panelButtons([], 350, "icons").tabWidth, 350);
});
