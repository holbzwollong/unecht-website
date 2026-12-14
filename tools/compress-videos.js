// Compresses all project videos for the web and creates short preview clips.
//
//   node tools/compress-videos.js [path-to-ffmpeg]
//
// - Originals are moved to _originals/<slug>/ (not needed for hosting, kept as backup).
// - media/<slug>/video-NN.mp4          H.264, max 1080p, max 30 fps, CRF 27, AAC 128k, faststart
// - media/<slug>/video-NN-preview.mp4  first 10 s, 960 px wide, no audio (hover + hero showreel)
// - Adds "preview" to each video block in content/projects.json.
// Safe to re-run: already processed videos are skipped.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const FFMPEG = process.argv[2] || 'ffmpeg';
const JSON_PATH = path.join(ROOT, 'content', 'projects.json');
const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');
const mb = f => (fs.statSync(f).size / 1e6).toFixed(1);

function ff(args) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
  return r.status === 0;
}

let before = 0, after = 0;
for (const p of data.projects) {
  for (const m of p.content) {
    if (m.type !== 'video' || !m.file) continue;
    const web = path.join(ROOT, m.file);
    const orig = path.join(ROOT, '_originals', p.slug, path.basename(m.file));
    const preview = web.replace(/\.mp4$/, '-preview.mp4');

    if (!fs.existsSync(orig)) {
      fs.mkdirSync(path.dirname(orig), { recursive: true });
      fs.renameSync(web, orig);
    }
    if (!fs.existsSync(web)) {
      const tmp = web + '.part.mp4';
      const t0 = Date.now();
      const ok = ff(['-i', orig,
        '-vf', "scale='min(1920,iw)':-2",
        '-fpsmax', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', tmp]);
      if (!ok) { console.log(`FAIL ${rel(orig)} — keeping original`); fs.copyFileSync(orig, web); continue; }
      fs.renameSync(tmp, web);
      console.log(`${rel(web)}  ${mb(orig)} MB -> ${mb(web)} MB  (${Math.round((Date.now() - t0) / 1000)} s)`);
    }
    if (!fs.existsSync(preview)) {
      ff(['-i', orig, '-t', '10', '-an',
        '-vf', "scale='min(960,iw)':-2",
        '-fpsmax', '30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', preview]);
    }
    if (fs.existsSync(preview)) m.preview = rel(preview);
    before += fs.statSync(orig).size; after += fs.statSync(web).size;
  }
}
fs.writeFileSync(JSON_PATH, JSON.stringify(data, null, 2));
console.log(`DONE  ${(before / 1e6).toFixed(0)} MB -> ${(after / 1e6).toFixed(0)} MB`);
