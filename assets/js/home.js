(async () => {
  const U = window.Unecht;
  document.getElementById('year').textContent = new Date().getFullYear();

  let data;
  try { data = await U.load(); }
  catch (e) {
    document.getElementById('grid-xr').innerHTML =
      '<p class="mono">Projects could not be loaded. Open the site through a web server (see README).</p>';
    U.reveal();
    return;
  }

  const xr = data.projects.filter(p => p.collection === 'xr');
  const archive = data.projects.filter(p => p.collection === 'archive');

  // ---------- project cards ----------
  const card = (p, i) => {
    const v = U.firstVideo(p);
    const cats = U.categories(p).join(' ');
    return `
      <a class="card reveal" href="project.html?p=${encodeURIComponent(p.slug)}" data-cats="${cats}">
        <div class="thumb">
          <span class="idx">${String(i + 1).padStart(2, '0')}</span>
          <span class="badge">${U.badge(p)}</span>
          <img src="${U.esc(p.cover_file)}" alt="" loading="lazy">
          ${v ? `<video muted loop playsinline preload="none" data-src="${U.esc(v.preview || v.file)}"></video>` : ''}
        </div>
        <div class="meta">
          <h3>${U.esc(p.title)}</h3>
          ${p.description ? `<p>${U.esc(p.description)}</p>` : ''}
          <div class="tags">${U.year(p)}${p.tags ? ' · ' + U.esc(p.tags.split(/[,|]/).map(t => t.trim()).filter(Boolean).slice(0, 3).join(', ')) : ''}</div>
        </div>
      </a>`;
  };
  document.getElementById('grid-xr').innerHTML = xr.map(card).join('');
  // archive: compact rows
  document.getElementById('archive-list').innerHTML = archive.map(p => `
    <li><a href="project.html?p=${encodeURIComponent(p.slug)}">
      <img src="${U.esc(p.cover_file)}" alt="" loading="lazy">
      <span class="a-title">${U.esc(p.title)}</span>
      <span class="mono">${U.esc(p.category || '')}</span>
      <span class="mono">${U.year(p)}</span>
      <span class="a-arrow" aria-hidden="true">→</span>
    </a></li>`).join('');

  // hover preview: load and play the first project video on hover (desktop only)
  if (matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(c => {
      const v = c.querySelector('video');
      if (!v) return;
      let t;
      c.addEventListener('mouseenter', () => {
        t = setTimeout(() => {
          if (!v.src) v.src = v.dataset.src;
          v.play().then(() => c.classList.add('playing')).catch(() => {});
        }, 250);
      });
      c.addEventListener('mouseleave', () => { clearTimeout(t); v.pause(); c.classList.remove('playing'); });
    });
  }

  // ---------- filters ----------
  document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    document.querySelectorAll('#grid-xr .card').forEach(c => {
      c.hidden = f !== 'all' && !c.dataset.cats.split(' ').includes(f);
    });
  }));

  // ---------- hero showreel ----------
  const reelSlugs = ['supernovr', 'candy-oasis', 'bipolar', 'dieburg-rooftop-garden', 'vrstudio'];
  const reel = reelSlugs.map(s => data.projects.find(p => p.slug === s)).filter(p => p && U.firstVideo(p));
  const hv = document.getElementById('hero-video');
  const hLink = document.getElementById('hero-link');
  let cur = 0;
  const show = i => {
    const p = reel[i];
    const v = U.firstVideo(p);
    hv.poster = v.poster || p.cover_file;
    hv.src = v.preview || v.file;
    hv.currentTime = 0;
    hv.play().catch(() => {});
    hLink.textContent = `▶ ${p.title}`;
    hLink.href = `project.html?p=${encodeURIComponent(p.slug)}`;
    document.getElementById('hero-count').textContent = `${String(i + 1).padStart(2, '0')} / ${String(reel.length).padStart(2, '0')}`;
    document.getElementById('hero-tags').textContent = U.year(p);
  };
  if (reel.length) {
    show(0);
    // show each clip for ~9 seconds, then move on
    setInterval(() => { cur = (cur + 1) % reel.length; show(cur); }, 9000);
    document.getElementById('hero-viewport').addEventListener('click', () => { location.href = hLink.href; });
    document.getElementById('hero-viewport').style.cursor = 'pointer';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) hv.removeAttribute('autoplay');
  }

  // ---------- services ----------
  document.getElementById('services-list').innerHTML = data.site.services.map((s, i) => `
    <div class="service">
      <div class="mono num">${String(i + 1).padStart(2, '0')}</div>
      <h3>${U.esc(s)}</h3>
    </div>`).join('');

  // ---------- socials ----------
  document.getElementById('socials').innerHTML = Object.entries(data.site.social).map(([k, url]) =>
    `<a class="btn" href="${U.esc(url)}" target="_blank" rel="noopener">${U.socialIcons[k] || ''}${k}</a>`).join('');

  U.reveal();
})();
