(() => {
  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls || ''; e.textContent = text || ''; return e; };
  window.cube = (id, av) => {
    let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360;
    const c = make('div', 'cube'), set = (k, v) => c.style.setProperty(k, v);
    set('--skin', av?.skin || '#e0ac7e'); set('--hair', av?.hair || `hsl(${h},45%,28%)`); set('--shirt', av?.shirt || `hsl(${h},60%,50%)`);
    ['front', 'back', 'left', 'right', 'top'].forEach(f => c.append(make('i', f)));
    const w = make('div', 'avatar'); const b = make('b', 'body'); b.style.background = av?.shirt || `hsl(${h},60%,50%)`; w.append(c, b); return w;
  };
  window.flame = n => make('span', 'flame', String(n));
  window.alert = msg => { const t = make('div', 'toast', msg); t.setAttribute('role', 'alert'); document.body.append(t); setTimeout(() => t.remove(), 4500); };
  /* From Uiverse.io by abdulla_5145 - https://uiverse.io/abdulla_5145/pretty-squid-19
     MIT License, Copyright (c) abdulla_5145 (Abdulla Khaleel) */
  if (!sessionStorage.getItem('seen')) {
    const l = make('div', 'ofl-screen');
    l.innerHTML = '<div class="ofl-loader"><div class="ofl-bounce"><div class="ofl-cube">' + ['top', 'bottom', 'front', 'back', 'left', 'right'].map(f => `<div class="ofl-face ofl-${f}"></div>`).join('') + '</div></div><div class="ofl-shadow"></div><div class="ofl-bar">' + '<span></span>'.repeat(10) + '</div><p class="ofl-text">Loading...</p></div>';
    document.body.append(l);
    setTimeout(() => { l.querySelector('p').textContent = 'Tap to enter'; l.onclick = () => { sessionStorage.setItem('seen', 1); l.remove(); }; }, 2500);
  }
  let audio, next = 0, i = 0;
  const tone = (midi, at, len, vol) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .05); g.gain.exponentialRampToValueAtTime(.001, at + len);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + len);
  };
  const canon = [[50, 62, 66, 69, 78], [45, 61, 64, 69, 76], [47, 62, 66, 71, 74], [42, 61, 66, 69, 73], [43, 59, 62, 67, 71], [38, 57, 62, 66, 69], [43, 59, 62, 67, 71], [45, 61, 64, 69, 73]];
  function begin() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!audio) {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      audio = new AC();
      setInterval(() => {
        if (audio.state !== 'running' || audio.currentTime < next) return;
        const [bass, a, b, c, top] = canon[i++ % 8], t = audio.currentTime + .05; next = t + 1.95;
        tone(bass, t, 2.2, .14); tone(top, t, 2.2, .09); [a, b, c, b].forEach((n, j) => tone(n, t + j * .5, .9, .08));
      }, 100);
    }
    audio.resume();
  }
  ['click', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, begin, true));
  begin();

  (async () => {
    const { data: { user } } = await db.auth.getUser(); if (!user) return;
    const { data: me } = await db.from('profiles').select().eq('id', user.id).single(); if (!me) return;
    window.myAvatar = user.user_metadata.avatar; window.myId = user.id;
    const dots = make('button', 'dots', '⋮'), side = make('aside', 'side'); dots.setAttribute('aria-label', 'Menu'); side.hidden = true; document.body.append(dots, side);
    const link = (t, href) => { const a = make('a', '', t); a.href = href; return a; };
    dots.onclick = async () => {
      side.hidden = !side.hidden; if (side.hidden) return;
      side.replaceChildren(make('h2', '', me.display_name), link('Home', me.role + '.html'), link('World map', 'globe.html'));
      let av = { skin: '#e0ac7e', hair: '#4a2b1a', shirt: '#2f9e8f', ...window.myAvatar };
      const view = make('div'), draw = () => view.replaceChildren(cube(user.id, av)); draw(); side.append(make('h2', '', 'My avatar'), view);
      Object.keys(av).forEach(k => { const l = make('label', '', k + ' '), i = make('input'); i.type = 'color'; i.value = av[k]; i.oninput = () => { av[k] = i.value; draw(); }; l.append(i); side.append(l); });
      const save = make('button', '', 'Save avatar'); save.onclick = async () => { const { error } = await db.auth.updateUser({ data: { avatar: av } }); if (error) return alert(error.message); window.myAvatar = av; alert('Avatar saved'); setTimeout(() => location.reload(), 800); }; side.append(save);
      if (me.role === 'child') {
        const [{ data: f }, { data: p }] = await Promise.all([db.from('friendships').select().eq('status', 'active'), db.from('profiles').select()]);
        side.append(make('h2', '', 'Friends'));
        (f || []).forEach(x => { const id = x.child_a_id === me.id ? x.child_b_id : x.child_a_id, row = make('div', 'row'); row.append(cube(id), make('span', '', p?.find(y => y.id === id)?.display_name || 'Friend')); if (x.streak_count >= 2 && Date.now() - new Date(x.last_meetup_date) < 1728e5) row.append(flame(x.streak_count)); side.append(row); });
      }
      const how = make('details'); how.append(make('summary', '', 'How it works'), make('p', '', 'Parents link children and approve friends by invite code. Tap “I’m free”, plan a meetup, get both parents’ approval, then both tap “I’m here”. Meet two days in a row to light a flame.'));
      const out = make('button', '', 'Sign out'); out.onclick = async () => { await db.auth.signOut(); location.replace('index.html'); }; side.append(how, out);
    };
  })().catch(() => {});
})();

/* Adventure layer: dashboard, dock, quick tools and safety touches */
(() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls || ''; e.textContent = text || ''; return e; };
  const style = el('style'); style.textContent = `
  body{padding-bottom:110px}
  h1{font-size:clamp(28px,7vw,44px);border-bottom:6px solid #66a04c}
  .card{animation:rise .5s both;border-radius:4px}
  @keyframes rise{from{opacity:0;transform:translateY(24px)}}
  .dock{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:6px;padding:8px;background:#241329ee;border:4px solid #8b5a7c;z-index:12;width:max-content;max-width:95vw}
  .dock a,.dock button{display:flex;flex-direction:column;align-items:center;min-width:64px;margin:0;padding:6px;font-size:12px;color:#fff;text-decoration:none;background:#4a2d52;border:0;box-shadow:none}
  .dock b{font-size:22px}.dock .on{background:#4f8a45}
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:12px 0}
  .stat{background:#241329e6;padding:10px;text-align:center;border-bottom:6px solid #ffc13b}.stat b{display:block;font-size:30px;color:#ffe2a8}
  .chips button{font-size:14px;min-height:38px;padding:6px 10px}
  .needs{outline:4px solid #ffc13b;outline-offset:2px}.needs:before{content:'❗ Needs your answer';color:#ffc13b}
  .sheet{position:fixed;inset:auto 10px 100px;max-width:480px;margin:auto;max-height:65vh;overflow:auto;background:#241329f7;border:4px solid #66a04c;padding:16px;z-index:25;animation:rise .3s}
  .bit{position:fixed;width:9px;height:9px;pointer-events:none;z-index:60;animation:fly .6s forwards}
  @keyframes fly{to{transform:translate(var(--x),var(--y)) rotate(200deg);opacity:0}}
  .offline{position:fixed;top:0;left:0;right:0;background:#c4472d;text-align:center;padding:6px;z-index:70}
  .mapfoot{bottom:100px!important}
  body:has(#map) .stats{display:none}`;
  document.head.append(style);

  // Plain-language errors
  const toast = window.alert;
  window.alert = m => toast(/load failed|failed to fetch/i.test(m) ? 'Cannot reach the server. Check the internet, that the Supabase project is not paused, and the address in app.js.' : /invalid login/i.test(m) ? 'Wrong username or secret code. New here? Use “New child” first.' : m);

  // Confirm destructive taps, and a small block burst on every button
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (!b.dataset.sure && /Revoke|Decline/.test(b.textContent)) {
      e.stopImmediatePropagation(); const old = b.textContent; b.dataset.sure = 1; b.textContent = 'Tap again to confirm';
      setTimeout(() => { delete b.dataset.sure; b.textContent = old; }, 3000); return;
    }
    for (let i = 0; i < 8; i++) {
      const p = el('i', 'bit'); p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${['#66a04c', '#8a5c38', '#ffc13b'][i % 3]};--x:${Math.cos(i) * 60}px;--y:${Math.sin(i) * 60}px`;
      document.body.append(p); setTimeout(() => p.remove(), 600);
    }
  }, true);

  const net = el('div', 'offline', 'You are offline'); const check = () => navigator.onLine ? net.remove() : document.body.append(net);
  addEventListener('online', check); addEventListener('offline', check); check();

  document.querySelectorAll('input[type=password]').forEach(i => { const b = el('button', '', '👁 Show'); b.type = 'button'; b.onclick = () => { i.type = i.type === 'password' ? 'text' : 'password'; }; i.after(b); });

  let sheet;
  function open(title, lines) {
    sheet?.remove(); sheet = el('div', 'sheet'); sheet.append(el('h2', '', title), ...lines.map(t => el('p', '', t)));
    const x = el('button', '', 'Close'); x.onclick = () => sheet.remove(); sheet.append(x); document.body.append(sheet);
  }
  const ideas = ['Build a cardboard fort', 'Play football', 'Draw a treasure map', 'Skip rope', 'Read and swap stories', 'Play a board game', 'Plant a seed together'];

  // Quick picks on the child's meetup form
  const place = document.querySelector('#pl'), time = document.querySelector('#at');
  if (place && time) {
    const row = el('div', 'chips');
    const chip = (t, fn) => { const b = el('button', '', t); b.onclick = fn; row.append(b); };
    ['School field', 'Library', 'Community park'].forEach(t => chip('📍 ' + t, () => { place.value = t; }));
    [['In 1 hour', 1], ['Tomorrow', 24]].forEach(([t, h]) => chip('⏰ ' + t, () => { const d = new Date(Date.now() + h * 36e5); time.value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); }));
    chip('🎲 Play idea', () => open('Try this', [ideas[Math.random() * ideas.length | 0], 'Ask a grown-up which place is safe.']));
    place.after(row);
  }

  (async () => {
    const { data: { user } } = await db.auth.getUser(); if (!user) return;
    const { data: me } = await db.from('profiles').select().eq('id', user.id).single(); if (!me) return;
    const dock = el('nav', 'dock'); dock.style.display = 'flex';
    const item = (icon, text, href, fn) => { const a = el(href ? 'a' : 'button'); if (href) a.href = href; if (href && location.pathname.endsWith(href)) a.className = 'on'; a.onclick = fn; a.append(el('b', '', icon), el('span', '', text)); dock.append(a); };
    item('🏠', 'Home', me.role + '.html'); item('🗺️', 'Map', 'globe.html');
    item('🎲', 'Ideas', null, () => open('Offline play ideas', ideas));
    item('🛡️', 'Safety', null, () => open('Stay safe', ['Only add children your family knows.', 'Meet in a public place with a trusted adult nearby.', 'Never share your home address or secret code.', 'You can always say “not now” or change your mind.', 'If something feels wrong, tell a grown-up straight away.']));
    item('☰', 'Menu', null, () => document.querySelector('.dots')?.click());
    document.body.append(dock);

    const h1 = document.querySelector('h1'); if (!h1) return;
    const hour = new Date().getHours(), hello = el('p', '', `${hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}, ${me.display_name}!`), stats = el('div', 'stats');
    h1.after(hello, stats);
    const refresh = async () => {
      const [f, m, a] = (await Promise.all(['friendships', 'meetups', 'availability'].map(t => db.from(t).select()))).map(r => r.data || []);
      const own = a.find(x => x.child_id === me.id), left = own?.is_free ? Math.ceil((new Date(own.expires_at) - Date.now()) / 6e4) : 0;
      const best = Math.max(0, ...f.filter(x => x.status === 'active' && Date.now() - new Date(x.last_meetup_date) < 1728e5).map(x => x.streak_count));
      const card = (value, label) => { const d = el('div', 'stat'); d.append(el('b', '', String(value)), el('span', '', label)); return d; };
      stats.replaceChildren(
        card(f.filter(x => x.status === 'active').length, '🤝 Friends'),
        card(m.filter(x => x.status === 'approved').length, '📅 Plans ready'),
        card(m.filter(x => x.status === 'pending_parents').length, '⏳ Waiting'),
        me.role === 'child' ? card(left > 0 ? left + 'm' : 'Off', '🟢 Free time left') : card(f.filter(x => x.status === 'pending').length, '✉️ Requests'),
        card(best, '🔥 Best flame'));
    };
    refresh(); setInterval(refresh, 30000);
  })().catch(() => {});

  // Highlight parent cards that have an Approve button
  const main = document.querySelector('main');
  if (main) new MutationObserver(() => main.querySelectorAll('.card').forEach(c => c.classList.toggle('needs', [...c.querySelectorAll('button')].some(b => b.textContent.startsWith('Approve'))))).observe(main, { childList: true });
})();
