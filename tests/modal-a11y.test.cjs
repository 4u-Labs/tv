const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..');

async function loadModalA11y() {
  const src = fs.readFileSync(path.join(APP_DIR, 'js/modal-a11y.js'), 'utf8');
  return import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
}

function makeFakeElement({ tagName = 'BUTTON', id = '', disabled = false, hidden = false, inert = false } = {}, doc) {
  const classes = new Set(hidden ? ['hidden'] : []);
  const attrs = new Map();
  const children = [];
  const el = {
    tagName,
    id,
    disabled,
    hidden: false,
    inert,
    isConnected: true,
    children,
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c)
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k) ?? null,
    hasAttribute: (k) => attrs.has(k),
    closest: (sel) => (sel === '.hidden' && classes.has('hidden') ? el : null),
    contains: (node) => node === el || children.some((c) => c === node || c.contains(node)),
    querySelector: () => el,
    querySelectorAll: () => children.filter((c) => !c.disabled && !classes.has('hidden')),
    focus: () => { doc.activeElement = el; },
    append: (...nodes) => { children.push(...nodes); }
  };
  return el;
}

test('modalManager sets initial focus, traps Tab/Shift+Tab, handles Escape inside input, and restores inert & focus', async () => {
  const { createModalManager } = await loadModalA11y();
  const doc = { activeElement: null, body: {}, defaultView: null };

  const openerBtn = makeFakeElement({ tagName: 'BUTTON', id: 'opener' }, doc);
  const bgStage = makeFakeElement({ tagName: 'MAIN', id: 'stage', inert: false }, doc);
  const bgAlreadyInert = makeFakeElement({ tagName: 'ASIDE', id: 'already', inert: true }, doc);

  const modal = makeFakeElement({ tagName: 'DIV', id: 'modal', hidden: true }, doc);
  const closeBtn = makeFakeElement({ tagName: 'BUTTON', id: 'close' }, doc);
  const textInput = makeFakeElement({ tagName: 'INPUT', id: 'name' }, doc);
  const submitBtn = makeFakeElement({ tagName: 'BUTTON', id: 'submit' }, doc);
  modal.append(closeBtn, textInput, submitBtn);

  const mgr = createModalManager({
    modals: [modal],
    getBackgroundElements: () => [bgStage, bgAlreadyInert],
    doc
  });

  doc.activeElement = openerBtn;
  mgr.open(modal, { initialFocus: textInput });

  assert.equal(mgr.isOpen(), true);
  assert.equal(doc.activeElement, textInput);
  assert.equal(bgStage.inert, true);
  assert.equal(bgAlreadyInert.inert, true);

  // Tab from last element wraps to first
  doc.activeElement = submitBtn;
  let prevented = false;
  mgr.handleKeydown({ key: 'Tab', shiftKey: false, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(doc.activeElement, closeBtn);

  // Shift+Tab from first element wraps to last
  prevented = false;
  mgr.handleKeydown({ key: 'Tab', shiftKey: true, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(doc.activeElement, submitBtn);

  // Escape works even while focus is inside textInput
  doc.activeElement = textInput;
  let stopped = false;
  const handled = mgr.handleKeydown({
    key: 'Escape',
    preventDefault: () => {},
    stopPropagation: () => { stopped = true; }
  });
  assert.equal(handled, true);
  assert.equal(stopped, true);
  assert.equal(mgr.isOpen(), false);

  // Background inert states are restored exactly (false stays false, true stays true)
  assert.equal(bgStage.inert, false);
  assert.equal(bgAlreadyInert.inert, true);
  // Opener focus is restored
  assert.equal(doc.activeElement, openerBtn);
});
