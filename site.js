/* getrostrum.dev: small page enhancements. The page works without this file. */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('has-js');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fade sections in as they scroll into view.
  const reveal = document.querySelectorAll('[data-reveal]');
  if (still || !('IntersectionObserver' in window)) {
    reveal.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
    );
    reveal.forEach(el => io.observe(el));
  }

  // Pause buttons for looping animations. With reduced motion they do not loop.
  if (!still && 'getAnimations' in Element.prototype) {
    for (const el of document.querySelectorAll('[data-pausable][id]')) {
      const slot = document.querySelector(`[data-pause-slot="${el.id}"]`);
      if (!slot) continue;
      const what = el.dataset.pausable || 'the animation';
      let paused = false;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'anim-toggle';
      const apply = () => {
        for (const a of el.getAnimations({ subtree: true })) {
          if (paused && a.playState === 'running') a.pause();
          else if (!paused && a.playState === 'paused') a.play();
        }
        const verb = paused ? 'Play' : 'Pause';
        btn.textContent = verb;
        btn.setAttribute('aria-label', `${verb} ${what}`);
      };
      btn.addEventListener('click', () => {
        paused = !paused;
        apply();
      });
      // Animations that start later (the diagram restarts when the demo is reset) stay paused.
      el.addEventListener('animationstart', () => paused && apply());
      apply();
      slot.appendChild(btn);
    }
  }

  // Copy buttons on install commands.
  for (const pre of document.querySelectorAll('pre[data-copy]')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText.trim());
        btn.textContent = 'Copied';
      } catch {
        btn.textContent = 'Select the text to copy';
      }
      setTimeout(() => (btn.textContent = 'Copy'), 2000);
    });
    pre.parentElement.appendChild(btn);
  }

  // A link to a folded guide (for example #vod) opens it.
  const openTarget = () => {
    let id = '';
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const el = id && document.getElementById(id);
    const details = el && el.closest('details');
    if (details && !details.classList.contains('nav-menu')) details.open = true;
  };
  openTarget();
  window.addEventListener('hashchange', openTarget);

  // Small-screen menu: close after choosing a link, on an outside click, or with Escape.
  const menu = document.querySelector('.nav-menu');
  if (menu) {
    menu.addEventListener('click', e => {
      if (e.target.closest('a')) menu.open = false;
    });
    document.addEventListener('click', e => {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !menu.open) return;
      menu.open = false;
      menu.querySelector('summary').focus();
    });
  }
})();
