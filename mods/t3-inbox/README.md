# T3 Inbox

Agents appear in this order: **Pinned → Needs input → Working → Recent → Snoozed → Settled**.
Recent includes finished and idle agents. Working starts expanded and remembers your choice.
Each agent has its own logo colour to help distinguish sessions of the same program.

![T3 Inbox grouping two agents that need input, two working agents and one recently completed task](../../gallery/t3-inbox/preview.png)

Hover over a Pi agent marked **Approval** or **Input** to preview its current dialog title.
Click the row to answer in the terminal. The card shows only a short first line from
Pi’s status report. It skips generic titles such as “Waiting for your answer” and
can’t show questions asked in ordinary replies. It never reads the screen or saves titles.

Use **Alt+↑** and **Alt+↓** to follow inbox order, including folded agents.
The optional [Ctrl+Shift+S shortcut](../../docs/guide.md#keyboard-shortcuts) settles
or restores an agent.

Workbench controls placement. The inbox reads project metadata and local icons and
sets terminal labels.

Adapted from [Herdr T3 Inbox](https://github.com/JinJieBeWater/herdr-t3-inbox). See [LICENSE](LICENSE).
