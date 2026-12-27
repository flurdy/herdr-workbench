import { View, div } from 'gpui-kit';
import { h_flex, v_flex, ScrollHandle, Textarea, TextareaState } from 'gpui-base';
import { theme } from 'herdr';
import { Drafts } from './drafts.js';

export default class PromptDrafts extends View {
  init() {
    this.queue = new Drafts();
    this.scroll = ScrollHandle.new();
    this.add();
  }

  add() {
    const input = TextareaState.new({ placeholder: 'Write a prompt…', rows: 6 });
    input.on('change', (_, cx) => {
      this.resetActions();
      cx.notify();
    });
    this.queue.add(input);
  }

  resetActions() {
    this.confirming = false;
    this.message = '';
  }

  reveal() {
    this.resetActions();
    if (!this.queue.selected) return;
    this.scroll.scroll_to_item(this.queue.index);
    this.queue.selected.input.focus();
  }

  copy(cx) {
    try {
      if (this.queue.copy(cx)) this.message = 'Copied · paste into a session to review';
    } catch {
      this.message = 'Copy failed · draft kept';
    }
  }

  render() {
    const t = theme();
    const { items, selected, index } = this.queue;
    const button = (id, label, action, disabled = false) => h_flex().id(id).h(26).px(8).flex_none().items_center()
      .rounded(6).role('button').accessibility_label(label).disabled(disabled).bg(t.raised)
      .text_color(disabled ? t.dim : t.foreground)
      .when(!disabled, el => el.cursor_pointer().hover(s => s.bg(t.hover))
        .on_click((_event, cx) => { action(cx); cx.notify(); }))
      .child(label);
    const page = v_flex().size_full().min_h(0).overflow_hidden().text_color(t.foreground).text_size(12).gap(8).p(10)
      .child(h_flex().w_full().items_center().flex_none().gap(8)
        .child(div().font_semibold().text_size(14).child('Prompt drafts'))
        .child(div().flex_1().text_color(t.muted).child(String(items.length)))
        .child(button('new', '+ New', () => { this.add(); this.reveal(); })))
      .child(div().flex_none().text_color(t.muted).child('All Spaces · in memory until reload or quit'));
    if (!selected) return page.child(div().text_color(t.muted).child('Choose + New to start a draft.'));

    const list = v_flex().id('drafts').w_full().h(items.length * 32).max_h('32%').min_h(32)
      .overflow_y_scrollbar().track_scroll(this.scroll);
    items.forEach((draft, i) => {
      const title = draft.input.value().trimStart().slice(0, 100).split(/[\r\n]/, 1)[0] || 'Empty draft';
      list.child(h_flex().id(`draft-${draft.id}`).h(32).w_full().px(8).items_center().flex_none().rounded(6)
        .role('button').accessibility_label(`Draft ${i + 1}: ${title}`).cursor_pointer()
        .when(draft === selected, el => el.bg(t.selected))
        .when(draft !== selected, el => el.hover(s => s.bg(t.hover)))
        .on_click((_event, cx) => { this.queue.select(draft); this.reveal(); cx.notify(); })
        .child(div().w(26).flex_none().text_color(draft === selected ? t.accent : t.muted).child(String(i + 1)))
        .child(div().flex_1().min_w(0).truncate().child(title)));
    });
    const bar = h_flex().w_full().flex_none().items_center().gap(6);
    if (this.confirming) {
      bar.child(div().flex_1().child('Remove draft?'))
        .child(button('delete', 'Delete', () => { this.queue.remove(); this.reveal(); }))
        .child(button('cancel', 'Cancel', () => this.resetActions()));
    } else {
      bar.child(button('up', 'Up', () => { this.queue.move(-1); this.reveal(); }, index === 0))
        .child(button('down', 'Down', () => { this.queue.move(1); this.reveal(); }, index === items.length - 1))
        .child(button('remove', 'Remove', () => { this.confirming = true; this.message = ''; }))
        .child(div().flex_1())
        .child(button('copy', 'Copy', cx => this.copy(cx), !selected.input.value()));
    }
    return page.child(list).child(bar)
      .child(Textarea.new(selected.input).w_full().flex_1().min_h(0).p(9).text_size(14)
        .bg(t.background).border(1).border_color(t.input).rounded(7))
      .child(div().flex_none().text_color(t.muted).child(this.message || 'Copy keeps the draft. Nothing is sent.'));
  }
}
