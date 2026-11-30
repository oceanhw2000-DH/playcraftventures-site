// Key Strengths: one animated 3D figure per strength, drawn by the SAME WebGL renderer as the backdrop
// (scissor viewports into each card's figure slot; no extra WebGL contexts).
import * as THREE from 'three';

const CARD = 0x0e1528;   // must match --pcv-card in launch.css (slot border + text panel)
const GOLD = 0xf2c14e, GOLD_L = 0xffdf8a, SUN = 0xff9a3c;

export function createFigures({ renderer, env, glowTex, coinMats, section, cards, reduced, isMobile }) {
  const gold = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.22, emissive: 0x3a2400, emissiveIntensity: 0.55 });
  const goldBright = new THREE.MeshStandardMaterial({ color: GOLD_L, metalness: 1, roughness: 0.18, emissive: 0x6a4500, emissiveIntensity: 0.7 });
  const sunMat = new THREE.MeshStandardMaterial({ color: SUN, metalness: 0.4, roughness: 0.3, emissive: SUN, emissiveIntensity: 1.1 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x141a2e, metalness: 0.85, roughness: 0.35 });
  const ivory = new THREE.MeshStandardMaterial({ color: 0xf1ece0, metalness: 0.25, roughness: 0.32 });
  const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };

  function stage() {
    const scene = new THREE.Scene(); scene.environment = env;
    scene.add(new THREE.AmbientLight(0x3a4366, 0.7));
    const key = new THREE.DirectionalLight(0xffe7c0, 2.4); key.position.set(3, 5, 6); scene.add(key);
    const rim = new THREE.PointLight(SUN, 18, 12, 1.6); rim.position.set(-2.5, 1.5, -2); scene.add(rim);
    const root = new THREE.Group(); scene.add(root);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 }));
    glow.position.set(0, 0.6, -1.2); glow.scale.setScalar(5.2); scene.add(glow);
    // pedestal
    const ped = new THREE.Group(); ped.position.y = -0.95; scene.add(ped);
    add(ped, new THREE.CylinderGeometry(1.55, 1.7, 0.14, 64), darkMetal);
    const rimRing = add(ped, new THREE.TorusGeometry(1.62, 0.025, 8, 96), goldBright, 0, 0.07, 0); rimRing.rotation.x = Math.PI / 2;
    const halo = add(ped, new THREE.TorusGeometry(1.9, 0.008, 6, 96), sunMat, 0, 0.02, 0); halo.rotation.x = Math.PI / 2;
    // rising gold dust
    const n = isMobile ? 30 : 60, pos = new Float32Array(n * 3), seed = [];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = 0.6 + Math.random() * 1.4; pos.set([Math.cos(a) * r, Math.random() * 2.6 - 0.9, Math.sin(a) * r], i * 3); seed.push(0.15 + Math.random() * 0.35); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: glowTex, color: GOLD_L, size: 0.12, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(dust);
    const camera = new THREE.PerspectiveCamera(32, 1.4, 0.1, 50); camera.position.set(0, 0.9, 6.4); camera.lookAt(0, 0.2, 0);
    return { scene, root, glow, camera, halo, dust, dpos: pos, dseed: seed, rim };
  }

  // 01 — Asymmetric Return Focus: compounding coin columns under a protective shield, arrow up
  function figReturns() {
    const s = stage(); const r = s.root;
    const heights = [2, 3, 5, 8], xs = [-0.95, -0.32, 0.32, 0.95];
    const total = heights.reduce((a, b) => a + b, 0);
    const coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.075, 40), coinMats, total); r.add(coins);
    const base = []; let k = 0;
    heights.forEach((h, c) => { for (let i = 0; i < h; i++) base.push({ c, i, x: xs[c] + (Math.random() - 0.5) * 0.03, y: -0.84 + i * 0.085, rz: (Math.random() - 0.5) * 0.08, top: i === h - 1 }); });
    const shield = add(r, new THREE.SphereGeometry(1.5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: SUN, transparent: true, opacity: 0.08, emissive: SUN, emissiveIntensity: 0.4, side: THREE.DoubleSide, depthWrite: false }), 0, -0.88, 0);
    const shieldW = add(r, new THREE.SphereGeometry(1.52, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: GOLD, wireframe: true, transparent: true, opacity: 0.22 }), 0, -0.88, 0);
    const arrow = new THREE.Group(); r.add(arrow);
    add(arrow, new THREE.CylinderGeometry(0.05, 0.05, 1.5, 16), sunMat, 0, 0, 0);
    add(arrow, new THREE.ConeGeometry(0.16, 0.34, 24), sunMat, 0, 0.9, 0);
    arrow.rotation.z = -0.75; arrow.position.set(0.15, 0.25, 0.75);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    s.update = (t, hv) => {
      base.forEach((b, i) => {
        const lift = b.top ? 0.12 + Math.sin(t * 2 + b.c) * 0.06 + hv * 0.35 * (b.c + 1) / 4 : 0;
        v.set(b.x, b.y + lift + b.i * hv * 0.012, 0); e.set(0, b.top ? t * 1.5 + b.c : 0, b.rz); q.setFromEuler(e); m4.compose(v, q, sc); coins.setMatrixAt(i, m4);
      });
      coins.instanceMatrix.needsUpdate = true;
      shield.rotation.y = shieldW.rotation.y = t * 0.15; shield.material.opacity = 0.07 + hv * 0.07;
      arrow.position.y = 0.25 + Math.sin(t * 1.6) * 0.07 + hv * 0.25; arrow.scale.setScalar(1 + hv * 0.15);
    };
    return s;
  }

  // 02 — Deep Gaming Ecosystem Insight: gold controller with an orbiting ecosystem of pixels
  function figGaming() {
    const s = stage(); const r = s.root; const pad = new THREE.Group(); r.add(pad); pad.position.y = 0.35;
    const sh = new THREE.Shape();
    sh.moveTo(-0.55, 0.5); sh.lineTo(0.55, 0.5);
    sh.bezierCurveTo(1.05, 0.5, 1.3, 0.2, 1.35, -0.2); sh.bezierCurveTo(1.42, -0.65, 1.25, -0.85, 1.0, -0.8);
    sh.bezierCurveTo(0.8, -0.75, 0.65, -0.35, 0.45, -0.3); sh.lineTo(-0.45, -0.3);
    sh.bezierCurveTo(-0.65, -0.35, -0.8, -0.75, -1.0, -0.8); sh.bezierCurveTo(-1.25, -0.85, -1.42, -0.65, -1.35, -0.2);
    sh.bezierCurveTo(-1.3, 0.2, -1.05, 0.5, -0.55, 0.5);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 5, curveSegments: 28 }); g.center();
    add(pad, g, gold);
    const fz = 0.29;
    add(pad, new THREE.BoxGeometry(0.34, 0.1, 0.06), sunMat, -0.72, 0.1, fz); add(pad, new THREE.BoxGeometry(0.1, 0.34, 0.06), sunMat, -0.72, 0.1, fz);
    const btns = [[0.72, 0.26], [0.88, 0.1], [0.72, -0.06], [0.56, 0.1]].map(([x, y], i) => add(pad, new THREE.SphereGeometry(0.065, 20, 14), i % 2 ? sunMat : goldBright, x, y, fz));
    [[-0.3, -0.12], [0.3, -0.12]].forEach(([x, y]) => { const st = add(pad, new THREE.CylinderGeometry(0.12, 0.13, 0.08, 28), darkMetal, x, y, fz); st.rotation.x = Math.PI / 2; const cap = add(pad, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 28), goldBright, x, y, fz + 0.05); cap.rotation.x = Math.PI / 2; });
    const ring = new THREE.Group(); ring.rotation.set(1.15, 0, 0.25); ring.position.y = 0.35; r.add(ring);
    const cubes = Array.from({ length: 12 }, (_, i) => add(ring, new THREE.BoxGeometry(0.12, 0.12, 0.12), i % 3 ? goldBright : sunMat));
    add(ring, new THREE.TorusGeometry(1.75, 0.006, 6, 120), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.35 }));
    s.update = (t, hv) => {
      pad.rotation.set(-0.25 + Math.sin(t * 0.8) * 0.08, Math.sin(t * 0.6) * 0.35, Math.sin(t * 0.7) * 0.05);
      pad.position.y = 0.35 + Math.sin(t * 1.3) * 0.06 + hv * 0.12;
      btns.forEach((b, i) => b.scale.setScalar(1 + Math.max(0, Math.sin(t * 4 + i * 1.6)) * (0.25 + hv * 0.5)));
      cubes.forEach((c, i) => { const a = (i / cubes.length) * Math.PI * 2 + t * (0.4 + hv * 0.9); c.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0); c.rotation.set(t + i, t * 1.3, 0); });
    };
    return s;
  }

  // 03 — Capital-Efficient Growth Mindset: a lean rocket climbing inside an automation gear
  function figRocket() {
    const s = stage(); const r = s.root;
    const gear = new THREE.Group(); gear.position.set(0, 0.45, -0.5); r.add(gear);
    add(gear, new THREE.TorusGeometry(1.3, 0.07, 12, 96), gold);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; const tooth = add(gear, new THREE.BoxGeometry(0.16, 0.2, 0.12), gold, Math.cos(a) * 1.43, Math.sin(a) * 1.43, 0); tooth.rotation.z = a; }
    const rk = new THREE.Group(); r.add(rk); rk.rotation.z = -0.35;
    add(rk, new THREE.CylinderGeometry(0.26, 0.3, 1.2, 40), ivory);
    add(rk, new THREE.ConeGeometry(0.26, 0.55, 40), ivory, 0, 0.87, 0);
    add(rk, new THREE.ConeGeometry(0.09, 0.18, 24), goldBright, 0, 1.18, 0);
    add(rk, new THREE.TorusGeometry(0.27, 0.035, 10, 40), gold, 0, 0.3, 0).rotation.x = Math.PI / 2;
    add(rk, new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: SUN, emissiveIntensity: 0.9, metalness: 0.2, roughness: 0.2 }), 0, 0.22, 0.25);
    for (let f = 0; f < 3; f++) { const a = (f / 3) * Math.PI * 2; const fin = add(rk, new THREE.BoxGeometry(0.05, 0.42, 0.3), gold, Math.sin(a) * 0.3, -0.45, Math.cos(a) * 0.3); fin.rotation.y = a; }
    const flame = add(rk, new THREE.ConeGeometry(0.18, 0.9, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), 0, -1.05, 0); flame.rotation.x = Math.PI;
    const fg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); fg.position.y = -0.95; fg.scale.setScalar(1.6); rk.add(fg);
    s.update = (t, hv) => {
      gear.rotation.z = -t * (0.35 + hv * 0.8);
      rk.position.set(0.05, 0.42 + Math.sin(t * 1.5) * 0.08 + hv * 0.25, 0.3);
      rk.rotation.y = t * 0.6;
      const fl = (0.85 + Math.sin(t * 28) * 0.15) * (1 + hv * 0.6); flame.scale.set(1, fl, 1); fg.scale.setScalar(1.4 + fl * 0.6);
    };
    return s;
  }

  // 04 — Long-Term IP & Ecosystem Vision: a glowing core with orbiting, connected platforms
  function figNetwork() {
    const s = stage(); const r = s.root; const net = new THREE.Group(); net.position.y = 0.45; r.add(net);
    const core = add(net, new THREE.SphereGeometry(0.42, 48, 32), new THREE.MeshStandardMaterial({ color: GOLD_L, emissive: GOLD, emissiveIntensity: 1.1, metalness: 0.6, roughness: 0.2 }));
    const shell = add(net, new THREE.IcosahedronGeometry(0.78, 1), new THREE.MeshBasicMaterial({ color: GOLD, wireframe: true, transparent: true, opacity: 0.35 }));
    const orbits = [[1.15, 0.4, 0.2, 3], [1.5, -0.6, 0.9, 3], [1.85, 1.2, -0.5, 2]].map(([rad, rx, rz, nN], oi) => {
      const o = new THREE.Group(); o.rotation.set(rx, 0, rz); net.add(o);
      add(o, new THREE.TorusGeometry(rad, 0.01, 6, 140), new THREE.MeshBasicMaterial({ color: oi === 1 ? SUN : GOLD, transparent: true, opacity: 0.45 })).rotation.x = Math.PI / 2;
      const nodes = Array.from({ length: nN }, (_, i) => add(o, new THREE.SphereGeometry(0.1 + (i === 0 ? 0.04 : 0), 20, 14), i % 2 ? sunMat : goldBright));
      return { o, rad, nodes, sp: 0.5 - oi * 0.12, ph: oi };
    });
    const nodeCount = orbits.reduce((a, o) => a + o.nodes.length, 0);
    const lp = new Float32Array(nodeCount * 6); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: GOLD_L, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending })); lines.frustumCulled = false; net.add(lines);
    const w = new THREE.Vector3();
    s.update = (t, hv) => {
      const sp = 1 + hv * 1.6; let k = 0;
      core.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05 + hv * 0.12); shell.rotation.set(t * 0.2, t * 0.3, 0); shell.scale.setScalar(1 + hv * 0.12);
      net.updateMatrixWorld(true);
      orbits.forEach((ob) => ob.nodes.forEach((n, i) => {
        const a = t * ob.sp * sp + (i / ob.nodes.length) * Math.PI * 2 + ob.ph; n.position.set(Math.cos(a) * ob.rad, 0, Math.sin(a) * ob.rad);
        n.updateMatrixWorld(true); w.setFromMatrixPosition(n.matrixWorld); net.worldToLocal(w);
        lp.set([0, 0, 0, w.x, w.y, w.z], k * 6); k++;
      }));
      lg.attributes.position.needsUpdate = true;
      net.rotation.y = t * 0.12;
    };
    return s;
  }

  const builders = [figReturns, figGaming, figRocket, figNetwork];
  const figs = cards.map(({ card, slot }, i) => {
    const s = builders[i % builders.length](); s.card = card; s.slot = slot; s.hover = 0; s.hv = 0; s.tx = 0; s.ty = 0; s.tilt = { x: 0, y: 0 };
    card.addEventListener('pointerenter', () => { s.hover = 1; if (reduced) requestAnimationFrame(() => api.kick && api.kick()); });
    card.addEventListener('pointerleave', () => { s.hover = 0; s.tx = s.ty = 0; if (reduced) requestAnimationFrame(() => api.kick && api.kick()); });
    card.addEventListener('pointermove', (e) => { const b = card.getBoundingClientRect(); s.tx = ((e.clientX - b.left) / b.width) * 2 - 1; s.ty = ((e.clientY - b.top) / b.height) * 2 - 1; });
    return s;
  });

  // section dim, drawn in WebGL so the slots below aren't veiled by the CSS overlay
  const dimScene = new THREE.Scene(); const dimCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const dim = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: 0x070b16, transparent: true, opacity: isMobile ? 0.68 : 0.55, depthTest: false, depthWrite: false, toneMapped: false }));
  dimScene.add(dim);
  const nav = () => { const n = document.querySelector('#root nav'); return n ? Math.max(0, n.getBoundingClientRect().bottom) : 0; };

  const api = {
    kick: null,
    render(dt, t) {
      const H = innerHeight, W = innerWidth;
      const sr = section.getBoundingClientRect();
      if (sr.bottom <= 0 || sr.top >= H) return; // offscreen: nothing to do
      const prevExp = renderer.toneMappingExposure; const prevAuto = renderer.autoClear;
      renderer.setScissorTest(true);
      // dim the section area
      const top = Math.max(0, sr.top), bot = Math.min(H, sr.bottom);
      renderer.autoClear = false;
      renderer.setViewport(0, 0, W, H); renderer.setScissor(0, H - bot, W, bot - top); renderer.render(dimScene, dimCam);
      renderer.autoClear = true; renderer.toneMappingExposure = 1.1;
      renderer.setClearColor(CARD, 1);
      const navB = nav();
      figs.forEach((f) => {
        const b = f.slot.getBoundingClientRect();
        const x = b.left + f.slot.clientLeft, y = b.top + f.slot.clientTop, w = f.slot.clientWidth, h = f.slot.clientHeight;
        if (y + h <= navB || y >= H || w < 2 || h < 2) return; // offscreen: paused
        if (parseFloat(getComputedStyle(f.card).opacity) < 0.6) return; // card still fading in
        const k = reduced ? 1 : 1 - Math.exp(-dt * 6);
        f.hv += (f.hover - f.hv) * k; f.tilt.x += (f.tx - f.tilt.x) * k; f.tilt.y += (f.ty - f.tilt.y) * k;
        const ft = reduced ? 2.2 : t;
        const centre = (y + h / 2 - H / 2) / H; // scroll reaction
        f.update(ft, f.hv);
        f.root.rotation.y = (reduced ? 0 : -centre * 0.9) + f.tilt.x * 0.45;
        f.root.rotation.x = f.tilt.y * 0.18;
        f.glow.material.opacity = 0.45 + f.hv * 0.35; f.glow.scale.setScalar(5.2 + f.hv * 1.2);
        f.halo.scale.setScalar(1 + Math.sin(ft * 1.4) * 0.03 + f.hv * 0.08);
        for (let i = 0; i < f.dseed.length; i++) { let yy = f.dpos[i * 3 + 1] + (reduced ? 0 : dt * f.dseed[i] * (1 + f.hv * 2)); if (yy > 1.8) yy = -0.9; f.dpos[i * 3 + 1] = yy; }
        f.dust.geometry.attributes.position.needsUpdate = true;
        f.camera.aspect = w / h; f.camera.fov = w / h < 1.1 ? 40 : 32; f.camera.position.z = w / h < 1.1 ? 7.4 : 6.4; f.camera.updateProjectionMatrix();
        const cy = Math.max(y, navB), ch = Math.min(y + h, H) - cy;
        if (ch <= 0) return;
        renderer.setViewport(x, H - (y + h), w, h);
        renderer.setScissor(x, H - (cy + ch), w, ch);
        renderer.render(f.scene, f.camera);
      });
      renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
      renderer.toneMappingExposure = prevExp; renderer.autoClear = prevAuto; renderer.setClearColor(0x05060c, 1);
    },
  };
  return api;
}
