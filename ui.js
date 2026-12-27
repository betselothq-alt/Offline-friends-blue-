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
  if (!sessionStorage.getItem('seen')) {
    const l = make('div', 'loader'), k = make('div', 'cube grass'); ['front', 'back', 'left', 'right', 'top'].forEach(f => k.append(make('i', f)));
    l.append(k, make('p', '', 'Building your world…'), make('div', 'bar')); document.body.append(l);
    setTimeout(() => { l.remove(); sessionStorage.setItem('seen', 1); }, 2200);
  }
  let audio, timer;
  const tone = (midi, at, len, vol) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .05); g.gain.exponentialRampToValueAtTime(.001, at + len);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + len);
  };
  const canon = [[50, 62, 66, 69, 78], [45, 61, 64, 69, 76], [47, 62, 66, 71, 74], [42, 61, 66, 69, 73], [43, 59, 62, 67, 71], [38, 57, 62, 66, 69], [43, 59, 62, 67, 71], [45, 61, 64, 69, 73]];
  function play() {
    if (timer) return; audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); let i = 0;
    const bar = () => { const [bass, a, b, c, top] = canon[i++ % 8], t = audio.currentTime + .1; tone(bass, t, 2.2, .07); tone(top, t, 2.2, .04); [a, b, c, b].forEach((n, j) => tone(n, t + j * .5, .9, .035)); };
    bar(); timer = setInterval(bar, 2000);
  }
  const stop = () => { clearInterval(timer); timer = null; audio?.suspend(); };
  const music = make('button', 'music', '♪ Music'); document.body.append(music);
  music.onclick = () => { const on = !timer; localStorage.setItem('music', on ? '1' : ''); on ? play() : stop(); };
  document.addEventListener('pointerdown', e => { if (e.target !== music && localStorage.getItem('music')) play(); }, { once: true });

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
