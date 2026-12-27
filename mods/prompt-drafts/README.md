# Prompt Drafts

Write the next few prompts while an agent is busy. Open **Drafts** on the right,
click the editor and type. Enter adds a line; it never sends the prompt.

![Three prompt drafts with Index field notes selected, its multiline text and controls to reorder, remove or copy it](../../gallery/prompt-drafts/preview.png)

[Illustrated example with the first draft selected](../../docs/drafts.svg)

- **+ New** adds a draft. Select any row to edit it. **Up** and **Down** move it in the list.
- **Copy** puts the entire selected draft on the system clipboard, including indentation
  and line breaks. Choose the intended session yourself, paste into its prompt editor
  and review before submitting. Avoid pasting multiline text into a shell that runs it immediately.
- Copying keeps the original. **Remove → Delete** discards just the selected draft.

One queue stays in memory across tools, tabs and Spaces in this Workbench panel.
It isn’t saved to disk or synced. **Copy anything you need to keep before changing layouts,
reloading the mod or quitting Herdr.** Your clipboard manager may retain copied text.

The mod only needs Herdr App. In a custom layout, use a block with
`"content": { "mod": "prompt-drafts" }`. Each block has its own queue.
For an existing standalone Workbench layout, see [Upgrading](../../docs/guide.md#upgrading).
