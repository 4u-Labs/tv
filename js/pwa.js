/**
 * PWA installation controller for TV Retrô.
 * Captures beforeinstallprompt, detects standalone execution, and provides
 * honest platform-specific instructions when native prompt is unavailable.
 */

export function detectPlatform(userAgent = '', maxTouchPoints = 0) {
  const ua = String(userAgent);
  const isIos = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && Number(maxTouchPoints) > 1);
  if (isIos) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

export function checkStandalone(win, nav) {
  const byDisplayMode = Boolean(win?.matchMedia?.('(display-mode: standalone)')?.matches);
  const byNavigator = Boolean(nav?.standalone === true);
  return byDisplayMode || byNavigator;
}

export function createPwaInstallController({ win = window, nav = navigator, onStateChange } = {}) {
  let deferredPrompt = null;
  let installed = checkStandalone(win, nav);
  const platform = detectPlatform(nav?.userAgent, nav?.maxTouchPoints);

  function notify() {
    if (typeof onStateChange === 'function') {
      onStateChange({
        installed,
        canPrompt: Boolean(deferredPrompt),
        platform
      });
    }
  }

  function onBeforeInstallPrompt(e) {
    e.preventDefault();
    deferredPrompt = e;
    notify();
  }

  function onAppInstalled() {
    deferredPrompt = null;
    installed = true;
    notify();
  }

  if (win && typeof win.addEventListener === 'function') {
    win.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    win.addEventListener('appinstalled', onAppInstalled);
  }

  async function triggerInstall() {
    if (installed) {
      return { mode: 'installed', platform };
    }
    if (deferredPrompt) {
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      const outcome = choice?.outcome || 'dismissed';
      if (outcome === 'accepted') {
        installed = true;
      }
      notify();
      return { mode: 'native', outcome, platform };
    }
    return { mode: 'instructions', platform };
  }

  return {
    triggerInstall,
    getState: () => ({
      installed,
      canPrompt: Boolean(deferredPrompt),
      platform
    }),
    destroy: () => {
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
        win.removeEventListener('appinstalled', onAppInstalled);
      }
    }
  };
}
