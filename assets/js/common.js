// Shared helpers for UNECHT MEDIA pages.
window.Unecht = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- language ----------
  // German is the default; English can be chosen with the DE/EN switch (remembered in localStorage).
  const param = new URLSearchParams(location.search).get('lang');
  if (param === 'de' || param === 'en') localStorage.setItem('lang', param);
  const lang = localStorage.getItem('lang') === 'en' ? 'en' : 'de';
  document.documentElement.lang = lang;

  const STR = {
    de: {
      'nav.work': 'XR-Projekte', 'nav.services': 'Leistungen', 'nav.archive': 'Archiv', 'nav.contact': 'Kontakt',
      'hero.subtitle': 'virtuelle Welten <span class="accent">verwirren.</span><br>Und verstehen.<span class="caret" aria-hidden="true">_</span>',
      'hero.cta': 'Projekte ansehen ↓', 'hero.contact': 'Kontakt aufnehmen', 'hero.open': 'Zum Projekt →',
      'work.label': '01 — Ausgewählte Arbeiten', 'work.title': 'XR-Portfolio',
      'filter.all': 'Alle', 'filter.vr': 'VR', 'filter.ar': 'AR', 'filter.multiplayer': 'Multiplayer', 'filter.game': 'Spiele',
      'services.label': '02 — Was ich anbiete', 'services.title': 'Leistungen',
      'archive.label': '03 — Ältere Nebenprojekte', 'archive.title': 'Archiv',
      'contact.label': '04 — Kontakt', 'contact.title': 'Lass uns etwas<br><span class="accent">Unechtes</span> bauen.', 'contact.mail': 'E-Mail schreiben',
      'footer.top': 'Nach oben ↑', 'footer.all': 'Alle Projekte',
      'p.back.xr': '← XR-Portfolio', 'p.back.archive': '← Archiv', 'p.prev': '← Vorheriges', 'p.next': 'Nächstes →',
      'p.notfound': 'Nicht gefunden', 'p.notfound.desc': 'Dieses Projekt gibt es nicht (mehr).',
      'load.error': 'Die Projekte konnten nicht geladen werden.',
      'meta.title': 'UNECHT MEDIA — virtuelle Welten verwirren. Und verstehen.',
      'meta.desc': 'UNECHT MEDIA: Virtual Reality, Augmented Reality und Game Development – Projekte, Prototypen und Game-Design-Leistungen.',
    },
    en: {
      'nav.work': 'XR Work', 'nav.services': 'Services', 'nav.archive': 'Archive', 'nav.contact': 'Contact',
      'hero.subtitle': 'remixing <span class="accent">realities</span><span class="caret" aria-hidden="true">_</span>',
      'hero.cta': 'View projects ↓', 'hero.contact': 'Get in touch', 'hero.open': 'Click to open →',
      'work.label': '01 — Selected work', 'work.title': 'XR Portfolio',
      'filter.all': 'All', 'filter.vr': 'VR', 'filter.ar': 'AR', 'filter.multiplayer': 'Multiplayer', 'filter.game': 'Games',
      'services.label': '02 — What I offer', 'services.title': 'Services',
      'archive.label': '03 — Older side projects', 'archive.title': 'Archive',
      'contact.label': '04 — Contact', 'contact.title': 'Let\'s build<br>something <span class="accent">unecht</span>.', 'contact.mail': 'Send an e-mail',
      'footer.top': 'Back to top ↑', 'footer.all': 'All projects',
      'p.back.xr': '← XR Portfolio', 'p.back.archive': '← Archive', 'p.prev': '← Previous', 'p.next': 'Next →',
      'p.notfound': 'Not found', 'p.notfound.desc': 'This project does not exist (anymore).',
      'load.error': 'Projects could not be loaded.',
      'meta.title': 'UNECHT MEDIA — remixing realities',
      'meta.desc': 'UNECHT MEDIA: virtual reality, augmented reality and game development projects, prototypes and game design services.',
    },
  };
  const t = key => STR[lang][key] ?? STR.en[key] ?? key;

  // Fills [data-i18n] (text) and [data-i18n-html] (markup from our own dictionary) and wires the DE/EN switch.
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = t('meta.desc');
    const sw = document.getElementById('lang-switch');
    if (sw) {
      sw.innerHTML = ['de', 'en'].map(l =>
        `<button type="button" data-lang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join('<span aria-hidden="true">/</span>');
      sw.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.lang === lang) return;
        localStorage.setItem('lang', b.dataset.lang);
        const u = new URL(location.href); u.searchParams.delete('lang');
        location.replace(u.href);
      }));
    }
  }

  // Loads the projects (English base) and, for German, merges content/projects.de.json on top.
  async function load() {
    const r = await fetch('content/projects.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('Could not load content/projects.json');
    const data = await r.json();
    if (lang === 'de') {
      try {
        const de = await (await fetch('content/projects.de.json', { cache: 'no-cache' })).json();
        if (de.site) Object.assign(data.site, de.site);
        for (const p of data.projects) {
          const o = de.projects?.[p.slug];
          if (!o) continue;
          const { blocks, ...fields } = o;
          Object.assign(p, fields);
          for (const [i, b] of Object.entries(blocks || {})) if (p.content[i]) Object.assign(p.content[i], b);
        }
      } catch (e) { /* fall back to English */ }
    }
    return data;
  }

  const year = p => (p.date || '').slice(0, 4);
  const firstVideo = p => p.content.find(m => m.type === 'video' && m.file);

  // Keyword categories used by the filter chips.
  function categories(p) {
    const t = `${p.tags} ${p.description} ${p.title}`.toLowerCase();
    const c = [];
    if (/\bvr\b|pcvr|quest|steamvr|virtual reality/.test(t)) c.push('vr');
    if (/\bar\b|augmented|sparkar|instagram/.test(t)) c.push('ar');
    if (/multiplayer|photon|twitch/.test(t)) c.push('multiplayer');
    if (/game|adventure|platformer|speedrun|challenge|puzzle|spiel|abenteuer|rätsel/.test(t)) c.push('game');
    return c;
  }

  function badge(p) {
    const c = categories(p);
    if (c.includes('vr')) return 'VR';
    if (c.includes('ar')) return 'AR';
    return p.category || '3D';
  }

  function reveal() {
    const els = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  }

  const socialIcons = {
    twitter: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.9 2.3h7l4.8 6.4 5.5-6.4Zm-1.2 17.9h1.9L7.1 4.2H5.1l11.9 16Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.1V8.9l5.8 3.1-5.8 3.1Z"/></svg>',
  };

  applyI18n();

  return { esc, load, year, firstVideo, categories, badge, reveal, socialIcons, lang, t };
})();
