(() => {
  'use strict';

  const TOTAL = 99;
  const $ = (s, r = document) => r.querySelector(s);
  const scroller = $('#scroller');
  const sections = [...document.querySelectorAll('section.name')];

  const state = { started: false, sound: true, meaning: false, auto: false, current: 0 };
  let token = 0;          // invalidates stale callbacks when the user scrolls on
  let timer = null;

  // one reusable <audio> element (needed for iOS autoplay unlock)
  const audio = new Audio();
  audio.preload = 'auto';
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';

  /* ---------- speech fallback (when mp3 is missing) ---------- */
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  let voices = [];
  const loadVoices = () => { if (synth) voices = synth.getVoices(); };
  loadVoices();
  if (synth) synth.addEventListener?.('voiceschanged', loadVoices);

  const pickVoice = (lang) => {
    const l = lang.toLowerCase();
    return voices.find(v => v.lang.toLowerCase().replace('_', '-') === l)
        || voices.find(v => v.lang.toLowerCase().startsWith(l.split('-')[0]));
  };

  function speak(text, lang) {
    return new Promise(resolve => {
      if (!synth) return resolve();
      const voice = pickVoice(lang);
      if (!voice) return resolve();            // never read Arabic/Bangla with a wrong-language voice
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice; u.lang = voice.lang; u.rate = lang.startsWith('ar') ? 0.8 : 0.95;
      const done = () => { clearTimeout(guard); resolve(); };
      const guard = setTimeout(done, 9000);
      u.onend = done; u.onerror = done;
      synth.speak(u);
    });
  }

  /* ---------- playback ---------- */
  function playFile(src) {
    return new Promise(resolve => {
      let settled = false;
      const finish = (ok) => { if (settled) return; settled = true; audio.onended = audio.onerror = null; resolve(ok); };
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.src = src;
      audio.play().then(() => {}, () => finish(false));
    });
  }

  // 1) your mp3  2) device Arabic voice  3) online TTS (temporary fallback)  4) tell the user
  async function playName(sec, t) {
    const d = nameData(sec);
    if (await playFile(d.audio)) return;
    if (t !== token) return;
    if (pickVoice('ar-SA')) { await speak(d.arabic, 'ar-SA'); return; }
    const online = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=' + encodeURIComponent(d.arabic);
    if (await playFile(online)) return;
    if (t === token) toast('অডিও পাওয়া যায়নি। audio/ ফোল্ডারে mp3 ফাইল যোগ করুন।');
  }

  let toastTimer;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 4000);
  }

  function nameData(sec) {
    return {
      audio: sec.dataset.audio,
      arabic: $('.ar', sec).textContent.trim(),
      meaning: $('.mb', sec).textContent.trim(),
    };
  }

  function stopAll() {
    clearTimeout(timer);
    audio.pause();
    if (synth) synth.cancel();
    sections.forEach(s => s.classList.remove('speaking'));
  }

  async function sequence(sec, t) {
    sec.classList.add('speaking');
    await playName(sec, t);
    if (t !== token) return;
    if (state.meaning) {
      await new Promise(r => setTimeout(r, 400));
      if (t !== token) return;
      const d = nameData(sec);
      const bnFile = d.audio.replace('audio/', 'audio/bn/');
      if (!(await playFile(bnFile))) {
        if (t !== token) return;
        if (pickVoice('bn-BD') || pickVoice('bn')) await speak(d.meaning, 'bn-BD');
        else if (t === token) toast('বাংলা অর্থের অডিও নেই। gen_audio.py চালান।');
      }
      if (t !== token) return;
    }
    sec.classList.remove('speaking');
    if (state.auto) {
      timer = setTimeout(() => { if (t === token) go(state.current + 1); }, 1400);
    }
  }

  function activate(index) {
    token++;
    stopAll();
    state.current = index;
    const sec = sections[index - 1];
    if (!sec) return;
    document.documentElement.style.setProperty('--h', sec.style.getPropertyValue('--sh'));
    $('#cur').textContent = index;
    $('#bar-fill').style.width = (index / TOTAL * 100) + '%';
    // preload next
    const next = sections[index];
    if (next) { const p = new Audio(); p.preload = 'auto'; p.src = next.dataset.audio; }
    if (!state.started || !state.sound) return;
    const t = token;
    timer = setTimeout(() => sequence(sec, t), 600);   // wait until scroll has settled
  }

  /* ---------- navigation ---------- */
  function go(n) {
    const target = n < 1 ? $('#hero') : n > TOTAL ? $('#end') : sections[n - 1];
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- observers ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      const inner = $('.inner', e.target);
      if (e.isIntersecting) {
        inner.classList.add('in-view');
        if (e.target.classList.contains('name')) {
          $('#bar').hidden = false;
          const id = +e.target.dataset.id;
          if (id !== state.current || !e.target.dataset.seen) { e.target.dataset.seen = 1; activate(id); }
        } else {
          // hero or end: stop sound
          token++; stopAll(); state.current = e.target.id === 'hero' ? 0 : TOTAL + 1;
          $('#bar').hidden = e.target.id === 'hero';
        }
      } else {
        inner.classList.remove('in-view');
        if (e.target.classList.contains('name')) delete e.target.dataset.seen;
      }
    });
  }, { root: scroller, threshold: 0.6 });

  [$('#hero'), ...sections, $('#end')].forEach(s => io.observe(s));

  /* ---------- controls ---------- */
  function unlock() {
    // must run inside a user gesture
    audio.src = SILENT;
    audio.play().catch(() => {});
    if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); }
  }

  $('#start').addEventListener('click', () => {
    state.started = true;
    unlock();
    go(1);
  });

  $('#again').addEventListener('click', () => { state.started = true; unlock(); go(1); });

  $('#share').addEventListener('click', async () => {
    const data = { title: 'আল্লাহর ৯৯ নাম', text: 'আল্লাহর ৯৯টি সুন্দর নাম – অর্থ ও উচ্চারণসহ', url: location.href };
    try { navigator.share ? await navigator.share(data) : await navigator.clipboard.writeText(location.href); } catch (_) {}
  });

  function toggle(btn, key, after) {
    btn.addEventListener('click', () => {
      state[key] = !state[key];
      btn.setAttribute('aria-pressed', state[key]);
      if (after) after();
    });
  }
  toggle($('#btnSound'), 'sound', () => {
    if (!state.sound) { token++; stopAll(); } else { state.started = true; activate(state.current); }
  });
  toggle($('#btnMean'), 'meaning');
  toggle($('#btnAuto'), 'auto', () => {
    if (state.auto) { state.started = true; unlock(); if (!state.sound) $('#btnSound').click(); else activate(state.current); }
  });

  $('#counter').addEventListener('click', () => {
    const v = parseInt(prompt('কত নম্বর নামে যেতে চান? (1–99)', state.current), 10);
    if (v >= 1 && v <= TOTAL) go(v);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) { e.preventDefault(); go(state.current + 1 || 1); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) { e.preventDefault(); go(state.current - 1); }
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden) { token++; stopAll(); } });
})();
