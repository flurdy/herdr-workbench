# Link Hints

Enable the [Ctrl+Shift+H shortcut](../../docs/guide.md#keyboard-shortcuts) to list
web addresses on the focused terminal’s screen.

![Link picker showing four example destinations with letter hints and the first URL selected](../../gallery/link-hints/preview.png)

- Check the destination in the list. Hover over a long URL to see it in full.
- Type a hint to open the link, or hold **Shift** to copy it. Arrows and **Enter** work too.
  A hint outside the current page selects the row first. Press **Enter** to open or **Shift+Enter** to copy.
- **Esc**, the shortcut again or a click outside closes the list. Keystrokes stay in the overlay.

The picker lists named web links first, then visible `http://`, `https://` and
`www.` addresses. Duplicate destinations appear once. A program that splits a
visible address across lines can leave it incomplete.

**Missing a named link?** Try **Ctrl+click** on the label in the terminal.
Herdr Core 0.1.23 omits completed OSC 8 destinations when it redraws a screen.
The picker can catch links the program prints again while the picker opens,
but it can’t recover a destination from a label alone.

With Python 3 on POSIX, Link Hints briefly observes the focused terminal using
`hc attach --observe --history 0` (up to two seconds or 1 MiB). It sends no
input, never resizes the terminal and saves no snapshot. If observation is
unavailable or times out, visible links still work via `hc read --lines 0`.

Simplified from [Herdr Inline Selectors](https://github.com/diegoeche/herdr-link-hints). See [LICENSE](LICENSE).
