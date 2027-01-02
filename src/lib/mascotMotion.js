const launcherSelector = '.teviq-chat-window + .teviq-chat-button';

export function mountMascotLauncher() {
  function enhance() {
    const launcher = document.querySelector(launcherSelector);
    if (!launcher) return false;

    const avatar = launcher.previousElementSibling.querySelector('.teviq-chat-avatar');
    avatar?.setAttribute('role', 'img');
    const float = document.createElement('span');
    float.className = 'teviq-mascot-float';
    float.setAttribute('aria-hidden', 'true');
    const face = document.createElement('span');
    face.className = 'teviq-mascot-face';
    const eyes = document.createElement('span');
    eyes.className = 'teviq-mascot-eyes';
    face.append(eyes);
    float.append(face);
    launcher.append(float);
    document.body.setAttribute('data-teviq-site-mascot', '');
    syncChatFocus(launcher, launcher.previousElementSibling);
    attachMotion(launcher, eyes);
    return true;
  }

  if (enhance()) return;
  const observer = new MutationObserver(() => {
    if (enhance()) observer.disconnect();
  });
  observer.observe(document.body, { childList: true });
}

// The full-screen chat covers the site on small devices. Keep keyboard
// navigation in the visible controls and restore focus when it closes.
function syncChatFocus(launcher, panel) {
  const site = document.getElementById('root');
  let wasOpen = false;
  function update() {
    const open = panel.classList.contains('is-open');
    const fullScreen = open && panel.classList.contains('teviq-mobile-open');
    panel.inert = !open;
    launcher.inert = open;
    launcher.setAttribute('aria-expanded', String(open));
    site.inert = fullScreen;
    if (fullScreen && !panel.contains(document.activeElement)) {
      panel.querySelector('.teviq-chat-close')?.focus({ preventScroll: true });
    }
    if (wasOpen && !open) launcher.focus({ preventScroll: true });
    wasOpen = open;
  }
  new MutationObserver(update).observe(panel, { attributes: true, attributeFilter: ['class'] });
  update();
}

function attachMotion(launcher, eyes) {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const mouse = matchMedia('(min-width: 641px) and (hover: hover) and (pointer: fine)');
  const panel = launcher.previousElementSibling;
  let blinkTimer;
  let blink;
  let frame;
  let resetTimer;
  let center;
  let pointer;

  function scheduleBlink() {
    blinkTimer = window.setTimeout(() => {
      launcher.setAttribute('data-teviq-blinking', '');
      blink = eyes.animate([
        { scale: '1 1' }, { scale: '1 0.12', offset: 0.42 }, { scale: '1 1' },
      ], { duration: 150, easing: 'ease-in-out' });
      blink.onfinish = () => launcher.removeAttribute('data-teviq-blinking');
      scheduleBlink();
    }, 2000 + Math.random() * 2000);
  }

  function track(event) {
    if (event.pointerType !== 'mouse') return;
    pointer = event;
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      if (!center) {
        const rect = launcher.getBoundingClientRect();
        center = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      }
      const dx = pointer.clientX - center.x;
      const dy = pointer.clientY - center.y;
      // Normalize both axes together to cap the total tilt and eye travel.
      const reach = Math.max(240, Math.hypot(dx, dy));
      const x = dx / reach;
      const y = dy / reach;
      clearTimeout(resetTimer);
      launcher.style.setProperty('--mascot-tilt-x', `${(-6 * y).toFixed(2)}deg`);
      launcher.style.setProperty('--mascot-tilt-y', `${(6 * x).toFixed(2)}deg`);
      launcher.style.setProperty('--mascot-eye-x', `${(2.5 * x).toFixed(2)}px`);
      launcher.style.setProperty('--mascot-eye-y', `${(2.5 * y).toFixed(2)}px`);
      launcher.setAttribute('data-teviq-tracking', '');
    });
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = undefined;
    center = undefined;
    clearTimeout(resetTimer);
    for (const property of ['--mascot-tilt-x', '--mascot-tilt-y', '--mascot-eye-x', '--mascot-eye-y']) {
      launcher.style.removeProperty(property);
    }
    // Let the translated eyes settle before revealing the original artwork.
    if (launcher.hasAttribute('data-teviq-tracking')) {
      resetTimer = window.setTimeout(() => launcher.removeAttribute('data-teviq-tracking'), 240);
    }
  }

  function pointerOut(event) {
    if (!event.relatedTarget) reset();
  }

  function syncMotion() {
    clearTimeout(blinkTimer);
    blink?.cancel();
    launcher.removeAttribute('data-teviq-blinking');
    document.removeEventListener('pointermove', track);
    document.removeEventListener('pointerout', pointerOut);
    window.removeEventListener('blur', reset);
    reset();
    if (!motion.matches || document.hidden || panel.classList.contains('is-open')) return;

    scheduleBlink();
    if (mouse.matches) {
      document.addEventListener('pointermove', track, { passive: true });
      document.addEventListener('pointerout', pointerOut, { passive: true });
      window.addEventListener('blur', reset);
    }
  }

  motion.addEventListener('change', syncMotion);
  mouse.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  window.addEventListener('resize', () => { center = undefined; });
  new MutationObserver(syncMotion).observe(panel, { attributes: true, attributeFilter: ['class'] });
  syncMotion();
}
