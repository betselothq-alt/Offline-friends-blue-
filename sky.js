// Original block-world scenery: pixel textures are generated here.
(() => {
  const T = THREE, rnd = (a, b) => a + Math.random() * (b - a), geo = new T.BoxGeometry(1, 1, 1);
  function mat(colors, cap) {
    const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
    for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) { const set = cap && y < 4 + (x * 7 % 3) ? cap : colors; g.fillStyle = set[Math.random() * set.length | 0]; g.fillRect(x, y, 1, 1); }
    const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; return new T.MeshLambertMaterial({ map: t });
  }
  const green = ['#5d9c3d', '#6fb04a', '#4f8a34', '#7cbc55'], dirt = ['#8a5c38', '#754a2c', '#9a6b44'];
  const grass = [mat(dirt, green), mat(dirt, green), mat(green), mat(dirt), mat(dirt, green), mat(dirt, green)];
  function blocks(parent, list, m) {
    const mesh = new T.InstancedMesh(geo, m, list.length), o = new T.Object3D();
    list.forEach(([x, y, z, w = 1, h = w, d = w], i) => { o.position.set(x, y, z); o.scale.set(w, h, d); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    parent.add(mesh); return mesh;
  }
  const wool = mat(['#f4efe6', '#e6ded0', '#fffaf2']), face = mat(['#5a4038', '#6b4d43']), eye = new T.MeshBasicMaterial({ color: 0x111111 });
  function part(g, m, w, h, d, x, y, z) { const p = new T.Mesh(geo, m); p.scale.set(w, h, d); p.position.set(x, y, z); g.add(p); return p; }
  function sheep(x, y, z) {
    const g = new T.Group(); g.position.set(x, y, z); part(g, wool, 1.2, .8, .8, 0, .75, 0); part(g, face, .45, .5, .5, .75, 1.05, 0); part(g, wool, .35, .15, .55, .72, 1.34, 0);
    [-.13, .13].forEach(s => part(g, eye, .05, .08, .08, .99, 1.12, s));
    g.legs = [[-.4, -.25], [-.4, .25], [.4, -.25], [.4, .25]].map(([a, b]) => part(g, face, .2, .45, .2, a, .22, b));
    g.way = rnd(0, 6.28); g.home = g.position.clone(); return g;
  }
  function walk(s, t) {
    const x = s.home.x + Math.sin(t / 4000 + s.way) * 2; s.rotation.y = Math.cos(t / 4000 + s.way) > 0 ? 0 : Math.PI; s.position.x = x;
    s.legs.forEach((l, i) => { l.rotation.z = Math.sin(t / 180 + (i % 3 ? 0 : 3.14)) * .35; });
  }
  window.VX = { mat, blocks, sheep, walk, grass, part, rnd };
  if (document.querySelector('#map')) return;
  const R = new T.WebGLRenderer({ alpha: true }), S = new T.Scene(), C = new T.PerspectiveCamera(55, 1, .1, 200);
  R.domElement.id = 'sky'; document.body.prepend(R.domElement); S.fog = new T.Fog(0xf0a58c, 16, 55);
  S.add(new T.HemisphereLight(0xffd8c0, 0x4a3060, 1.05));
  const ground = [];
  for (let x = -60; x <= 60; x++) for (let z = -40; z <= 8; z++) ground.push([x, -2.5, z]);
  blocks(S, ground, grass);
  const stems = [], buds = [];
  for (let i = 0; i < 700; i++) { const x = rnd(-22, 22), z = rnd(-16, 6), h = rnd(.3, .8); stems.push([x, -2 + h / 2, z, .07, h, .07]); buds.push([x, -2 + h, z, .2]); }
  blocks(S, stems, mat(green)); blocks(S, buds, mat(['#8a4fd0', '#b46ae0', '#e978b8']));
  const trunk = [], leaves = [];
  [[-7, -10], [12, -20], [-18, -24], [22, -14]].forEach(([a, b]) => {
    for (let y = -2; y < 3; y++) trunk.push([a, y, b]);
    for (let x = -3; x <= 3; x++) for (let y = 0; y <= 3; y++) for (let z = -2; z <= 2; z++) if (x * x / 9 + (y - 1) * (y - 1) / 5 + z * z / 5 < 1.2) leaves.push([a + x, 3 + y, b + z]);
  });
  blocks(S, trunk, mat(['#5a3a24', '#6d482e', '#4a2e1c'])); blocks(S, leaves, mat(['#3f7a30', '#52923c', '#8c5a2e', '#336628']));
  const flock = [[-4, -2], [4, -5], [1, -9], [9, -8], [-11, -6]].map(([x, z]) => sheep(x, -2, z)); flock.forEach(s => S.add(s));
  blocks(S, [[7, 7, -34, 4]], new T.MeshBasicMaterial({ color: 0xfff0b8, fog: false }));
  const clouds = blocks(S, Array.from({ length: 16 }, () => [rnd(-35, 35), rnd(7, 13), rnd(-38, -24), rnd(3, 7), .8, 2]), new T.MeshBasicMaterial({ color: 0xffd5cc, fog: false }));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = () => { R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); };
  addEventListener('resize', size); size(); C.position.set(0, 2, 9); C.lookAt(0, .4, -6);
  R.setAnimationLoop(t => { if (!still) { flock.forEach(s => walk(s, t)); clouds.position.x = Math.sin(t / 20000) * 8; } R.render(S, C); });
})();
