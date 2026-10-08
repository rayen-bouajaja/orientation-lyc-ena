# Lycéena Academy — 15 s promo video (offres lyceena.tn)

`lyceena_offers_15s.mp4` — 1920×1080, 60 fps, H.264 + AAC, 15 s. Everything is code:

- `music.py` — original 120 BPM track synthesised with numpy (pad, bass, arp, FM lead, drums, risers, UI blips synced to the visuals).
- `scene.html` — the animation; `renderAt(t)` draws any instant deterministically (Lycéena navy/green/pink, glass morphism, Tajawal).
- `render.mjs` — Playwright captures each frame.

Rebuild:
```bash
cd video
npm pack @fontsource/tajawal && tar xzf fontsource-tajawal-*.tgz && mv package fonts
python3 music.py music.wav
node render.mjs frames 60
ffmpeg -framerate 60 -i frames/f_%04d.png -i music.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -t 15 -movflags +faststart lyceena_offers_15s.mp4
```
