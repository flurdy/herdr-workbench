// Keep the editor (including selection and undo history) with the draft, not its position.
export class Drafts {
  items = [];
  selected = null;
  nextId = 1;

  get index() { return this.items.indexOf(this.selected); }

  add(input) {
    const draft = { id: this.nextId++, input };
    this.items.push(draft);
    this.select(draft);
    return draft;
  }

  select(draft) {
    if (this.items.includes(draft)) this.selected = draft;
  }

  move(step) {
    const from = this.index, to = from + step;
    if (from < 0 || to < 0 || to >= this.items.length) return;
    this.items.splice(from, 1);
    this.items.splice(to, 0, this.selected);
  }

  remove() {
    const index = this.index;
    if (index < 0) return;
    const [removed] = this.items.splice(index, 1);
    this.selected = this.items[index] ?? this.items.at(-1) ?? null;
    removed.input.release();
  }

  copy(cx) {
    const text = this.selected?.input.value();
    if (!text) return false;
    cx.write_to_clipboard(text);
    return true;
  }
}
