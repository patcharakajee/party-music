(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ic = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const mmss = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const uid = () => Math.random().toString(36).slice(2, 9);
  const now = new Date(), BE = now.getFullYear() + 543 + (now.getMonth() >= 9 ? 1 : 0);
  const THEMES = [
    { id: 'xmas', name: 'คริสต์มาส', msg: 'สุขสันต์\u200bวันคริสต์มาส', edge: '#a8202a' },
    { id: 'newyear', name: 'ปีใหม่', msg: 'สวัสดีปีใหม่ ' + BE, edge: '#7a1558' },
    { id: 'songkran', name: 'สงกรานต์', msg: 'สุขสันต์\u200bวันสงกรานต์', edge: '#07618a' },
    { id: 'birthday', name: 'วันเกิด', msg: 'สุขสันต์\u200bวันเกิด', edge: '#b81f58' },
    { id: 'kids', name: 'เพลงเด็ก', msg: 'มาร้องเพลง\u200bกันเถอะ', edge: '#1766b3' },
    { id: 'hits', name: 'สากลฮิต', msg: 'คืนนี้\u200bมาปาร์ตี้กัน', edge: '#a3185e' },
    { id: 'inst', name: 'บรรเลงสากล', msg: 'ยินดีต้อนรับ\u200bสู่งานเลี้ยง', edge: '#7a2f1c' }];
  const TH = Object.fromEntries(THEMES.map(t => [t.id, t]));
  const HOSTED = !!window.claude || /claude(usercontent)?\.(ai|com)$/.test(location.hostname);     // หน้า Claude เล่น YouTube ในหน้าไม่ได้
  const SCREEN = location.hash === '#screen';
  const link = typeof BroadcastChannel === 'function' ? new BroadcastChannel('party-music') : null;

  /* ================= หน้าต่างจอที่สอง ================= */
  if (SCREEN) {
    document.body.classList.add('screen'); document.body.append($('#stage')); document.title = 'จอฉาย'; const st = new Stage($('#stage')), up = (ev, d) => link?.postMessage({ to: 'ctl', ev, d }); st.el.classList.add('solo'); st.scene.set('newyear'); let live = false;
    for (const k of ['state', 'time', 'ended', 'fail', 'stuck', 'noyt', 'cmd', 'counted']) st.on(k, d => live && up(k, d));
    const hello = () => up('ready', { id: st.song?.id, t: st.t || 0, playing: !!st.playing });
    const cover = st.cover(`<p>ลากหน้าต่างนี้ไปไว้บนจอโปรเจกเตอร์ แล้วกดปุ่มด้านล่าง</p><button class="big">${ic('full')}เริ่มฉายเต็มจอ</button>`); st.sticky = true;
    cover.querySelector('button').onclick = () => { st.sticky = false; st.cover(); st.unlock(); const a = st.audio; a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; a.play().catch(() => { }).finally(() => { a.removeAttribute('src'); live = true; hello(); }); st.full(); };
    link.onmessage = ({ data: m }) => { if (m.to !== 'screen') return; if (m.do === 'hello') return live && hello(); if (m.do === 'close') return window.close(); if (['load', 'play', 'pause', 'seek', 'vol', 'look', 'countdown', 'clear'].includes(m.do)) st[m.do](...m.a); };
    addEventListener('pagehide', () => up('bye')); addEventListener('keydown', e => { const c = keyCmd(e); if (c) { e.preventDefault(); c === 'full' ? st.full() : up('cmd', c); } }); return;
  }
  function keyCmd(e) { if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input,textarea,select,dialog')) return; if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return; return { ' ': 'toggle', ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev', f: 'full', F: 'full', 'ด': 'full' }[e.key]; }

  /* ================= ข้อมูล ================= */
  const KEY = 'party-music-v1', store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true } catch { return false } } };
  const START = 't:ny-dinner-bossa y:RrN-85lyU3k y:ru0K8uYEZWw t:ny-samcha y:8FvGru0VEW8 y:eBVpNZLasHY y:OPf0YbXqDm0 t:xmas-jingle-cha y:ekr2nIex040 y:3Uo0JAUWijM t:sk-ramwong y:xFrGuyw1V8s y:3GwjfUFyY6M t:ny-countdown y:-ZoRz7bkd_Q t:ny-fireworks y:PRJHVthHCkA t:ny-auld-lang-syne'.split(' ');
  const S = Object.assign({ custom: [], edits: {}, hidden: [], secs: {}, queue: START.map(id => ({ k: uid(), id })), cur: null, lists: [], msgs: {}, sub: '', scene: 'auto', frame: '1', vol: 85, loop: true, theme: 'newyear', kind: 'all' }, store.get() || {});
  let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => store.set(S), 250); }; addEventListener('pagehide', () => store.set(S));
  const BASE = new Map();
  TUNES.forEach(([f, title, by, sec, bpm, themes, fresh]) => BASE.set('t:' + f, { id: 't:' + f, kind: 'tune', src: `music/${f}.mp3`, title, by, sec, bpm, themes, fresh }));
  VIDEOS.forEach(([vid, title, by, sec, themes]) => BASE.set('y:' + vid, { id: 'y:' + vid, kind: 'yt', vid, title, by, sec, themes }));
  const song = id => { const b = BASE.get(id) || S.custom.find(c => c.id === id); return b && { ...b, sec: S.secs[id] || b.sec, ...S.edits[id] }; };
  const all = () => [...S.custom.map(c => c.id), ...BASE.keys()].filter(id => !S.hidden.includes(id)).map(song);
  S.queue = S.queue.filter(q => song(q.id)); if (!S.queue.some(q => q.k === S.cur)) S.cur = S.queue[0]?.k ?? null;

  const art = {}; THEMES.forEach(t => { art[t.id] = SceneView.still(t.id, 480, 270).toDataURL('image/jpeg', .82); });
  const CROP = ['78% 60%', '20% 90%', '100% 100%', '55% 100%', '88% 30%', '40% 60%'];
  const thumb = s => { const i = [...s.id].reduce((a, c) => a + c.charCodeAt(0), 0), t = s.themes[0] || 'newyear'; return `<span class="art" style="background-image:url(${art[t] || art.newyear});background-size:${s.kind === 'yt' ? 'cover' : '190%'};background-position:${CROP[i % 6]}">${s.kind === 'yt' && !HOSTED ? `<img loading="lazy" alt="" src="https://i.ytimg.com/vi/${esc(s.vid)}/mqdefault.jpg" onerror="this.remove()">` : ''}</span>`; };

  /* ================= จอ: ในหน้านี้ หรือหน้าต่างที่สอง ================= */
  const local = new Stage($('#stage')); let remote = false, win = null, playing = false, dragSeek = false, time = [0, 0];
  const send = (d, ...a) => link?.postMessage({ to: 'screen', do: d, a });
  const out = (d, ...a) => remote ? send(d, ...a) : local[d](...a);
  const item = () => S.queue.find(q => q.k === S.cur), curSong = () => item() && song(item().id);
  function look() {
    const s = curSong(), th = S.scene === 'auto' ? (started && s ? (s.themes.includes(S.theme) ? S.theme : s.themes[0]) : S.theme) : S.scene, t = TH[th] || TH.newyear;
    const o = { msg: S.msgs[t.id] ?? t.msg, sub: S.sub, scene: t.id, edge: t.edge, wide: S.frame === '0' }; local.look(o); if (remote) send('look', o); lookTheme = t.id;
    const f = $('#f-msg'); if (document.activeElement !== f) f.value = o.msg;
  }
  let lookTheme = 'newyear', started = false, fresh = false;
  function mirror(s) { local.halt(); local.mirror = true; local.song = s; local.title(s); if (s?.kind === 'yt') local.$('.vid').style.backgroundImage = `url(https://i.ytimg.com/vi/${s.vid}/hqdefault.jpg)`; local.badge('กำลังฉายอยู่บนจอที่สอง'); }
  function start(k, opt) {
    if (k) S.cur = k; const s = curSong(); if (!s) return; started = true; fails = opt?.auto ? fails : 0; save(); look(); if (remote) mirror(s); else { local.mirror = false; local.badge(); } const go = opt?.play !== false; playing = false; out('load', s, { at: opt?.at || 0, play: go }); time = [opt?.at || 0, s.sec]; paintQ(); paintBar();
  }
  function step(d, auto) {
    if (!S.queue.length) return; const i = S.queue.findIndex(q => q.k === S.cur); let n = i + d;
    if (n >= S.queue.length) { if (auto && !S.loop) { out('clear'); started = false; playing = false; if (remote) mirror(null); look(); paintBar(); return toast('เล่นครบทุกเพลงในคิวแล้ว'); } n = 0; } if (n < 0) n = S.queue.length - 1;
    if (d < 0 && time[0] > 5) n = i; start(S.queue[n].k, { auto });
  }
  function toggle() { local.unlock(); if (!started) return S.queue.length ? start(S.cur || S.queue[0].k) : toast('ยังไม่มีเพลงในคิว กดปุ่มบวกที่เพลงในคลังก่อน'); out(playing ? 'pause' : 'play'); }
  let fails = 0;
  const WHY = { 2: 'ลิงก์วิดีโอไม่ถูกต้อง', 5: 'เบราว์เซอร์เล่นวิดีโอนี้ไม่ได้', 100: 'วิดีโอถูกลบหรือตั้งเป็นส่วนตัว', 101: 'เจ้าของไม่อนุญาตให้เล่นนอก YouTube', 150: 'เจ้าของไม่อนุญาตให้เล่นนอก YouTube', 153: 'YouTube ไม่ยอมให้เล่นจากหน้านี้', file: 'โหลดไฟล์เพลงไม่ได้' };
  const EV = {
    state(p) { playing = p; if (remote) { local.playing = p; local.el.classList.toggle('playing', p); } paintBar(); },
    time([t, d]) { time = [t, d]; const s = curSong(); if (s?.kind === 'yt' && d > 5 && Math.abs((s.sec || 0) - d) > 2 && t > 1) { S.secs[s.id] = Math.round(d); save(); paintQ(); } if (t > 4) fails = 0; paintTime(); },
    ended() { step(1, true); },
    fail({ id, why }) { const s = song(id); fails++; toast(`ข้าม “${s?.title || 'เพลงนี้'}” ${WHY[why] || 'เล่นไม่ได้'}`); if (fails < Math.min(6, S.queue.length)) setTimeout(() => step(1, true), 1200); else { out('clear'); started = false; paintBar(); toast('หลายเพลงเล่นไม่ได้ติดกัน กรุณาตรวจอินเทอร์เน็ต'); } },
    stuck() { toast('ถ้าวิดีโอยังไม่เริ่ม ให้กดที่ตัววิดีโอหนึ่งครั้ง'); },
    noyt(s) { if (!HOSTED && !remote) { toast('ติดต่อ YouTube ไม่ได้ กรุณาตรวจอินเทอร์เน็ต'); }
      if (remote) return toast('จอที่สองติดต่อ YouTube ไม่ได้'); const c = local.cover(`<p>${HOSTED ? 'หน้านี้อยู่ใน Claude จึงเล่นวิดีโอ YouTube ในจอไม่ได้ เพลงบรรเลงเล่นได้ตามปกติ จะข้ามให้ในอีกสักครู่' : 'โหลดตัวเล่นของ YouTube ไม่ได้'}</p><a class="big" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(s.vid)}">เปิดใน YouTube</a><button class="ghost" type="button">ข้ามไปเพลงถัดไป</button>`); local.sticky = true; c.querySelector('button').onclick = () => step(1); if (HOSTED) { const k = S.cur; setTimeout(() => { if (S.cur === k && started && !local.$('.cover').hidden) step(1); }, 9000); } },
    cmd(c) { CMD[c]?.(); }, counted() { if (fresh) { fresh = false; start(S.cur); } else step(1); }
  };
  const CMD = { toggle, next: () => step(1), prev: () => step(-1), full: () => local.full() };
  for (const k in EV) local.on(k, d => { if (!remote || k === 'cmd') EV[k](d); });
  if (link) link.onmessage = ({ data: m }) => {
    if (m.to !== 'ctl') return;
    if (m.ev === 'ready') {
      const s = curSong(), at = remote ? 0 : time[0], was = playing; remote = true; send('vol', S.vol);
      if (m.d.id && s && m.d.id === s.id) { started = true; playing = m.d.playing; time = [m.d.t, s.sec]; mirror(s); look(); paintBar(); }
      else { mirror(started ? s : null); look(); if (started && s) { send('load', s, { at, play: was }); } else if (s) start(S.cur); }
      $('#b-win').lastChild.textContent = 'ปิดจอที่สอง'; toast('ต่อจอที่สองแล้ว คุมเพลงจากหน้านี้ได้เลย'); return;
    }
    if (m.ev === 'bye') { if (!remote) return; remote = false; playing = false; local.badge(); local.mirror = false; const s = curSong(); if (started && s) { local.load(s, { at: time[0], play: false }); } else local.clear(); $('#b-win').lastChild.textContent = 'เปิดจอที่สอง'; paintBar(); return; }
    if (remote) EV[m.ev]?.(m.d);
  };
  link?.postMessage({ to: 'screen', do: 'hello' });

  /* ================= แถบควบคุม ================= */
  function paintBar() { $('#b-full').hidden = remote; $('#b-play').innerHTML = ic(playing ? 'pause' : 'play'); $('#b-play').setAttribute('aria-label', playing ? 'หยุดชั่วคราว' : 'เล่น'); if (!started) introCover(); paintTime(); }
  function paintTime() { const [t, d] = started ? time : [0, curSong()?.sec || 0]; $('#t-now').textContent = mmss(t); $('#t-dur').textContent = mmss(d); if (!dragSeek) { const p = d ? t / d * 1000 : 0; $('#r-seek').value = p; $('#r-seek').style.setProperty('--p', p / 10 + '%'); } }
  function introCover() { if (remote) return local.cover(); const c = local.cover(`<button class="big" type="button">${ic('play')}เริ่มเล่น</button>`, true); local.sticky = false; c.querySelector('button').onclick = toggle; }
  $('#b-play').onclick = toggle; $('#b-next').onclick = () => { local.unlock(); step(1); }; $('#b-prev').onclick = () => { local.unlock(); step(-1); };
  $('#r-seek').oninput = e => { dragSeek = true; e.target.style.setProperty('--p', e.target.value / 10 + '%'); $('#t-now').textContent = mmss(time[1] * e.target.value / 1000); };
  $('#r-seek').onchange = e => { dragSeek = false; if (started && time[1]) out('seek', time[1] * e.target.value / 1000); };
  const rv = $('#r-vol'); rv.value = S.vol; const vol = () => { S.vol = +rv.value; rv.style.setProperty('--p', S.vol + '%'); out('vol', S.vol); save(); }; rv.oninput = vol; vol();
  $('#b-full').onclick = () => { local.unlock(); local.full(); };
  if (HOSTED || !link) { $('#b-win').hidden = true; $('#castnote').textContent = 'ต่อโปรเจกเตอร์แล้วกด “ฉายเต็มจอ” เลื่อนเมาส์บนจอเพื่อเรียกปุ่มควบคุม กด Esc เพื่อออก'; }
  $('#b-win').onclick = () => { if (remote) return send('close'); local.unlock(); win = window.open(location.pathname + location.search + '#screen', 'partyscreen', 'popup,width=1280,height=720'); if (!win) toast('เบราว์เซอร์กันหน้าต่างใหม่ไว้ กรุณาอนุญาตป๊อปอัปของเว็บนี้แล้วกดอีกครั้ง'); };
  setInterval(() => { if (remote && win?.closed) link.onmessage({ data: { to: 'ctl', ev: 'bye' } }); }, 1500);
  addEventListener('keydown', e => { const c = keyCmd(e); if (c) { e.preventDefault(); CMD[c](); } });

  $('#f-scene').innerHTML = '<option value="auto">เปลี่ยนตามเพลง</option>' + THEMES.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
  $('#f-scene').value = S.scene; $('#f-frame').value = S.frame; $('#f-sub').value = S.sub;
  $('#f-scene').onchange = e => { S.scene = e.target.value; save(); look(); }; $('#f-frame').onchange = e => { S.frame = e.target.value; save(); look(); };
  $('#f-sub').oninput = e => { S.sub = e.target.value; save(); look(); }; $('#f-msg').oninput = e => { S.msgs[lookTheme] = e.target.value; save(); look(); }; $('#f-msg').onblur = e => { if (!e.target.value.trim()) { delete S.msgs[lookTheme]; save(); look(); } };
  $('#b-count').onclick = () => { local.unlock(); if (!started) { started = fresh = true; local.cover(); } local.sticky = true; if (remote) send('countdown', 10); else { local.cover(); local.countdown(10); } };

  /* ================= คิว ================= */
  const ql = $('#qlist');
  function paintQ() {
    const items = S.queue.map(q => [q, song(q.id)]).filter(x => x[1]), tot = items.reduce((a, [, s]) => a + (s.sec || 0), 0);
    $('#qsum').textContent = items.length ? `${items.length} เพลง ${tot >= 3600 ? Math.floor(tot / 3600) + ' ชม. ' : ''}${Math.round(tot % 3600 / 60)} นาที` : '';
    ql.innerHTML = items.map(([q, s]) => `<li data-k="${q.k}" class="${q.k === S.cur ? 'on' : ''}"><span class="grip" title="ลากเพื่อเรียงลำดับ">${ic('grip')}</span><button class="pick" title="เล่นเพลงนี้"${q.k === S.cur ? ' aria-current="true"' : ''}>${thumb(s)}<span class="t"><b>${esc(s.title)}</b><span>${s.sec ? mmss(s.sec) + ' ' : ''}${esc(s.by)}</span></span></button><span class="act"><button class="mv" data-a="up" aria-label="เลื่อนขึ้น">${ic('up')}</button><button class="mv" data-a="down" aria-label="เลื่อนลง">${ic('down')}</button><button data-a="del" aria-label="เอาออกจากคิว">${ic('x')}</button></span></li>`).join('') || '<li class="empty">ยังไม่มีเพลงในคิว<br>กดปุ่มบวกที่เพลงในคลัง หรือกด “เล่นทั้งธีม”</li>';
  }
  const snap = () => ({ queue: S.queue.map(q => ({ ...q })), cur: S.cur });
  const undo = b => () => { S.queue = b.queue; if (!S.queue.some(q => q.k === S.cur)) S.cur = b.cur; save(); paintQ(); paintCards(); paintBar(); };
  ql.onclick = e => {
    const li = e.target.closest('li[data-k]'); if (!li) return; const k = li.dataset.k, i = S.queue.findIndex(q => q.k === k), a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'del') { const b = snap(), s = song(S.queue[i].id); if (k === S.cur) { const nx = S.queue[i + 1] || S.queue[i - 1]; S.queue.splice(i, 1); if (started && nx) start(nx.k, { play: playing }); else { S.cur = nx?.k ?? null; if (!nx && started) { out('clear'); started = false; playing = false; if (remote) mirror(null); } } } else S.queue.splice(i, 1); save(); paintQ(); paintBar(); paintCards(); return toast(`เอา “${s.title}” ออกจากคิวแล้ว`, undo(b)); }
    if (a) { const j = a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= S.queue.length) return; [S.queue[i], S.queue[j]] = [S.queue[j], S.queue[i]]; save(); const top = ql.scrollTop; paintQ(); ql.scrollTop = top; const el = ql.querySelector(`[data-k="${k}"] [data-a=${a}]`); if (!e.detail) el?.focus({ preventScroll: true }); el?.closest('li').scrollIntoView({ block: 'nearest' }); return; }
    if (e.target.closest('.pick')) { local.unlock(); if (k === S.cur && started) toggle(); else start(k); }
  };
  ql.addEventListener('pointerdown', e => {            // ลากเรียงลำดับ ใช้ได้ทั้งเมาส์และนิ้ว
    const g = e.target.closest('.grip'); if (!g) return; e.preventDefault(); const li = g.closest('li'); g.setPointerCapture(e.pointerId); li.classList.add('drag'); let y0 = e.clientY, y = y0, raf;
    const place = () => { li.style.transform = ''; const base = li.getBoundingClientRect(); let dy = y - y0; li.style.transform = `translateY(${dy}px)`;
      const up = li.previousElementSibling, dn = li.nextElementSibling, mid = base.top + base.height / 2 + dy; if (up && mid < up.getBoundingClientRect().top + up.offsetHeight / 2) { y0 -= up.offsetHeight; ql.insertBefore(li, up); li.style.transform = `translateY(${y - y0}px)`; } else if (dn && mid > dn.getBoundingClientRect().top + dn.offsetHeight / 2) { y0 += dn.offsetHeight; ql.insertBefore(dn, li); li.style.transform = `translateY(${y - y0}px)`; } };
    const auto = () => { const r = ql.getBoundingClientRect(), v = y < r.top + 40 ? -9 : y > r.bottom - 40 ? 9 : 0; if (v) { const b = ql.scrollTop; ql.scrollTop += v; y0 -= ql.scrollTop - b; place(); } raf = requestAnimationFrame(auto); }; raf = requestAnimationFrame(auto);
    const mv = e => { y = e.clientY; place(); }, end = () => { cancelAnimationFrame(raf); g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', end); g.removeEventListener('pointercancel', end); const ks = $$('#qlist li[data-k]').map(x => x.dataset.k); S.queue.sort((a, b) => ks.indexOf(a.k) - ks.indexOf(b.k)); save(); const t = ql.scrollTop; paintQ(); ql.scrollTop = t; };
    g.addEventListener('pointermove', mv); g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  });
  const enqueue = ids => { const add = ids.map(id => ({ k: uid(), id })); S.queue.push(...add); if (!S.cur) S.cur = add[0]?.k; save(); paintQ(); paintBar(); paintCards(); return add; };
  function replace(ids, name) { const b = snap(); S.queue = ids.map(id => ({ k: uid(), id })); S.cur = S.queue[0]?.k ?? null; local.unlock(); start(S.cur); paintCards(); ql.scrollTop = 0; toast(`เปลี่ยนคิวเป็น “${name}” แล้ว`, undo(b)); }
  const loopBtn = () => $('#q-loop').setAttribute('aria-pressed', S.loop); $('#q-loop').onclick = () => { S.loop = !S.loop; loopBtn(); save(); toast(S.loop ? 'เล่นจบคิวแล้วเริ่มใหม่' : 'เล่นจบคิวแล้วหยุด'); }; loopBtn();
  $('#q-shuf').onclick = () => { if (S.queue.length < 2) return; const b = snap(), c = started ? item() : null, r = S.queue.filter(q => q !== c); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } S.queue = c ? [c, ...r] : r; if (!c) S.cur = S.queue[0].k; save(); paintQ(); paintBar(); ql.scrollTop = 0; toast('สลับลำดับแล้ว', undo(b)); };
  $('#q-clear').onclick = () => { if (!S.queue.length) return; const b = snap(); S.queue = []; S.cur = null; out('clear'); started = false; playing = false; if (remote) mirror(null); save(); look(); paintQ(); paintBar(); paintCards(); toast('ล้างคิวแล้ว', undo(b)); };

  /* ================= คลังเพลง ================= */
  $('#themes').innerHTML = THEMES.map(t => `<button data-t="${t.id}" style="background-image:url(${art[t.id]})"><b>${t.name}</b></button>`).join('');
  $('#themes').onclick = e => { const t = e.target.closest('[data-t]')?.dataset.t; if (t) { S.theme = t; save(); skin(); look(); paintCards(); } };
  function skin() { document.body.dataset.look = S.theme; $$('#themes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === S.theme)); document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--bg').trim(); }
  const KINDS = [['all', 'ทั้งหมด'], ['yt', 'YouTube'], ['tune', 'เพลงบรรเลง'], ['mine', 'เพิ่มเอง']];
  $('#kinds').innerHTML = KINDS.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join(''); $('#kinds').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { S.kind = k; save(); paintCards(); } };
  $('#f-find').oninput = () => paintCards();
  function shown() { const f = $('#f-find').value.trim().toLowerCase(); return all().filter(s => (f ? (s.title + ' ' + (s.by || '')).toLowerCase().includes(f) : S.kind === 'mine' || s.themes.includes(S.theme)) && (S.kind === 'all' || (S.kind === 'mine' ? !BASE.has(s.id) : S.kind === 'tune' ? s.kind === 'tune' || s.themes.includes('inst') : s.kind === S.kind))).sort((a, b) => f ? 0 : (b.themes[0] === S.theme) - (a.themes[0] === S.theme)); }
  function paintCards() {
    const l = shown(), f = $('#f-find').value.trim(), inQ = new Set(S.queue.map(q => q.id)), mine = S.kind === 'mine' && !f; $$('#kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.kind));
    $('#h-lib').textContent = f ? 'ผลการค้นหา' : mine ? 'เพลงที่เพิ่มเอง' : 'คลังเพลง' + TH[S.theme].name.replace('เพลง', ''); $('#l-all').hidden = $('#l-append').hidden = !l.length || !!f; $('#l-all').textContent = mine ? 'เล่นทั้งหมด' : 'เล่นทั้งธีม'; $('#l-append').textContent = mine ? 'ต่อท้ายคิวทั้งหมด' : 'ต่อท้ายคิวทั้งธีม';
    const none = f ? `ไม่พบ “${esc(f)}” ในคลัง<br><button class="big" id="n-add" style="margin-top:12px">${ic('search')}ค้นหาใน YouTube แล้วเพิ่มเอง</button>` : mine ? 'ยังไม่ได้เพิ่มเพลงเอง กด “เพิ่มเพลงจาก YouTube” ได้เลย' : 'ไม่มีเพลงชนิดนี้ในธีม';
    $('#cards').innerHTML = l.map(s => `<li data-id="${esc(s.id)}"><button class="cv" data-a="play" aria-label="เล่น ${esc(s.title)} ตอนนี้">${thumb(s)}${ic('play')}</button><div class="t"><b>${esc(s.title)}</b><span>${esc(s.by)}</span><span class="k">${s.kind === 'yt' ? (s.themes.includes('inst') ? 'YouTube บรรเลง' : 'YouTube') : s.fresh ? 'บรรเลง แต่งใหม่' : 'บรรเลง'}${s.sec ? ' ' + mmss(s.sec) : ''}</span></div><div class="act"><button class="add" data-a="add" aria-label="เพิ่ม ${esc(s.title)} ลงคิว" title="เพิ่มลงคิว">${ic(inQ.has(s.id) ? 'check' : 'plus')}</button><button class="ed" data-a="edit" aria-label="แก้ไข ${esc(s.title)}" title="แก้ไข">${ic('edit')}</button></div></li>`).join('') || `<li class="none">${none}</li>`;
    $('#n-add')?.addEventListener('click', () => openAdd(f)); const h = S.hidden.length; $('#libnote').innerHTML = h ? `เอาออกจากคลังไว้ ${h} เพลง <button type="button" id="l-back">นำกลับมาทั้งหมด</button>` : ''; $('#l-back')?.addEventListener('click', () => { S.hidden = []; save(); paintCards(); });
  }
  $('#cards').onclick = e => {
    const id = e.target.closest('li')?.dataset.id, a = e.target.closest('[data-a]')?.dataset.a; if (!id || !a) return; const s = song(id);
    if (a === 'add') { enqueue([id]); toast(`เพิ่ม “${s.title}” ต่อท้ายคิวแล้ว`); if (!e.detail) $(`#cards [data-id="${CSS.escape(id)}"] .add`)?.focus({ preventScroll: true }); }
    if (a === 'play') { local.unlock(); const have = S.queue.find(q => q.id === id); if (have) return start(have.k); const i = S.queue.findIndex(q => q.k === S.cur), q = { k: uid(), id }; S.queue.splice(started ? i + 1 : Math.max(0, i), 0, q); start(q.k); paintCards(); }
    if (a === 'edit') openEdit(id);
  };
  $('#l-all').onclick = () => replace(shown().map(s => s.id), S.kind === 'mine' ? 'เพลงที่เพิ่มเอง' : TH[S.theme].name); $('#l-append').onclick = () => { const l = shown(); enqueue(l.map(s => s.id)); toast(`ต่อท้ายคิวแล้ว ${l.length} เพลง`); };

  const checks = (el, on) => { el.querySelectorAll('label').forEach(x => x.remove()); el.insertAdjacentHTML('beforeend', THEMES.map(t => `<label><input type="checkbox" value="${t.id}"${on.includes(t.id) ? ' checked' : ''}>${t.name}</label>`).join('')); };
  const picked = el => [...el.querySelectorAll('input:checked')].map(i => i.value);
  let editing; function openEdit(id) { editing = id; const s = song(id); $('#e-title').value = s.title; $('#e-by').value = s.by || ''; checks($('#e-themes'), s.themes); $('#d-edit').returnValue = ''; $('#d-edit').showModal(); }
  $('#d-edit').onclose = e => {
    const r = e.target.returnValue, id = editing, s = song(id); if (!s) return;
    if (r === 'ok') { const v = { title: $('#e-title').value.trim() || s.title, by: $('#e-by').value.trim(), themes: picked($('#e-themes')) }; if (!v.themes.length) v.themes = s.themes; const c = S.custom.find(c => c.id === id); if (c) Object.assign(c, v); else S.edits[id] = v; save(); paintCards(); paintQ(); if (started && curSong()?.id === id) { look(); if (!remote) local.title(song(id)); } }
    if (r === 'del') { const b = { c: S.custom.slice(), h: S.hidden.slice(), q: snap() }; if (BASE.has(id)) S.hidden.push(id); else S.custom = S.custom.filter(c => c.id !== id || (started && curSong()?.id === id)); if (!BASE.has(id)) S.queue = S.queue.filter(q => q.id !== id || q.k === S.cur); save(); paintCards(); paintQ(); toast(`เอา “${s.title}” ออกจากคลังแล้ว`, () => { S.custom = b.c; S.hidden = b.h; undo(b.q)(); }); }
  };

  /* ================= เพิ่มจาก YouTube ================= */
  const vidOf = t => { const m = t.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live|v)\/)([\w-]{11})(?![\w-])/) || t.match(/^([\w-]{11})$/); return m?.[1]; }, listOf = t => t.match(/[?&]list=((?:PL|UU|OL|FL|RDCLAK)[\w-]{10,})/)?.[1];
  async function meta(vid) {
    const u = encodeURIComponent('https://www.youtube.com/watch?v=' + vid);
    try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + u); if (r.ok) { const j = await r.json(); return { title: j.title, by: j.author_name }; } if (r.status === 401 || r.status === 403) return { bad: 'เจ้าของไม่อนุญาตให้เล่นนอก YouTube ลองหาคลิปอื่นของเพลงนี้' }; if (r.status === 404 || r.status === 400) return { bad: 'ไม่พบวิดีโอนี้ หรือถูกตั้งเป็นส่วนตัว' }; } catch { }
    try { const j = await fetch('https://noembed.com/embed?url=' + u).then(r => r.json()); if (j.title) return { title: j.title, by: j.author_name }; } catch { } return {};
  }
  async function playlist(list) {
    await Stage.ytApi(); const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-900px;top:0;width:320px;height:200px'; box.innerHTML = '<div></div>'; document.body.append(box);
    try { const p = await new Promise((ok, no) => { const p = new YT.Player(box.firstChild, { width: 320, height: 200, events: { onReady: () => ok(p) } }); setTimeout(() => no(new Error('slow')), 9000); }); p.cuePlaylist({ listType: 'playlist', list }); for (let i = 0; i < 25; i++) { await new Promise(r => setTimeout(r, 300)); const l = p.getPlaylist(); if (l?.length) { p.destroy(); return l; } } p.destroy(); return []; } finally { box.remove(); }
  }
  let found = [], run = 0, addT;
  function openAdd(q = '') { found = []; run++; $('#a-url').value = ''; $('#a-find').value = q; findLink(); checks($('#a-themes'), [S.theme]); paintFound(); $('#d-add').returnValue = ''; $('#d-add').showModal(); (q ? $('#a-go') : $('#a-url')).focus(); }
  const findLink = () => { const q = $('#a-find').value.trim(); $('#a-go').href = 'https://www.youtube.com/' + (q ? 'results?search_query=' + encodeURIComponent(q) : ''); };
  $('#b-add').onclick = () => openAdd(); $('#a-find').oninput = findLink; $('#a-find').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#a-go').click(); } };
  $('#a-url').oninput = () => { clearTimeout(addT); addT = setTimeout(readLinks, 350); };
  async function readLinks() {
    const my = ++run, keep = Object.fromEntries(found.map(f => [f.vid, f])), rows = []; const words = $('#a-url').value.split(/[\s,]+/).filter(Boolean);
    for (const w of words) { const l = listOf(w), v = vidOf(w); if (l && !v) rows.push({ list: l }); else if (v) { if (!rows.some(r => r.vid === v)) rows.push(keep[v] || { vid: v }); if (l && /playlist/.test(w)) rows.push({ list: l }); } }
    found = rows.filter(r => r.vid); note = words.length && !rows.length ? 'ยังไม่พบลิงก์ YouTube ในข้อความที่วาง' : rows.some(r => r.list) ? 'กำลังอ่านเพลย์ลิสต์…' : ''; paintFound();
    for (const r of rows.filter(r => r.list)) { let ids = []; try { ids = await playlist(r.list); } catch { } if (my !== run) return; ids.slice(0, 100).forEach(v => { if (!found.some(f => f.vid === v)) found.push({ vid: v }); }); note = ids.length ? (ids.length > 100 ? `เพลย์ลิสต์มี ${ids.length} เพลง นำมา 100 เพลงแรก` : '') : 'อ่านเพลย์ลิสต์ไม่ได้ ต้องเป็นเพลย์ลิสต์สาธารณะหรือไม่อยู่ในรายการ'; paintFound(); }
    const todo = found.filter(f => !f.done); await Promise.all(Array.from({ length: 6 }, async () => { let f; while ((f = todo.shift())) { const m = await meta(f.vid); if (my !== run) return; f.done = true; f.title ||= m.title || ''; f.by = m.by || ''; f.bad = m.bad; paintFound(); } }));
  }
  let note = '';
  function paintFound() {
    const ok = found.filter(f => !f.bad), foc = document.activeElement?.dataset?.v; const b = $('#a-ok'); b.disabled = !ok.length || found.some(f => !f.done); b.textContent = ok.length > 1 ? `เพิ่ม ${ok.length} เพลง` : 'เพิ่มเพลง';
    if (foc) return; $('#a-list').innerHTML = (note ? `<li style="display:block"><span>${esc(note)}</span></li>` : '') + found.map(f => `<li><span class="art">${HOSTED ? '' : `<img alt="" src="https://i.ytimg.com/vi/${esc(f.vid)}/mqdefault.jpg" onerror="this.remove()">`}</span><div>${f.bad ? `<span class="bad">${esc(f.bad)}</span>` : f.done ? `<input data-v="${esc(f.vid)}" value="${esc(f.title)}" placeholder="ตั้งชื่อเพลง" aria-label="ชื่อเพลง"><span>${esc(f.by)}${song('y:' + f.vid) ? ' มีในคลังแล้ว' : ''}</span>` : '<span>กำลังอ่านชื่อเพลง…</span>'}</div></li>`).join('');
  }
  $('#a-list').oninput = e => { const f = found.find(f => f.vid === e.target.dataset.v); if (f) f.title = e.target.value; };
  $('#d-add').onclose = e => {
    run++; if (e.target.returnValue !== 'ok') return; const th = picked($('#a-themes')), list = found.filter(f => !f.bad); if (!th.length) th.push(S.theme);
    const ids = list.map(f => { const id = 'y:' + f.vid; S.hidden = S.hidden.filter(h => h !== id); if (!song(id)) S.custom.unshift({ id, kind: 'yt', vid: f.vid, title: (f.title || '').trim() || 'เพลงจาก YouTube', by: f.by || '', sec: 0, themes: th }); return id; });
    if ($('#a-q').checked) enqueue(ids); $('#f-find').value = ''; if (!th.includes(S.theme)) { S.theme = th[0]; skin(); } if (S.kind === 'tune') S.kind = 'all'; save(); paintCards(); toast(`เพิ่มแล้ว ${ids.length} เพลง${$('#a-q').checked ? ' และต่อท้ายคิวให้แล้ว' : ''}`);
  };

  /* ================= ลิสต์ที่บันทึก และย้ายเครื่อง ================= */
  function paintLists() { $('#s-list').innerHTML = S.lists.map(l => { const n = l.items.filter(song); return `<li data-l="${l.id}"><div><b>${esc(l.name)}</b><span>${n.length} เพลง ${Math.round(n.reduce((a, i) => a + (song(i).sec || 0), 0) / 60)} นาที</span></div><button type="button" data-a="open">เปิดแทนคิว</button><button type="button" data-a="add">ต่อท้ายคิว</button><button type="button" data-a="del" aria-label="ลบลิสต์ ${esc(l.name)}">${ic('trash')}</button></li>`; }).join('') || '<li><span>ยังไม่มีลิสต์ที่บันทึก ลองแยกเป็นช่วงของงาน เช่น ต้อนรับ กินข้าว เต้นรำ</span></li>'; }
  $('#q-lists').onclick = () => { paintLists(); $('#s-name').value = ''; $('#d-lists').showModal(); };
  const saveList = () => { if (!S.queue.length) return toast('คิวว่างอยู่ ยังไม่มีอะไรให้บันทึก'); const name = $('#s-name').value.trim() || 'ลิสต์ ' + (S.lists.length + 1), old = S.lists.find(l => l.name === name), items = S.queue.map(q => q.id); if (old) old.items = items; else S.lists.push({ id: uid(), name, items }); $('#s-name').value = ''; save(); paintLists(); toast(old ? `บันทึกทับ “${name}” แล้ว` : `บันทึก “${name}” แล้ว`); };
  $('#s-save').onclick = saveList; $('#s-name').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); saveList(); } };
  $('#s-list').onclick = e => { const l = S.lists.find(l => l.id === e.target.closest('li')?.dataset.l), a = e.target.closest('[data-a]')?.dataset.a; if (!l || !a) return; const ids = l.items.filter(song); if (a === 'del') { const b = S.lists.slice(); S.lists = S.lists.filter(x => x !== l); save(); paintLists(); return toast(`ลบ “${l.name}” แล้ว`, () => { S.lists = b; save(); paintLists(); }); } $('#d-lists').close(); if (a === 'open') replace(ids, l.name); else { enqueue(ids); toast(`ต่อท้ายคิวแล้ว ${ids.length} เพลง`); } };

  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pipe = async (u8, st) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(st)).arrayBuffer());
  async function pack() { const d = { c: S.custom, e: S.edits, h: S.hidden, q: S.queue.map(q => q.id), l: S.lists.map(l => [l.name, l.items]), m: S.msgs, s: S.sub, sc: S.scene, f: S.frame, t: S.theme, lo: S.loop }, u = new TextEncoder().encode(JSON.stringify(d)); try { return 'P1' + b64(await pipe(u, new CompressionStream('deflate-raw'))); } catch { return 'P0' + b64(u); } }
  async function unpack(t) {
    const m = t.replace(/\s+/g, '').match(/P([01])([\w-]{8,})$/); if (!m) throw 0; let u = un64(m[2]); if (m[1] === '1') u = await pipe(u, new DecompressionStream('deflate-raw')); const d = JSON.parse(new TextDecoder().decode(u)); if (!Array.isArray(d.q)) throw 0;
    const okT = t => Array.isArray(t) ? t.filter(x => TH[x]) : [], str = (s, n = 200) => String(s ?? '').slice(0, n);
    d.c = (d.c || []).filter(c => /^[\w-]{11}$/.test(c.vid)).map(c => ({ id: 'y:' + c.vid, kind: 'yt', vid: c.vid, title: str(c.title), by: str(c.by), sec: +c.sec || 0, themes: okT(c.themes).length ? okT(c.themes) : ['newyear'] }));
    d.e = Object.fromEntries(Object.entries(d.e || {}).filter(([k, v]) => BASE.has(k) && okT(v.themes).length).map(([k, v]) => [k, { title: str(v.title), by: str(v.by), themes: okT(v.themes) }])); return d;
  }
  function take(d) {
    for (const c of d.c) if (!song(c.id)) S.custom.push(c); Object.assign(S.edits, d.e); S.hidden = (d.h || []).filter(h => BASE.has(h)); (d.l || []).forEach(([n, i]) => { if (!Array.isArray(i)) return; const it = i.filter(song), o = S.lists.find(l => l.name === n); if (o) o.items = it; else S.lists.push({ id: uid(), name: String(n).slice(0, 60), items: it }); });
    for (const k in d.m || {}) if (TH[k]) S.msgs[k] = String(d.m[k]).slice(0, 60); S.sub = String(d.s ?? S.sub).slice(0, 80); if (d.sc === 'auto' || TH[d.sc]) S.scene = d.sc; if (['0', '1'].includes(d.f)) S.frame = d.f; if (TH[d.t]) S.theme = d.t; if (typeof d.lo === 'boolean') S.loop = d.lo;
    out('clear'); started = false; playing = false; S.queue = d.q.filter(song).map(id => ({ k: uid(), id })); S.cur = S.queue[0]?.k ?? null; $('#f-scene').value = S.scene; $('#f-frame').value = S.frame; $('#f-sub').value = S.sub; store.set(S); skin(); look(); loopBtn(); paintQ(); paintBar(); paintCards(); toast(`นำเข้าแล้ว ${S.queue.length} เพลงในคิว`);
  }
  const copy = async (t, done) => { try { await navigator.clipboard.writeText(t); toast(done); } catch { $('#x-out').focus(); $('#x-out').select(); toast('คัดลอกอัตโนมัติไม่ได้ กรุณากดคัดลอกจากช่องรหัส'); } };
  $('#q-send').onclick = async () => { $('#x-in').value = ''; $('#x-out').value = await pack(); $('#x-link').hidden = HOSTED; $('#d-send').showModal(); };
  $('#x-link').onclick = () => copy(location.origin + location.pathname + '#set=' + $('#x-out').value, 'คัดลอกลิงก์แล้ว ส่งไปเปิดที่อีกเครื่องได้เลย'); $('#x-code').onclick = () => copy($('#x-out').value, 'คัดลอกรหัสแล้ว');
  $('#x-take').onclick = async () => { try { const d = await unpack($('#x-in').value); $('#d-send').close(); const old = JSON.stringify(S); take(d); toast(`นำเข้าแล้ว ${S.queue.length} เพลงในคิว`, () => { Object.assign(S, JSON.parse(old)); store.set(S); location.reload(); }); } catch { toast('อ่านรหัสไม่ได้ กรุณาคัดลอกมาให้ครบทั้งข้อความ'); } };

  $$('dialog').forEach(d => d.addEventListener('click', e => { const b = e.target.closest('[data-close]'); if (b) d.close(b.dataset.close || 'no'); else if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close('no'); } }));
  // คลิกด้วยเมาส์แล้วคืนโฟกัส เพื่อให้ปุ่ม Space และรีโมตพรีเซนต์คุมเพลงได้ทันที
  addEventListener('click', e => { if (e.detail && e.target.closest?.('button') && !e.target.closest('dialog')) document.activeElement?.blur?.(); });
  let toastT; function toast(t, back) { const el = $('#toast'), [s, b] = el.children; s.textContent = t; b.hidden = !back; b.onclick = () => { el.hidden = true; back(); }; const host = $$('dialog[open]').pop() || document.fullscreenElement || document.body; if (el.parentNode !== host) host.append(el); el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; document.body.append(el); }, back ? 7000 : 3600); }

  skin(); look(); paintQ(); paintCards(); paintBar();
  if (location.hash.startsWith('#set=')) { const h = location.hash.slice(5); history.replaceState(null, '', location.pathname + location.search); unpack(h).then(d => { if (!store.get()) return take(d); $('#x-in').value = h; pack().then(p => { $('#x-out').value = p; $('#x-link').hidden = HOSTED; $('#d-send').showModal(); toast('มีลิสต์จากเครื่องอื่นส่งมา กด “นำเข้า” เพื่อใช้แทนของเครื่องนี้'); }); }).catch(() => toast('ลิงก์ลิสต์ไม่ครบ กรุณาคัดลอกใหม่จากเครื่องเดิม')); }
  if (!HOSTED) setTimeout(() => Stage.ytApi().catch(() => { }), 800);
  window.PARTY = { S, local, song };
})();
