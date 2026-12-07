/**
 * Modal accessibility & focus trap manager.
 * Handles initial focus, Tab/Shift+Tab containment, Escape anywhere (including inputs),
 * inert background restoration, and focus restoration to the opener element.
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ');

function isElementVisible(node, doc) {
  if (!node) return false;
  if (node.hidden) return false;
  if (typeof node.closest === 'function' && node.closest('.hidden')) return false;
  const view = doc?.defaultView;
  if (view && typeof view.getComputedStyle === 'function') {
    const style = view.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
  }
  return true;
}

export function getFocusableElements(container, doc = container?.ownerDocument || document) {
  if (!container || typeof container.querySelectorAll !== 'function') return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((node) => {
    if (node.disabled || node.getAttribute?.('aria-disabled') === 'true') return false;
    return isElementVisible(node, doc);
  });
}

export function createModalManager({ modals, getBackgroundElements, doc = document, onClose }) {
  let activeModal = null;
  let openerEl = null;
  let savedInert = new Map();

  function setBackgroundInert(makeInert) {
    const bgEls = typeof getBackgroundElements === 'function' ? getBackgroundElements() : [];
    if (makeInert) {
      savedInert = new Map();
      for (const el of bgEls) {
        if (!el) continue;
        savedInert.set(el, Boolean(el.inert));
        el.inert = true;
      }
    } else {
      for (const [el, prevInert] of savedInert.entries()) {
        if (el) el.inert = prevInert;
      }
      savedInert.clear();
    }
  }

  function focusInitial(modal, preferredTarget) {
    if (preferredTarget && isElementVisible(preferredTarget, doc) && typeof preferredTarget.focus === 'function') {
      preferredTarget.focus();
      return;
    }
    const focusables = getFocusableElements(modal, doc);
    if (focusables.length > 0 && typeof focusables[0].focus === 'function') {
      focusables[0].focus();
      return;
    }
    const dialog = modal.querySelector('[role="dialog"], .retro-modal') || modal;
    if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
    dialog.focus?.();
  }

  function open(modal, { initialFocus = null } = {}) {
    if (!modal) return;
    if (!activeModal) {
      openerEl = doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : null;
      setBackgroundInert(true);
    }
    for (const m of modals) {
      if (!m) continue;
      if (m === modal) {
        m.classList.remove('hidden');
        m.setAttribute('aria-hidden', 'false');
      } else {
        m.classList.add('hidden');
        m.setAttribute('aria-hidden', 'true');
      }
    }
    activeModal = modal;
    focusInitial(modal, initialFocus);
  }

  function close({ restoreFocus = true } = {}) {
    if (!activeModal) {
      for (const m of modals) {
        if (m) {
          m.classList.add('hidden');
          m.setAttribute('aria-hidden', 'true');
        }
      }
      return;
    }
    for (const m of modals) {
      if (m) {
        m.classList.add('hidden');
        m.setAttribute('aria-hidden', 'true');
      }
    }
    setBackgroundInert(false);
    const targetToRestore = openerEl;
    activeModal = null;
    openerEl = null;

    if (typeof onClose === 'function') onClose();

    if (restoreFocus && targetToRestore && typeof targetToRestore.focus === 'function') {
      if (targetToRestore.isConnected !== false) {
        targetToRestore.focus();
      }
    }
  }

  function handleKeydown(e) {
    if (!activeModal) return false;

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close({ restoreFocus: true });
      return true;
    }

    if (e.key === 'Tab') {
      const focusables = getFocusableElements(activeModal, doc);
      if (focusables.length === 0) {
        e.preventDefault();
        return true;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = doc.activeElement;
      const inside = active && activeModal.contains(active);

      if (e.shiftKey) {
        if (!inside || active === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        e.preventDefault();
        first.focus();
      }
      return true;
    }

    return false;
  }

  return {
    open,
    close,
    handleKeydown,
    isOpen: () => Boolean(activeModal),
    getActiveModal: () => activeModal
  };
}
