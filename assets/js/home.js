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
  const fade = document.getElementById('hero-fade');
  const CLIP_MS = 9000;   // how long each clip is visible
  const FADE_MS = 600;    // must match .viewport .fade transition
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const srcOf = p => { const v = U.firstVideo(p); return v.preview || v.file; };

  // warm the browser cache for the upcoming clip
  const preloader = document.createElement('video');
  preloader.muted = true; preloader.preload = 'auto';

  // resolves once the clip is actually playing (or after a timeout, e.g. autoplay blocked)
  const startClip = src => new Promise(resolve => {
    const done = () => { hv.removeEventListener('playing', done); resolve(); };
    hv.addEventListener('playing', done);
    setTimeout(done, 4000);
    hv.src = src;
    hv.play().catch(() => {});
  });

  const label = (p, i) => {
    hLink.textContent = `▶ ${p.title}`;
    hLink.href = `project.html?p=${encodeURIComponent(p.slug)}`;
    document.getElementById('hero-count').textContent = `${String(i + 1).padStart(2, '0')} / ${String(reel.length).padStart(2, '0')}`;
  };

  async function runReel() {
    for (let i = 0; ; i = (i + 1) % reel.length) {
      const p = reel[i];
      await startClip(srcOf(p));       // load + start behind the black layer
      label(p, i);
      fade.classList.add('out');       // fade in from black
      preloader.src = srcOf(reel[(i + 1) % reel.length]);
      await sleep(CLIP_MS);
      fade.classList.remove('out');    // fade out to black
      await sleep(FADE_MS);
    }
  }

  if (reel.length) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // no auto-cycling: show the first clip as a still frame
      hv.src = srcOf(reel[0]); label(reel[0], 0); fade.classList.add('out');
    } else {
      runReel();
    }
    document.getElementById('hero-viewport').addEventListener('click', () => { location.href = hLink.href; });
    document.getElementById('hero-viewport').style.cursor = 'pointer';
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
