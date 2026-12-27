(() => {
  const T = THREE, R = new T.WebGLRenderer({ alpha: true }), S = new T.Scene(), C = new T.PerspectiveCamera(55, 1, .1, 200);
  R.domElement.id = 'sky'; document.body.prepend(R.domElement);
  S.fog = new T.Fog(0xf0a58c, 14, 48);
  S.add(new T.HemisphereLight(0xffc9b0, 0x3a2450, .9));
  const sun = new T.DirectionalLight(0xffa24a, .8); sun.position.set(-5, 6, -8); S.add(sun);
  const box = new T.BoxGeometry(1, 1, 1), o = new T.Object3D(), rnd = (a, b) => a + Math.random() * (b - a);
  function blocks(list, color, glow) {
    const m = new T.InstancedMesh(box, glow ? new T.MeshBasicMaterial({ color, fog: false }) : new T.MeshLambertMaterial({ color }), list.length);
    list.forEach(([x, y, z, w, h = w, d = w], i) => { o.position.set(x, y, z); o.scale.set(w, h, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    S.add(m); return m;
  }
  const ground = [];
  for (let x = -70; x <= 70; x++) for (let z = -34; z <= 6; z++) ground.push([x, Math.round(Math.sin(x * .3) + Math.cos(z * .25)) * .5 - 2.5, z, 1]);
  blocks(ground, 0x3f6b3a);
  const top = (x, z) => Math.round(Math.sin(Math.round(x) * .3) + Math.cos(Math.round(z) * .25)) * .5 - 2;
  const stems = [], petals = [[], [], []];
  for (let i = 0; i < 1300; i++) {
    const x = rnd(-30, 30), z = rnd(-14, 5), y = top(x, z), h = rnd(.3, .8);
    stems.push([x, y + h / 2, z, .05, h, .05]);
    for (let j = 0; j < 3; j++) petals[i % 3].push([x + rnd(-.07, .07), y + h + j * .12, z, .17 - j * .04]);
  }
  blocks(stems, 0x2f5a2c); [0x8a4fd0, 0xb46ae0, 0xe978b8].forEach((c, i) => blocks(petals[i], c));
  const trunk = [], leaves = [];
  for (let y = -2; y < 4; y++) trunk.push([-6, y, -9, 1]);
  for (let x = -4; x <= 4; x++) for (let y = -2; y <= 3; y++) for (let z = -2; z <= 2; z++)
    if (x * x / 16 + y * y / 7 + z * z / 6 < 1 + rnd(-.3, .2)) leaves.push([-6 + x * .8, 4.5 + y * .8, -9 + z * .8, .8]);
  blocks(trunk, 0x5a3424); blocks(leaves, 0x8c4a2e);
  blocks([[5, 4, -30, 3.5]], 0xfff0b8, true);
  const clouds = blocks(Array.from({ length: 14 }, () => [rnd(-24, 24), rnd(5, 11), rnd(-34, -22), rnd(2, 5), .5, 1]), 0xffc4bd, true);
  let px = 0; addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = () => { R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  R.setAnimationLoop(t => {
    if (!still) clouds.position.x = Math.sin(t / 20000) * 6;
    C.position.set(still ? 0 : px * 2, 1.2, 8); C.lookAt(0, .8, -6); R.render(S, C);
  });
})();
