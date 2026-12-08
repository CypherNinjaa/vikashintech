import { person, projects } from './data.js';

/**
 * ⌘K Command Palette — keyboard-driven navigation, case study launcher,
 * copy-email, resume download, sound toggle, and manual sky time switcher.
 */
export function initPalette({ scrollTo, openCase, setSkyOverride, getSkyOverride, sound, showToast, lenis, getLenis }) {
  const resolveLenis = () => (typeof getLenis === 'function' ? getLenis() : lenis);
  const dialog = document.querySelector('.palette');
  if (!dialog) return { open: () => {} };

  const input = dialog.querySelector('.palette__input');
  const list = dialog.querySelector('.palette__list');
  let active = 0;

  const buildItems = () => {
    const mode = getSkyOverride();
    return [
      // Quick actions
      {
        group: 'Actions',
        title: `Copy email (${person.email})`,
        hint: 'Clipboard',
        keywords: 'email mail contact copy gmail',
        run: async () => {
          try {
            await navigator.clipboard.writeText(person.email);
            showToast(`Copied ${person.email}`);
          } catch {
            showToast(person.email);
          }
          sound.play('ok');
        },
      },
      {
        group: 'Actions',
        title: 'Download Resume (PDF)',
        hint: 'Bikash Kumar',
        keywords: 'cv resume pdf hire download',
        run: () => {
          const a = document.createElement('a');
          a.href = person.resume;
          a.target = '_blank';
          a.rel = 'noopener';
          a.click();
          sound.play('open');
        },
      },
      {
        group: 'Actions',
        title: sound.isOn() ? 'Mute sound & haptics' : 'Enable subtle sound & haptics',
        hint: sound.isOn() ? 'On' : 'Muted',
        keywords: 'audio sound chimes haptic mute',
        run: () => {
          const on = sound.toggle();
          document.querySelectorAll('[data-sound-toggle]').forEach((b) => {
            b.setAttribute('aria-pressed', String(on));
            b.classList.toggle('is-on', on);
          });
          showToast(on ? 'Subtle chimes & haptics enabled' : 'Sound muted');
        },
      },
      // Sky mood switcher
      ...['auto', 'dawn', 'day', 'dusk', 'night'].map((ch) => ({
        group: 'Sky & Atmosphere',
        title: ch === 'auto' ? 'Sky: Follow scroll (Auto)' : `Sky: Switch to ${ch[0].toUpperCase() + ch.slice(1)}`,
        hint: mode === ch ? 'Active' : ch === 'auto' ? 'Default' : 'Preview',
        keywords: `sky theme time ${ch} dark light`,
        run: () => {
          setSkyOverride(ch);
          sound.play(ch === 'auto' ? 'tick' : ch);
          showToast(ch === 'auto' ? 'Sky synced to scroll' : `Sky locked to ${ch}`);
        },
      })),
      // Projects (dedicated case study pages)
      ...projects.map((p) => ({
        group: 'Engineering Case Studies',
        title: p.title,
        hint: p.kind,
        keywords: `${p.title} ${p.kind} ${p.stack.join(' ')}`,
        run: () => openCase(p.id),
      })),
      // Sections
      ...[
        { id: '#work', label: 'Production Engineering', hint: 'Selected Work' },
        { id: '#process', label: 'Engineering Workflow', hint: 'How I Architect' },
        { id: '#about', label: 'About & Experience', hint: 'Timeline & Resume' },
        { id: '#builds', label: 'Additional Systems', hint: 'Open Source' },
        { id: '#contact', label: 'Hire / Contact', hint: 'Direct Email' },
      ].map((s) => ({
        group: 'Jump to Section',
        title: s.label,
        hint: s.hint,
        keywords: `goto jump section ${s.label} ${s.hint}`,
        run: () => {
          scrollTo(s.id);
          sound.play('tick');
        },
      })),
    ];
  };

  let visibleItems = [];

  const render = (q = '') => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const items = buildItems().filter((it) => {
      if (!terms.length) return true;
      const hay = `${it.group} ${it.title} ${it.hint} ${it.keywords}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    visibleItems = items;
    active = Math.min(active, Math.max(0, items.length - 1));

    if (!items.length) {
      list.innerHTML = '<li class="palette__empty">No matching command. Try “Ambry”, “Resume”, or “Night”.</li>';
      return;
    }

    let lastGroup = '';
    list.innerHTML = items
      .map((it, idx) => {
        const heading =
          it.group !== lastGroup ? `<li class="palette__group" role="presentation">${it.group}</li>` : '';
        lastGroup = it.group;
        return `${heading}<li><button type="button" class="palette__item${idx === active ? ' is-active' : ''}" data-idx="${idx}">
          <span>${it.title}</span><small>${it.hint}</small>
        </button></li>`;
      })
      .join('');
  };

  const open = () => {
    if (dialog.open) return;
    input.value = '';
    active = 0;
    render('');
    resolveLenis()?.stop();
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    list.scrollTop = 0;
    input.focus();
    sound.play('open');
  };

  const close = () => {
    if (!dialog.open) return;
    dialog.close();
  };

  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    resolveLenis()?.start();
  });

  // Prevent wheel / touch scrolling inside the dialog from leaking to Lenis or background page
  const stopLeak = (e) => e.stopPropagation();
  dialog.addEventListener('wheel', stopLeak, { passive: true });
  dialog.addEventListener('touchmove', stopLeak, { passive: true });

  const pick = (idx) => {
    const item = visibleItems[idx];
    if (!item) return;
    close();
    item.run();
  };

  input.addEventListener('input', () => {
    active = 0;
    render(input.value);
  });

  dialog.addEventListener('keydown', (e) => {
    if (!visibleItems.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      active = (active + 1) % visibleItems.length;
      render(input.value);
      list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active - 1 + visibleItems.length) % visibleItems.length;
      render(input.value);
      list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(active);
    }
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-idx]');
    if (btn) pick(Number(btn.dataset.idx));
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });

  dialog.querySelector('.palette__close')?.addEventListener('click', close);

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) close();
      else open();
    }
  });

  document.querySelectorAll('[data-open-palette]').forEach((btn) => btn.addEventListener('click', open));

  return { open, close };
}
