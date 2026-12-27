// Display order is independent of the order tools were added to the panel stack.
const TOOLS = [
  ["files", "Files", "mods/files/file.svg", 70],
  ["changes", "Changes", "mods/changes/changes.svg", 92],
  ["prs", "PRs", "mods/pull-requests/pull-requests.svg", 64],
  ["beads", "Beads", "mods/workspace-tabs/beads.svg", 78],
  ["servers", "Servers", "mods/workspace-tabs/servers.svg", 88],
  ["drafts", "Drafts", "mods/prompt-drafts/drafts.svg", 82],
  ["usage", "Usage", "mods/account-usage/usage.svg", 78],
];

export function panelButtons(children, room, mode) {
  const tools = TOOLS.filter(([id]) => children.some(child => child.id === id));
  const labelWidth = tools.reduce((sum, tool) => sum + tool[3], 0);
  const iconWidth = tools.length * 32;
  const budget = room - 110; // Reserve the active terminal tab first.
  const showLabels = mode !== "icons" && budget >= labelWidth;
  const visible = budget >= iconWidth;
  const tabWidth = room - (showLabels ? labelWidth : visible ? iconWidth : 0);
  return { tools, showLabels, visible, tabWidth };
}
