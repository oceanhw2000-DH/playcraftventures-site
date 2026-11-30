// PlayCraft "Launch" scroll-story backdrop (preview/launch-3d).
// Capital (gold coins) streams from the P7 core into startup rockets, which ignite and fly to a dream planet;
// the sun rises over it at the Apply / Contact section. Purely decorative: no copy, no data.
import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';
import { createFigures } from './figures.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;
const capture = new URLSearchParams(location.search).has('capture');
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

export function start({ canvas, hero, chapters, strengths }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('pcv-no-webgl'); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x05060c, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(isMobile ? 54 : 42, 1, 0.1, 400);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize);
  scene.fog = new THREE.FogExp2(0x05060c, 0.006);

  const glow = (color) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, `rgba(${color},1)`); grd.addColorStop(0.25, `rgba(${color},0.55)`); grd.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const glowGold = glow('255,200,110');
  const coinMats = () => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const grd = g.createRadialGradient(100, 90, 10, 128, 128, 128);
    grd.addColorStop(0, '#fff1b8'); grd.addColorStop(0.5, '#f2c14e'); grd.addColorStop(1, '#a8741a');
    g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    g.strokeStyle = 'rgba(120,80,10,0.6)'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke();
    g.fillStyle = 'rgba(110,70,10,0.75)'; g.font = 'bold 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', 128, 138);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.85, roughness: 0.28, emissive: 0x3a2400, emissiveIntensity: 0.6 });
    const edge = new THREE.MeshStandardMaterial({ color: 0xd9a33a, metalness: 0.9, roughness: 0.3, emissive: 0x3a2400, emissiveIntensity: 0.6 });
    return [edge, face, face];
  };

  // Stars
  { const n = isMobile ? 1200 : 3200, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(120 + Math.random() * 120); pos.set([v.x, v.y, v.z - 60], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd6ff, size: 0.55, transparent: true, opacity: 0.8, fog: false }))); }

  scene.add(new THREE.AmbientLight(0x404a70, 0.6));
  const key = new THREE.DirectionalLight(0xffe2b0, 2.2); key.position.set(4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f8cff, 1.2); rim.position.set(-6, -2, -6); scene.add(rim);
  const coreLight = new THREE.PointLight(0xffc35a, 30, 30, 1.6); scene.add(coreLight);

  // P7 core
  const core = new THREE.Group(); scene.add(core);
  const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: 1, roughness: 0.22, flatShading: true, emissive: 0x4a2c00, emissiveIntensity: 0.7 }));
  core.add(gem);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), new THREE.MeshBasicMaterial({ color: 0xffd27a, wireframe: true, transparent: true, opacity: 0.22 }));
  core.add(shell);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xffd27a, metalness: 1, roughness: 0.3, emissive: 0x6a4000, emissiveIntensity: 0.6 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.025, 8, 160), ringMat); ring1.rotation.x = 1.2; core.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.015, 8, 160), ringMat); ring2.rotation.set(1.6, 0.6, 0); core.add(ring2);
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowGold, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }));
  core.add(coreGlow);
  const logoTex = new THREE.TextureLoader().load('edited-photo-logo.png'); logoTex.colorSpace = THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.43), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, color: 0x2a1800, depthWrite: false }));
  scene.add(logo);

  // Dream planet + sunrise
  const planetPos = new THREE.Vector3(0, -57, -150);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(52, isMobile ? 64 : 96, isMobile ? 40 : 64), new THREE.MeshStandardMaterial({ color: 0x0a0f24, roughness: 0.95, emissive: 0x03050e }));
  planet.position.copy(planetPos); scene.add(planet);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(55.5, 96, 64), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, uniforms: { uBoost: { value: 0.4 } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vP=mv.xyz; gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform float uBoost; varying vec3 vN; varying vec3 vP; void main(){ float f=pow(clamp(1.0-abs(dot(normalize(-vP),vN)),0.,1.),2.2); vec3 c=mix(vec3(0.25,0.45,1.0),vec3(1.0,0.72,0.35),clamp(vN.y*1.2,0.,1.)); gl_FragColor=vec4(c*f*(0.8+uBoost*2.0),f); }',
  }));
  atmo.position.copy(planetPos); scene.add(atmo);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowGold, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); sun.scale.set(150, 46, 1); scene.add(sun);
  const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow('255,245,220'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); sunCore.scale.setScalar(26); scene.add(sunCore);

  // Rockets (startups)
  const R = isMobile ? 4 : 5, rockets = [];
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf1efe8, metalness: 0.3, roughness: 0.35 });
  const finMat = new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: 0.9, roughness: 0.3 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0x8fb6ff, emissive: 0x3a6cff, emissiveIntensity: 1.2 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < R; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.1, 24), bodyMat));
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 24), bodyMat); nose.position.y = 0.8; g.add(nose);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 16), finMat); tip.position.y = 1.08; g.add(tip);
    const win = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), winMat); win.position.set(0, 0.18, 0.2); g.add(win);
    for (let f = 0; f < 3; f++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.38, 0.26), finMat); const a = (f / 3) * Math.PI * 2; fin.position.set(Math.sin(a) * 0.26, -0.42, Math.cos(a) * 0.26); fin.rotation.y = a; g.add(fin); }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 16, 1, true), flameMat); flame.rotation.x = Math.PI; flame.position.y = -1.0; g.add(flame);
    const fglow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowGold, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); fglow.position.y = -0.9; g.add(fglow);
    const spread = i - (R - 1) / 2;
    const dock = new THREE.Vector3(spread * 2.6, -1.6 - Math.abs(spread) * 0.35, -3.5 - Math.abs(spread) * 0.8);
    const dest = new THREE.Vector3(spread * 7, 3 + Math.abs(spread) * 1.5, -125);
    scene.add(g);
    const TN = 40, tpos = new Float32Array(TN * 3); const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tpos, 3));
    const trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: 0xffc35a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })); trail.frustumCulled = false; scene.add(trail);
    rockets.push({ g, flame, fglow, dock, dest, trail, tpos, TN, delay: Math.abs(spread) * 0.03 + (i % 2) * 0.015, seed: Math.random() * 10,
      c1: new THREE.Vector3(dock.x * 1.2, dock.y + 7, dock.z - 10), c2: new THREE.Vector3(dest.x * 0.8, dest.y + 5, dest.z + 45) });
  }
  const rocketPath = (r, u, out) => { const it = 1 - u; return out.set(0, 0, 0).addScaledVector(r.dock, it * it * it).addScaledVector(r.c1, 3 * it * it * u).addScaledVector(r.c2, 3 * it * u * u).addScaledVector(r.dest, u * u * u); };

  // Capital stream (instanced coins)
  const perR = isMobile ? 24 : 44, N = perR * R;
  const coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.035, 28), coinMats(), N);
  coins.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(coins);
  const sparkPos = new Float32Array(N * 3); const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ map: glowGold, size: 0.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffd27a })); sparks.frustumCulled = false; scene.add(sparks);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), sc = new THREE.Vector3(), p3 = new THREE.Vector3();
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tC = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), ORIGIN = new THREE.Vector3();

  // Camera keyframes over story progress p (0..1)
  const K = [
    { p: 0.00, pos: [0, 0.5, 8.2], look: [-3.1, 0.1, 0] },
    { p: 0.17, pos: [1.5, 1.4, 11], look: [-3.4, -0.6, -2] },
    { p: 0.36, pos: [-3, 2.2, 13.5], look: [-3.6, -1, -3] },
    { p: 0.52, pos: [0, -0.6, 9], look: [-3, -0.6, -4] },
    { p: 0.66, pos: [0, 6.5, 5], look: [0, 4.5, -45] },
    { p: 0.86, pos: [0, 5, -50], look: [-12, 5, -140] },
    { p: 1.00, pos: [0, 2.5, -70], look: [6, 9, -150] },
  ];
  const centred = isMobile || matchMedia('(max-width: 1023px)').matches; // phone + tablet layouts centre their copy
  if (centred) { K.forEach((k) => { k.look[0] *= 0.15; }); K[0].pos = [0, 1.0, 11]; K[0].look = [0, 3.4, 0]; }
  const cpos = new THREE.Vector3(), clook = new THREE.Vector3();
  const sampleCam = (p) => { let i = 0; while (i < K.length - 2 && p > K[i + 1].p) i++; const a = K[i], b = K[i + 1], t = smooth(a.p, b.p, p);
    cpos.set(lerp(a.pos[0], b.pos[0], t), lerp(a.pos[1], b.pos[1], t), lerp(a.pos[2], b.pos[2], t));
    clook.set(lerp(a.look[0], b.look[0], t), lerp(a.look[1], b.look[1], t), lerp(a.look[2], b.look[2], t)); };
  const snapP = (p) => [0, 0.17, 0.36, 0.52, 0.66, 0.86, 1].reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a));

  // ---------- Scroll progress: each site chapter maps to a slice of the story (GSAP ScrollTrigger) ----------
  const st = { target: 0, value: 0, mx: 0, my: 0, tx: 0, ty: 0 };
  const gsap = window.gsap, ST = window.ScrollTrigger; gsap.registerPlugin(ST);
  const triggers = chapters.map(({ el, from, to, start }) => ST.create({ trigger: el, start: start || 'top center', end: 'bottom center',
    onUpdate: (s) => { st.target = lerp(from, to, s.progress); }, onEnter: (s) => { st.target = lerp(from, to, s.progress); }, onEnterBack: (s) => { st.target = lerp(from, to, s.progress); } }));
  const read = () => {
    // authoritative read (also used by the capture mode)
    let v = 0;
    for (let i = 0; i < chapters.length; i++) { const tr = triggers[i]; const y = scrollY;
      if (y >= tr.start && y <= tr.end) { v = lerp(chapters[i].from, chapters[i].to, (y - tr.start) / Math.max(1, tr.end - tr.start)); break; }
      if (y > tr.end) v = chapters[i].to; }
    st.target = v;
  };
  addEventListener('scroll', read, { passive: true });
  ST.addEventListener('refresh', read);
  read(); st.value = st.target;
  addEventListener('pointermove', (e) => { st.tx = (e.clientX / innerWidth) * 2 - 1; st.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  // the SPA keeps loading images/fonts: refresh trigger positions a few times
  [600, 1800, 4000].forEach((ms) => setTimeout(() => ST.refresh(), ms));
  window.__pcvLaunch = { read, refresh: () => ST.refresh(), frame: null };

  const heroCovers = () => false; // v2: the scene is the hero

  const render = (dt, t) => {
    const kk = reduced ? 1 : 1 - Math.exp(-dt * 6);
    st.value += (st.target - st.value) * kk;
    st.mx += (st.tx - st.mx) * (reduced ? 0 : 1 - Math.exp(-dt * 4)); st.my += (st.ty - st.my) * (reduced ? 0 : 1 - Math.exp(-dt * 4));
    const p = reduced ? snapP(st.value) : st.value;
    if (reduced) t = 2.0;

    const stream = (0.6 + 0.4 * smooth(0.0, 0.17, p)) * (1 - smooth(0.5, 0.62, p)); // coins flow from the first frame
    const ignite = smooth(0.38, 0.5, p);
    const ascend = smooth(0.5, 0.9, p);
    const dawn = smooth(0.7, 0.96, p);

    core.rotation.y = t * 0.25 + st.mx * 0.35; core.rotation.x = st.my * 0.25;
    gem.rotation.y = -t * 0.4; shell.rotation.x = t * 0.15; ring1.rotation.z = t * 0.3; ring2.rotation.z = -t * 0.22;
    coreGlow.scale.setScalar((isMobile ? 6 : 8.5) * (1 + Math.sin(t * 2.2) * 0.05 + stream * 0.15));
    coreLight.intensity = 25 + stream * 25;
    core.scale.setScalar(1 - ascend * 0.4);

    rockets.forEach((r) => {
      const u = clamp01((ascend - r.delay) / (1 - r.delay));
      const shake = ignite * (1 - u) * 0.03;
      rocketPath(r, u, r.g.position);
      r.g.position.y -= (1 - smooth(0.0, 0.17, p)) * 1.2;
      r.g.scale.setScalar((isMobile ? 0.85 : 1) * (1 + u * 2.2));
      r.g.position.x += Math.sin(t * 40 + r.seed) * shake; r.g.position.y += Math.cos(t * 37 + r.seed) * shake;
      rocketPath(r, Math.min(1, u + 0.01), tA);
      if (u > 0.001) { tB.subVectors(tA, r.g.position).normalize(); q.setFromUnitVectors(UP, tB); r.g.quaternion.slerp(q, 0.5); } else r.g.quaternion.identity();
      const fl = ignite * (0.85 + Math.sin(t * 30 + r.seed) * 0.15) * (1 + u * 0.8);
      r.flame.scale.set(1, Math.max(0.001, fl), 1); r.flame.visible = fl > 0.01;
      r.fglow.material.opacity = ignite; r.fglow.scale.setScalar((1.4 + fl * 1.4 + u * 1.2) * (1 - dawn * 0.4));
      for (let k = 0; k < r.TN; k++) { rocketPath(r, Math.max(0, u - (k / r.TN) * Math.min(u, 0.35)), tC); r.tpos[k * 3] = tC.x; r.tpos[k * 3 + 1] = tC.y; r.tpos[k * 3 + 2] = tC.z; }
      r.trail.geometry.attributes.position.needsUpdate = true; r.trail.visible = u > 0.002; r.trail.material.opacity = 0.6 * (1 - dawn * 0.5);
    });

    for (let i = 0; i < N; i++) {
      const r = rockets[i % R], k = Math.floor(i / R);
      const u = ((k / perR) + t * 0.22 + r.seed) % 1, b = r.g.position;
      tC.set(b.x / 2 + Math.sin(k + r.seed) * 0.8, 2.6 + Math.cos(k * 1.7) * 0.6, b.z / 2 + 1);
      const it = 1 - u; p3.set(0, 0, 0).addScaledVector(ORIGIN, it * it).addScaledVector(tC, 2 * it * u).addScaledVector(b, u * u);
      const s = stream * Math.sin(Math.PI * u) * (isMobile ? 1.2 : 1);
      e3.set(t * 2 + k, t * 3 + i, 0.3); q.setFromEuler(e3); sc.setScalar(Math.max(0.0001, s));
      m4.compose(p3, q, sc); coins.setMatrixAt(i, m4);
      if (s > 0.05) { sparkPos[i * 3] = p3.x; sparkPos[i * 3 + 1] = p3.y; sparkPos[i * 3 + 2] = p3.z; } else sparkPos[i * 3 + 1] = -999;
    }
    coins.instanceMatrix.needsUpdate = true; sparkGeo.attributes.position.needsUpdate = true; sparks.material.opacity = stream * 0.8;

    atmo.material.uniforms.uBoost.value = 0.3 + dawn * 1.2;
    sun.position.set(0, planetPos.y + 52 + lerp(-10, 3, dawn), planetPos.z - 30); sunCore.position.copy(sun.position);
    sun.material.opacity = 0.25 + dawn * 0.75; sunCore.material.opacity = dawn;
    renderer.toneMappingExposure = 1 + dawn * 0.25;

    sampleCam(p); cpos.x += st.mx * 0.4; cpos.y -= st.my * 0.25;
    camera.position.copy(cpos); camera.lookAt(clook);
    logo.position.copy(camera.position).normalize().multiplyScalar(1.45 * core.scale.x); logo.scale.setScalar(core.scale.x); logo.lookAt(camera.position); logo.visible = camera.position.z > 2;
    renderer.render(scene, camera);
    if (figs) figs.render(dt, t);
  };

  let figs = null;
  if (strengths && strengths.cards.length) {
    try { figs = createFigures({ renderer, env: scene.environment, glowTex: glowGold, coinMats: coinMats(), section: strengths.section, cards: strengths.cards, reduced, isMobile }); }
    catch (e) { console.warn('Key Strengths figures unavailable', e); figs = null; }
  }
  document.documentElement.classList.add(figs ? 'pcv-gl-figs' : 'pcv-gl');
  canvas.classList.add('pcv-ready');
  const clock = new THREE.Clock(); let t = 0;
  if (capture) { window.__pcvLaunch.frame = (dt) => { t += dt; render(dt, t); }; render(0.016, 0); return; }
  if (reduced) { const once = () => { if (!heroCovers()) render(0, 0); }; if (figs) figs.kick = once; addEventListener('scroll', () => requestAnimationFrame(once), { passive: true }); addEventListener('resize', () => requestAnimationFrame(once)); setTimeout(once, 300); return; }
  const tick = () => {
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.1);
    if (document.hidden || heroCovers()) return; // paused while the (unchanged) hero fills the screen
    t += dt; render(dt, t);
  };
  tick();
}
