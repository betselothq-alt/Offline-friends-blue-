const URL_ = 'https://obggcyygezksmlmidvua.supabase.co', KEY = 'sb_publishable_G-Iy1cABfNttPS6ZCua4ww_Rykcv3Xm'; // never the service_role or secret key
const KID_DOMAIN = 'kids.offlinefriends.invalid';
const db = supabase.createClient(URL_, KEY);
const $ = s => document.querySelector(s);
function el(tag, text, click) { const e = document.createElement(tag); e.textContent = text || ''; if (click) e.onclick = click; return e; }
async function run(q) { const { data, error } = await q; if (error) { alert(error.message); throw error; } return data; }
async function start(role, render) {
  const { data: { user } } = await db.auth.getUser();
  if (!user) return location.replace('index.html' + location.search);
  const me = await run(db.from('profiles').select().eq('id', user.id).single());
  if (role && me.role !== role) return location.replace(me.role + '.html');
  $('nav').append(el('a', 'Home'), el('a', 'Globe'), el('button', 'Sign out', async () => { await db.auth.signOut(); location.replace('index.html'); }));
  $('nav').children[0].href = me.role + '.html'; $('nav').children[1].href = 'globe.html';
  let n = 0;
  const load = async () => {
    const id = ++n;
    const [p, f, a, m] = await Promise.all(['profiles', 'friendships', 'availability', 'meetups'].map(t => run(db.from(t).select())));
    if (id === n) render({ me, p, f, a, m, name: i => p.find(x => x.id === i)?.display_name || 'Friend' });
  };
  const ch = db.channel('live');
  ['friendships', 'availability', 'meetups'].forEach(table => ch.on('postgres_changes', { event: '*', schema: 'public', table }, load));
  ch.subscribe(); setInterval(load, 30000); load();
}
const here = () => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(
  g => ok({ lat: Math.round(g.coords.latitude * 100) / 100, lng: Math.round(g.coords.longitude * 100) / 100 }), no, { timeout: 10000 }));
