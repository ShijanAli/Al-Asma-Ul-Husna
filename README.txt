99 Names of Allah - single page site (plain HTML/CSS/JS)

Files: index.html, style.css, app.js, names.json, audio/, audio/bn/
Audio: pip install edge-tts  then  python gen_audio.py
  -> audio/001.mp3..099.mp3 (Arabic name) and audio/bn/001.mp3..099.mp3 (Bangla meaning)
Test locally: python -m http.server 8000  -> http://localhost:8000
Deploy: drag the folder to Netlify / Vercel / GitHub Pages. No build step.
Regenerate index.html after editing names.py: python build.py
