// Shared helpers for UNECHT MEDIA pages.
window.Unecht = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function load() {
    const r = await fetch('content/projects.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('Could not load content/projects.json');
    return r.json();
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
    if (/game|adventure|platformer|speedrun|challenge|puzzle/.test(t)) c.push('game');
    return c;
  }

  function badge(p) {
    const c = categories(p);
    if (c.includes('vr')) return 'VR';
    if (c.includes('ar')) return 'AR';
    return p.collection === 'mc' ? 'Minecraft' : '3D';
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

  return { esc, load, year, firstVideo, categories, badge, reveal, socialIcons };
})();
