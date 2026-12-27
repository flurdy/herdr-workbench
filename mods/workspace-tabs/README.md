# Workspace Tabs

Terminal tabs sit in a rounded tray. The active tab has an outline.
Click a numbered arrow to pick a tab that’s scrolled out of view.

**Files**, [Changes](../workspace-changes/README.md), [PRs](../pull-requests/README.md),
[Beads](../workspace-changes/README.md#beads), [Servers](../project-spaces/README.md#servers),
[Drafts](../prompt-drafts/README.md) and [Usage](../account-usage/README.md)
share the right panel. Click the active button to close it. Each Space remembers
its selection without changing other layouts or the welcome screen.

![Workbench tab bar with Preview active beside Map colours and Map labels, and Drafts selected among seven panel tools](../../gallery/workspace-tabs/preview.png)

In **Settings → Look → Panel buttons**, choose **Icons only** to leave more
room for terminal tabs even on a wide window. Hover over an icon for its name.
**Auto** (default) shows labels when they fit, then switches to icons.
Both modes hide the buttons if even the icons would crowd the active tab.
Herdr remembers this choice for the Workbench layout, across Spaces.

For an existing standalone layout with Workspace Tabs, [refresh the mod](../../docs/guide.md#upgrading)
first. Preview with `make panel-buttons-plan`, then use `make enable-panel-buttons`
to back up the layout and add the choice without changing saved preferences.
Linked layouts already include the choice.

The **Minimise**, **Maximise** and **Close** switches are separate.
All three window controls show by default.

## Wallpaper

To show blurred desktop wallpaper behind terminals, preview `make wallpaper-plan`
in the Workbench checkout. `make enable-wallpaper` backs up a **standalone** layout
copy and adds or refreshes the setting. It doesn’t support linked layouts.

In **Settings → Look**, set **Wallpaper** to **Low** (3%), **Medium** (6%), **High** (10%)
or **Off** (default). The installer leaves saved preferences alone: 6% becomes Medium
and 10% becomes High. If you used 15%, pick a new level.
Blur needs compositor support. The sidebar, bars, right panel and programs that
paint their own backgrounds stay solid. Pane headers and tabs stop taking the
program’s colour while Wallpaper is on. With the setting installed and pane gaps
off, corners stay square even when Wallpaper is off.

While enabled, the tab bar updates `colors.background` in `layouts/workbench.json`
to match the theme. **Turn Wallpaper off before replacing or removing the tab bar.**

Adapted from [Herdr App](https://github.com/herdrdev/herdr-app)’s `sheet-tabs`.
