# UNECHT MEDIA – Website

Statische Portfolio-Seite (HTML/CSS/JS, kein Build-Schritt).

## Struktur

| Pfad | Inhalt |
|---|---|
| `index.html` | Landing Page (Hero-Showreel, XR-Projekte, Minecraft, Services, Kontakt) |
| `project.html?p=<slug>` | Projektseite, wird aus `content/projects.json` aufgebaut |
| `content/projects.json` | Alle Projekte: Texte, Tags, Reihenfolge, Medien |
| `media/<slug>/` | `cover.*`, `image-NN.*`, `video-NN.mp4` + `video-NN-poster.jpg` |
| `assets/` | CSS und JavaScript |
| `tools/serve.js` | Lokaler Vorschau-Server |

## Lokal ansehen

```powershell
node tools/serve.js 8080
```

Dann <http://localhost:8080> öffnen. (Direkt per Doppelklick geht nicht, weil die Seite `projects.json` lädt.)

## Projekte bearbeiten

- Reihenfolge = Reihenfolge in `content/projects.json`.
- `collection`: `xr` (XR Portfolio) oder `mc` (Minecraft).
- Inhaltsblöcke: `text` (HTML), `image`, `video`, `youtube`, `download`.
- Alte Adobe-Portfolio-Adressen (`old_slug`) funktionieren weiterhin als `project.html?p=<old_slug>`.

## Hosten

Gehostet über **GitHub Pages** (Branch `main`, Ordner `/`), Domain `unecht.media` über die Datei `CNAME`.
Änderungen veröffentlichen: committen und `git push`.

`_originals/` (unkomprimierte Original-Videos als Backup) ist per `.gitignore` ausgeschlossen.

DNS bei IONOS (Domains & SSL → unecht.media → DNS):

| Typ | Host | Wert |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `<github-name>.github.io` |

## Videos komprimieren

```powershell
node tools/compress-videos.js "C:/Program Files/ShareX/ffmpeg.exe"
```

Verschiebt Originale nach `_originals/`, erzeugt web-optimierte Videos (H.264, max. 1080p/30 fps)
und 10-Sekunden-Vorschauclips (`video-NN-preview.mp4`) für Showreel und Hover. Bereits verarbeitete Videos werden übersprungen.
