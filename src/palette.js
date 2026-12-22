import { person, projects } from './data.js';
import { blogPosts } from './blog-data.js';

/**
 * ⌘K Command Palette — keyboard-driven navigation across case studies,
 * standalone pages (/about/, /contact/, legal pages), homepage sections,
 * clipboard email copy, resume download, and subtle sound toggle.
 */
export function initPalette({ scrollTo, openCase, sound, showToast, lenis, getLenis } = {}) {
  const resolveLenis = () => (typeof getLenis === 'function' ? getLenis() : lenis);
  const dialog = document.querySelector('.palette');
  if (!dialog) return { open: () => {}, close: () => {} };

  const input = dialog.querySelector('.palette__input');
  const list = dialog.querySelector('.palette__list');
  let active = 0;

  const isHome = () => {
    const p = window.location.pathname;
    return p === '/' || p === '/index.html';
  };

  const navigate = (href) => {
    if (href.startsWith('#')) {
      if (isHome() && typeof scrollTo === 'function') {
        scrollTo(href);
      } else {
        window.location.href = `/${href}`;
      }
      return;
    }
    window.location.href = href;
  };

  const buildItems = () => [
    // Quick actions
    {
      group: 'Quick Actions',
      title: `Copy email (${person.email})`,
      hint: 'Clipboard',
      keywords: 'email mail contact copy gmail hire',
      run: async () => {
        try {
          await navigator.clipboard.writeText(person.email);
          showToast?.(`Copied ${person.email}`);
        } catch {
          showToast?.(person.email);
        }
        sound?.play('ok');
      },
    },
    {
      group: 'Quick Actions',
      title: 'Download Resume (PDF)',
      hint: person.fullName,
      keywords: 'cv resume pdf hire download recruiter',
      run: () => {
        const a = document.createElement('a');
        a.href = person.resume;
        a.target = '_blank';
        a.rel = 'noopener';
        a.click();
        sound?.play('open');
      },
    },
    {
      group: 'Quick Actions',
      title: sound?.isOn() ? 'Mute sound & haptics' : 'Enable subtle sound & haptics',
      hint: sound?.isOn() ? 'On' : 'Muted',
      keywords: 'audio sound chimes haptic mute',
      run: () => {
        if (!sound) return;
        const on = sound.toggle();
        document.querySelectorAll('[data-sound-toggle]').forEach((b) => {
          b.setAttribute('aria-pressed', String(on));
          b.classList.toggle('is-on', on);
          const lbl = b.querySelector('[data-sound-label]');
          if (lbl) lbl.textContent = on ? 'Sound on' : 'Sound off';
        });
        showToast?.(on ? 'Subtle studio chimes on' : 'Sound muted');
      },
    },

    // Engineering Case Studies
    ...projects.map((p, i) => ({
      group: 'Engineering Case Studies',
      title: `${String(i + 1).padStart(2, '0')} · ${p.title}`,
      hint: p.kind,
      keywords: `${p.title} ${p.kind} ${p.stack.join(' ')} ${p.platform} case study`,
      run: () => {
        if (typeof openCase === 'function') openCase(p.id);
        else window.location.href = `/case/${encodeURIComponent(p.id)}/`;
      },
    })),

    // Jump to Homepage Sections
    ...[
      { id: '#about', label: "About — What's Up", hint: 'Story & Skills' },
      { id: '#dossier', label: 'Recruiter & Client Dossier', hint: 'Experience & Stack' },
      { id: '#work', label: 'Featured Works', hint: '01–08 Folder Stack' },
      { id: '#lab', label: 'Just For Fun — Interactive Lab', hint: 'BatteryPulse & Cipher' },
      { id: '#contact', label: "Let's Talk — Contact", hint: 'Direct Form & Email' },
    ].map((s) => ({
      group: 'Jump to Section',
      title: s.label,
      hint: s.hint,
      keywords: `section jump goto ${s.label} ${s.hint}`,
      run: () => {
        navigate(s.id);
        sound?.play('tick');
      },
    })),

    // Engineering Articles (Blog)
    ...blogPosts.map((post) => ({
      group: 'Engineering Blog',
      title: post.title,
      hint: `${post.category} · ${post.readMinutes} min`,
      keywords: `${post.title} ${post.category} ${post.tags.join(' ')} blog article tutorial`,
      run: () => {
        sound?.play('tick');
        navigate(`/blog/${post.slug}/`);
      },
    })),

    // Dedicated Site Pages
    ...[
      { href: '/', label: 'Home', hint: 'vikashin.tech' },
      { href: '/about/', label: 'About Bikash Kumar', hint: '/about/' },
      { href: '/blog/', label: 'Engineering Blog', hint: '/blog/' },
      { href: '/contact/', label: 'Contact & Hire', hint: '/contact/' },
      { href: '/privacy-policy/', label: 'Privacy Policy', hint: '/privacy-policy/' },
      { href: '/terms/', label: 'Terms of Service', hint: '/terms/' },
      { href: '/disclaimer/', label: 'Disclaimer', hint: '/disclaimer/' },
    ].map((pg) => ({
      group: 'Pages & Legal',
      title: pg.label,
      hint: pg.hint,
      keywords: `page route ${pg.label} ${pg.hint} legal adsense`,
      run: () => {
        sound?.play('tick');
        navigate(pg.href);
      },
    })),
  ];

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
      list.innerHTML =
        '<li class="palette__empty">No matching command. Try “Ambry”, “BCA Dojo”, “Resume”, or “Privacy”.</li>';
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
    sound?.play('open');
  };

  const close = (silent = false) => {
    if (!dialog.open) return;
    if (!silent) sound?.play('close');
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
    close(true);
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
      sound?.play('tick');
      render(input.value);
      list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active - 1 + visibleItems.length) % visibleItems.length;
      sound?.play('tick');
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

  dialog.querySelector('.palette__close')?.addEventListener('click', () => close());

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
