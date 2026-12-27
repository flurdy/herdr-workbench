import assert from 'node:assert/strict';
import test from 'node:test';
import { Drafts } from '../mods/prompt-drafts/drafts.js';

function editor(text) {
  return {
    text, released: false,
    value() { assert.ok(!this.released); return this.text; },
    release() { this.released = true; },
  };
}

test('pick any draft, edit it and copy it verbatim without draining the queue', () => {
  const queue = new Drafts();
  const first = queue.add(editor('Review\n  the map'));
  const second = queue.add(editor('Index\n\tfield notes'));
  queue.select(first);
  first.input.text = '  Review\n\n\tmap colours 🗺️  \n';
  const copies = [];
  const clipboard = { write_to_clipboard: text => copies.push(text) };
  queue.copy(clipboard);
  queue.copy(clipboard);
  queue.select(second);
  queue.copy(clipboard);
  assert.deepEqual(copies, [first.input.text, first.input.text, 'Index\n\tfield notes']);
  assert.deepEqual(queue.items, [first, second]);
  assert.equal(queue.selected, second);
});

test('move the selected editor, stop at the ends and release only the removed editor', () => {
  const queue = new Drafts();
  const a = queue.add(editor('same'));
  const b = queue.add(editor('same'));
  const c = queue.add(editor('last'));
  queue.select(b);
  queue.move(-1);
  queue.move(-1);
  assert.deepEqual(queue.items, [b, a, c]);
  assert.equal(queue.selected, b);
  queue.move(1);
  queue.move(1);
  queue.move(1);
  assert.deepEqual(queue.items, [a, c, b]);
  queue.remove();
  assert.equal(queue.selected, c);
  assert.ok(b.input.released);
  assert.ok(!a.input.released && !c.input.released);
  queue.select(a);
  queue.remove();
  assert.equal(queue.selected, c);
  queue.remove();
  assert.equal(queue.selected, null);
  const fresh = queue.add(editor(''));
  assert.notEqual(fresh.id, a.id);
});

test('empty drafts leave the clipboard alone and failed copies keep the original', () => {
  const queue = new Drafts();
  const draft = queue.add(editor(''));
  const unavailable = { write_to_clipboard() { throw new Error('offline'); } };
  assert.equal(queue.copy(unavailable), false);
  draft.input.text = 'Keep this';
  assert.throws(() => queue.copy(unavailable), /offline/);
  assert.equal(queue.selected.input.value(), 'Keep this');
  assert.equal(new Drafts().items.length, 0);
});
