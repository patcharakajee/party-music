/* ตัวเล่นบนจอ: เสียงบรรเลง (mp3), วิดีโอ YouTube, ข้อความ และฉาก */
(() => {
  const ic = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  let api;                                             // โหลด YouTube IFrame API ครั้งเดียว
  const ytApi = () => api ||= new Promise((ok, no) => {
    if (window.YT?.Player) return ok();
    window.onYouTubeIframeAPIReady = () => ok();
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => no(new Error('blocked')); document.head.append(s);
    setTimeout(() => window.YT?.Player ? ok() : no(new Error('timeout')), 12000);
  }).catch(e => { api = null; throw e; });

  // ตัดบรรทัดเฉพาะที่เว้นวรรค คำไทยที่สั้นพอจะไม่ถูกหั่นกลางวลี
  const seg = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
  const keep = t => !seg ? t : t.split(/([ \u200b])/).map(w => w.length > 24 ? w : [...seg.segment(w)].map(x => x.segment).join('\u2060')).join('');
  class Stage {
    constructor(el) {
      this.el = el; this.h = {}; this.song = null; this.want = false; this.v = 85;
      el.innerHTML = `<canvas></canvas><div class="msg"><b></b><span></span></div><div class="vid"><div></div></div>
        <div class="now" hidden><i><u></u><u></u><u></u></i><div><b></b><span></span></div></div>
        <div class="count" hidden></div><div class="badge" hidden></div><div class="cover" hidden></div>
        <div class="hud"><button data-c="prev" aria-label="เพลงก่อนหน้า">${ic('prev')}</button><button data-c="toggle" aria-label="เล่นหรือหยุด">${ic('pause')}</button><button data-c="next" aria-label="เพลงถัดไป">${ic('next')}</button><button data-c="full" aria-label="เต็มจอหรือออกจากเต็มจอ">${ic('full')}</button></div>`;
      this.$ = s => el.querySelector(s);
      this.scene = new SceneView(this.$('canvas')); this.audio = new Audio(); this.audio.preload = 'auto';
      this.scene.beat = () => this.song?.kind === 'tune' && !this.mirror ? (this.audio.paused ? this.song.held ?? null : (this.song.held = this.audio.currentTime * this.song.bpm / 60)) : null;
      const a = this.audio;
      a.onplay = a.onplaying = () => this.state(true); a.onpause = () => { if (this.song?.kind === 'tune' && !a.ended) this.state(false); };
      a.onended = () => { if (this.song?.kind === 'tune') this.emit('ended', this.song.id); }; a.onerror = () => { if (this.song?.kind === 'tune' && a.getAttribute('src')) this.emit('fail', { id: this.song.id, why: 'file' }); };
      setInterval(() => this.tick(), 400);
      el.querySelector('.hud').onclick = e => { const c = e.target.closest('button')?.dataset.c; if (c === 'full') this.full(); else if (c) this.emit('cmd', c); };
      let t; const wake = () => { el.classList.remove('idle'); clearTimeout(t); t = setTimeout(() => el.classList.add('idle'), 2600); }; el.addEventListener('pointermove', wake); el.addEventListener('pointerdown', wake);
      document.addEventListener('fullscreenchange', () => this.scene.size());
      document.addEventListener('visibilitychange', () => { if (!document.hidden && this.playing) this.lock(); });
    }
    on(k, f) { (this.h[k] ||= []).push(f); return this; }
    emit(k, d) { (this.h[k] || []).forEach(f => f(d)); }
    state(p) { this.playing = p; this.el.classList.toggle('playing', p); this.$('.hud [data-c=toggle]').innerHTML = ic(p ? 'pause' : 'play'); if (p) { this.lock(); clearTimeout(this.hint); if (!this.sticky) this.cover(); } this.emit('state', p); }
    async lock() { try { if (navigator.wakeLock && (!this.wl || this.wl.released)) this.wl = await navigator.wakeLock.request('screen'); } catch { } }

    /* หน้าตาบนจอ */
    look({ msg, sub, scene, edge, wide, quiet }) {
      const m = this.$('.msg'), [b, s] = m.children; b.textContent = b.dataset.t = keep(msg || ''); s.textContent = s.dataset.t = sub || ''; b.hidden = !msg; s.hidden = !sub;
      const n = (msg || '').length; b.style.fontSize = n > 26 ? `calc(min(9.4cqw,16.7cqh)*${(26 / n * .94 + .1).toFixed(2)})` : '';
      if (scene) this.scene.set(scene); if (edge) this.el.style.setProperty('--edge', edge);
      this.el.classList.toggle('wide', !!wide); this.el.classList.toggle('quiet', !!quiet);
    }
    title(s) { const n = this.$('.now'); n.hidden = !s; if (s) { n.querySelector('b').textContent = s.title; n.querySelector('span').textContent = s.by || ''; } this.el.classList.toggle('video', s?.kind === 'yt'); }
    cover(html, soft) { const c = this.$('.cover'); c.hidden = !html; c.innerHTML = html || ''; c.classList.toggle('soft', !!soft); return c; }
    badge(t) { const b = this.$('.badge'); b.hidden = !t; b.textContent = t || ''; }

    /* เล่น */
    async load(song, { at = 0, play = true } = {}) {
      this.halt(); this.song = { ...song }; this.want = play; this.title(song); this.t = at; this.d = song.sec || 0; this.emit('time', [at, this.d]);
      if (song.kind === 'tune') {
        const a = this.audio; a.src = song.src; a.volume = this.v / 100; if (at) a.addEventListener('loadedmetadata', () => a.currentTime = at, { once: true });
        if (play) await a.play().catch(e => { if (e.name === 'NotAllowedError') this.gate(); });
        return;
      }
      const vid = this.$('.vid'); vid.style.backgroundImage = ''; const my = this.song;
      try { await ytApi(); } catch { if (this.song === my) { this.emit('noyt', song); } return; }
      if (this.song !== my) return;
      if (!this.yt) this.yt = await this.make(); if (this.song !== my) return;
      this.seen = false; this.yt.setVolume(this.v); this.yt.unMute?.();
      this.yt[play ? 'loadVideoById' : 'cueVideoById']({ videoId: song.vid, startSeconds: at || 0 });
      if (play) this.hint = setTimeout(() => { if (this.song === my && !this.playing && this.yt.getPlayerState() !== 3) this.emit('stuck', song); }, 9000);
    }
    make() {
      return new Promise(ok => { const p = new YT.Player(this.$('.vid>div'), { width: '100%', height: '100%', playerVars: { autoplay: 1, rel: 0, playsinline: 1, iv_load_policy: 3, origin: location.origin }, events: {
        onReady: () => ok(p),
        onStateChange: e => { if (this.song?.kind !== 'yt') return; if (e.data === 1) { if (p.getVideoData()?.video_id !== this.song.vid) return; this.seen = true; this.state(true); } else if (e.data === 2 && this.seen) this.state(false); else if (e.data === 0 && this.seen) { this.seen = false; this.emit('ended', this.song.id); } },
        onError: e => { if (this.song?.kind === 'yt') this.emit('fail', { id: this.song.id, why: e.data }); } } }); });
    }
    halt() { clearTimeout(this.hint); clearTimeout(this.ct); this.sticky = false; this.$('.count').hidden = true; this.cover(); const a = this.audio; a.pause(); if (a.getAttribute('src')) { a.removeAttribute('src'); a.load(); } if (this.yt?.stopVideo) { this.seen = false; this.yt.stopVideo(); } this.song = null; this.playing = false; this.el.classList.remove('playing'); }
    clear() { this.halt(); this.title(null); this.emit('state', false); this.emit('time', [0, 0]); }
    play() { this.want = true; if (this.song?.kind === 'yt') this.yt?.playVideo?.(); else if (this.song) this.audio.play().catch(() => this.gate()); }
    pause() { this.want = false; if (this.song?.kind === 'yt') this.yt?.pauseVideo?.(); else this.audio.pause(); }
    seek(s) { if (this.song?.kind === 'yt') this.yt?.seekTo?.(s, true); else if (this.audio.duration) this.audio.currentTime = s; }
    vol(v) { this.v = v; this.audio.volume = v / 100; this.yt?.setVolume?.(v); }
    tick() { if (!this.song || this.mirror) return; let t, d; if (this.song.kind === 'yt') { if (!this.yt?.getCurrentTime || !this.seen) return; t = this.yt.getCurrentTime(); d = this.yt.getDuration(); } else { t = this.audio.currentTime; d = this.audio.duration || this.song.sec; } if (d) { this.t = t; this.d = d; this.emit('time', [t, d]); } }
    gate() { this.sticky = false; const c = this.cover(`<button class="big">${ic('play')}กดเพื่อเริ่มเล่น</button>`); c.querySelector('button').onclick = () => { this.cover(); this.play(); }; }

    /* ปลดล็อกเสียง ต้องเรียกตอนมีการกด */
    unlock() { try { this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); } catch { } }
    beep(f, len, g = .3, type = 'sine') { const c = this.ctx; if (!c) return; const o = c.createOscillator(), v = c.createGain(), t = c.currentTime; o.type = type; o.frequency.value = f; v.gain.setValueAtTime(g * this.v / 100, t); v.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(v).connect(c.destination); o.start(t); o.stop(t + len); }
    boom(d) { const c = this.ctx; if (!c) return; const n = c.sampleRate * 1.5, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(), t = c.currentTime + d; s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(90, t + 1.2); v.gain.value = .8 * this.v / 100; s.connect(f).connect(v).connect(c.destination); s.start(t); }
    countdown(n = 10) {
      this.pause(); const c = this.$('.count'); clearTimeout(this.ct); c.hidden = false;
      const step = k => { if (k > 0) { c.innerHTML = `<b>${k}</b>`; this.beep(k > 3 ? 660 : 880, .35, .35, 'triangle'); this.beep(k > 3 ? 1320 : 1760, .2, .12); this.ct = setTimeout(step, 1000, k - 1); }
        else { c.hidden = true; this.scene.party(14); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.beep(f, 1.6, .22, 'triangle'), i * 70)); [0, .5, 1, 1.5, 2.2].forEach(d => this.boom(d)); this.el.classList.remove('video'); this.ct = setTimeout(() => this.emit('counted'), 4200); } };
      step(n);
    }
    full() {
      const e = this.el; if (document.fullscreenElement) return document.exitFullscreen(); if (e.classList.contains('filled')) { e.classList.remove('filled'); return this.scene.size(); }
      const f = e.requestFullscreen || e.webkitRequestFullscreen; const alt = () => { e.classList.add('filled'); this.scene.size(); }; if (!f) return alt(); try { const r = f.call(e); r?.catch?.(alt); } catch { alt(); }
    }
  }
  Stage.ytApi = ytApi;
  window.Stage = Stage;
})();
