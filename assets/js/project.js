(async () => {
  const U = window.Unecht;
  document.getElementById('year').textContent = new Date().getFullYear();

  const slug = new URLSearchParams(location.search).get('p');
  const data = await U.load();
  // also accept the slugs of the old Adobe Portfolio site
  const p = data.projects.find(x => x.slug === slug || x.old_slug === slug);
  const hero = document.getElementById('p-hero');

  if (!p) {
    hero.innerHTML = `<a class="back mono" href="index.html">${U.t('footer.all')}</a><h1>${U.t('p.notfound')}</h1><p class="desc">${U.t('p.notfound.desc')}</p>`;
    U.reveal();
    return;
  }

  document.title = `${p.title} — UNECHT MEDIA`;
  const isArchive = p.collection === 'archive';
  const section = isArchive ? 'archive' : 'work';
  const tags = (p.tags || '').split(/[,|]/).map(t => t.trim()).filter(Boolean);

  hero.innerHTML = `
    <a class="back mono" href="index.html#${section}">${U.t(isArchive ? 'p.back.archive' : 'p.back.xr')}</a>
    <h1>${U.esc(p.title)}</h1>
    ${p.description ? `<p class="desc">${U.esc(p.description)}</p>` : ''}
    <div class="p-meta">
      <span class="chip" aria-pressed="true">${U.year(p)}</span>
      ${tags.map(t => `<span class="chip">${U.esc(t)}</span>`).join('')}
    </div>`;

  // ---------- content blocks ----------
  const blocks = [];
  let dl = [];
  const flushDownloads = () => {
    if (!dl.length) return;
    blocks.push(`<div class="downloads reveal">${dl.join('')}</div>`);
    dl = [];
  };

  for (const m of p.content) {
    if (m.type !== 'download') flushDownloads();
    if (m.type === 'text') {
      blocks.push(`<div class="p-text reveal">${m.html}</div>`); // trusted: our own content file
    } else if (m.type === 'image' && m.file) {
      blocks.push(`<figure class="p-media reveal"><div class="viewport corners"><span class="c1"></span><span class="c2"></span>
        <img src="${U.esc(m.file)}" alt="${U.esc(p.title)}" loading="lazy" width="${m.w || ''}" height="${m.h || ''}" style="aspect-ratio:auto"></div>
        ${m.caption ? `<figcaption>${U.esc(m.caption)}</figcaption>` : ''}</figure>`);
    } else if (m.type === 'video' && m.file) {
      blocks.push(`<figure class="p-media reveal"><div class="viewport corners"><span class="c1"></span><span class="c2"></span>
        <video controls playsinline preload="none" poster="${U.esc(m.poster || '')}" src="${U.esc(m.file)}"></video></div>
        ${m.caption ? `<figcaption>${U.esc(m.caption)}</figcaption>` : ''}</figure>`);
    } else if (m.type === 'youtube') {
      // privacy-friendly YouTube domain
      const src = m.src.replace('www.youtube.com/embed/', 'www.youtube-nocookie.com/embed/');
      blocks.push(`<div class="p-media reveal"><div class="embed"><iframe src="${U.esc(src)}" title="YouTube video" loading="lazy" allow="autoplay; picture-in-picture; fullscreen" allowfullscreen></iframe></div></div>`);
    } else if (m.type === 'download') {
      dl.push(`<a class="btn primary" href="${U.esc(m.link)}" target="_blank" rel="noopener">↓ ${U.esc(m.text)}</a>`);
    }
  }
  flushDownloads();

  if (!blocks.length && p.cover_file) {
    blocks.push(`<figure class="p-media reveal"><div class="viewport corners"><span class="c1"></span><span class="c2"></span>
      <img src="${U.esc(p.cover_file)}" alt="${U.esc(p.title)}" style="aspect-ratio:auto"></div></figure>`);
  }
  document.getElementById('p-body').innerHTML = blocks.join('');

  // ---------- prev / next within the same collection ----------
  const list = data.projects.filter(x => x.collection === p.collection);
  const i = list.indexOf(p);
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  document.getElementById('p-nav').innerHTML = `
    <a href="project.html?p=${encodeURIComponent(prev.slug)}"><span class="mono">${U.t('p.prev')}</span><strong>${U.esc(prev.title)}</strong></a>
    <a href="project.html?p=${encodeURIComponent(next.slug)}"><span class="mono">${U.t('p.next')}</span><strong>${U.esc(next.title)}</strong></a>`;

  U.reveal();
})();
