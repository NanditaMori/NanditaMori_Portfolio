/* ==========================================================================
 *  3D PAPER PLANE
 *  A white paper plane that flies behind the page:
 *  - floats in the hero (#plane-stage) and leans toward the cursor
 *  - tap / click near it → barrel roll
 *  - on scroll it flies to a waypoint per section, loops on some flights,
 *    and leaves a dotted trail
 *  - lands on the contact boarding pass (#boarding-pass)
 *  - window event 'plane:send' → it takes off and flies away
 *  Loaded lazily (dynamic import) so the text renders first.
 * ========================================================================== */
import {
  IcosahedronGeometry, WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight,
  BufferGeometry, Float32BufferAttribute, BufferAttribute, MeshStandardMaterial,
  MeshBasicMaterial, LineBasicMaterial, LineSegments, EdgesGeometry, Mesh, Group,
  Points, PointsMaterial, CanvasTexture, PlaneGeometry, Vector3, DoubleSide, MathUtils,
} from 'three';

const SECTION_IDS = ['home', 'about', 'work', 'skills', 'experience', 'contact'];
const NAMES = ['Take-off', 'About', 'Work', 'Skills', 'Experience', 'Landing'];
const LOOPS = [false, true, false, true, false, false]; // loop on the flight after this section

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

function dotTexture(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  draw(c.getContext('2d'));
  return new CanvasTexture(c);
}

export function startFlight(canvas) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return () => {};
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  // three r155+ uses physical light units, so these are ~π× the old values.
  scene.add(new HemisphereLight(0xffffff, 0xc9d2e0, 2.9));
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(-3, 4, 8);
  scene.add(sun);

  // ---- The plane: a dart fold (2 wings + keel), 2.5 units long ----
  const V = {
    nose: [0, 0, 1.55], tipL: [-1.0, 0.26, -0.95], tipR: [1.0, 0.26, -0.95],
    tail: [0, 0, -0.95], keel: [0, -0.34, -0.95],
  };
  const tri = (a, b, c) => [...V[a], ...V[b], ...V[c]];
  const wingGeo = new BufferGeometry();
  wingGeo.setAttribute('position', new Float32BufferAttribute([...tri('nose', 'tail', 'tipL'), ...tri('nose', 'tipR', 'tail')], 3));
  wingGeo.computeVertexNormals();
  const keelGeo = new BufferGeometry();
  keelGeo.setAttribute('position', new Float32BufferAttribute(tri('nose', 'keel', 'tail'), 3));
  keelGeo.computeVertexNormals();
  const stripeGeo = new BufferGeometry();
  stripeGeo.setAttribute('position', new Float32BufferAttribute([-0.62, 0.17, -0.75, -0.9, 0.23, -0.9, 0.62, 0.17, -0.75, 0.9, 0.23, -0.9], 3));
  const edgesGeo = new EdgesGeometry(wingGeo, 1);

  const paperMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, side: DoubleSide, flatShading: true });
  const keelMat = new MeshStandardMaterial({ color: 0xe9eef6, roughness: 0.9, metalness: 0, side: DoubleSide, flatShading: true });
  const creaseMat = new LineBasicMaterial({ color: 0x8e9bb0 });
  const accentMat = new LineBasicMaterial({ color: 0x1f4fd1 });

  const pivot = new Group();
  const roll = new Group();
  pivot.add(roll);
  roll.add(new Mesh(wingGeo, paperMat), new Mesh(keelGeo, keelMat), new LineSegments(edgesGeo, creaseMat), new LineSegments(stripeGeo, accentMat));
  pivot.up.set(0, 0, 1); // seen mostly from above
  scene.add(pivot);

  // Soft shadow for depth
  const shadowTex = dotTexture((g) => {
    const grd = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grd.addColorStop(0, 'rgba(18,23,34,0.22)');
    grd.addColorStop(1, 'rgba(18,23,34,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
  });
  const shadowGeo = new PlaneGeometry(1, 1);
  const shadowMat = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadow = new Mesh(shadowGeo, shadowMat);
  scene.add(shadow);

  // Dotted trail
  const TRAIL = reduced ? 0 : 70;
  const trailPos = new Float32Array(Math.max(TRAIL, 1) * 3);
  const trailGeo = new BufferGeometry();
  trailGeo.setAttribute('position', new BufferAttribute(trailPos, 3));
  trailGeo.setDrawRange(0, 0);
  const dotTex = dotTexture((g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 26, 0, Math.PI * 2); g.fill(); });
  const trailMat = new PointsMaterial({ color: 0x9aa6ba, map: dotTex, transparent: true, alphaTest: 0.4, size: 0.06, sizeAttenuation: true, depthWrite: false });
  scene.add(new Points(trailGeo, trailMat));
  let trailCount = 0;
  const lastDot = new Vector3(999, 999, 999);

  // Low-poly paper clouds that drift behind everything and move aside for the cursor
  const puffGeo = new IcosahedronGeometry(1, 0);
  const cloudMat = new MeshStandardMaterial({ color: 0xf3f6fb, roughness: 1, metalness: 0, flatShading: true, transparent: true, opacity: 0.92 });
  const clouds = [];
  const CLOUDS = coarse ? 4 : 11;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let c = 0; c < CLOUDS; c++) {
    const g = new Group();
    const puffs = 3 + Math.floor(rand() * 3);
    for (let p = 0; p < puffs; p++) {
      const m = new Mesh(puffGeo, cloudMat);
      const r = 0.45 + rand() * 0.45;
      m.scale.set(r * 1.2, r, r);
      m.position.set((p - (puffs - 1) / 2) * 0.7 + (rand() - 0.5) * 0.3, (rand() - 0.3) * 0.35, (rand() - 0.5) * 0.4);
      m.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      g.add(m);
    }
    const depth = -2 - rand() * 5; // further = smaller and slower
    g.userData = {
      nx: rand() * 2 - 1, // -1..1 across the screen
      ny: rand(), // 0..1 down a repeating band
      z: depth,
      size: coarse ? 0.4 + rand() * 0.3 : 0.75 + rand() * 0.6,
      drift: 0.006 + rand() * 0.01,
      par: 0.25 + (7 + depth) * 0.08, // parallax with scroll
      push: 0,
      spin: (rand() - 0.5) * 0.15,
    };
    clouds.push(g);
    scene.add(g);
  }

  // ---- Viewport math ----
  let vw = 1, vh = 1, halfH = 1, halfW = 1;
  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    halfH = Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    halfW = halfH * camera.aspect;
    trailMat.size = halfH * (coarse ? 0.022 : 0.018);
  }
  resize();
  window.addEventListener('resize', resize);

  const toWorld = (px, py) => new Vector3((px / vw * 2 - 1) * halfW, -(py / vh * 2 - 1) * halfH, 0);
  const lenToScale = (px) => ((px / vh) * 2 * halfH) / 2.5;

  const $ = (id) => document.getElementById(id);
  const secs = SECTION_IDS.map($);
  const stage = $('plane-stage');
  const pass = $('boarding-pass');
  const hint = $('plane-hint');
  const emailRow = document.querySelector('.email-row');
  const altEl = $('flight-alt');
  const wpEl = $('flight-wp');

  function waypoint(i) {
    const narrow = vw < 760;
    if (i === 0 && stage) {
      const r = stage.getBoundingClientRect();
      const size = Math.min(r.width, r.height * 1.3) * (narrow ? 0.72 : 0.55);
      return { x: r.left + r.width * (narrow ? 0.58 : 0.5), y: r.top + r.height * (narrow ? 0.5 : 0.45), s: size };
    }
    if (i === 5 && pass) {
      const r = pass.getBoundingClientRect();
      const s = narrow ? 100 : 150;
      const top = r.top - (narrow ? 30 : 40);
      // Sit on the top edge of the boarding pass while it's on screen…
      if (top >= (narrow ? 80 : 100) || !emailRow) return { x: r.left + r.width * 0.82, y: Math.min(vh - 120, top), s };
      // …otherwise land just above the email address, where nothing covers it…
      const e = emailRow.getBoundingClientRect();
      // …or, if that has scrolled away too (phones), in the clear space below the pass.
      if (e.top - 46 < (narrow ? 80 : 100) && r.bottom + 60 < vh - 70) return { x: vw * 0.72, y: r.bottom + 56, s };
      return { x: narrow ? vw - 70 : e.left + Math.min(e.width, 420) - 40, y: Math.max(narrow ? 90 : 110, e.top - 46), s };
    }
    // Fly in the side margin; on wide screens the margins are big, so the plane is too.
    const margin = Math.max(0, (vw - 1280) / 2);
    const s = narrow ? 96 : Math.min(230, Math.max(170, margin * 0.75));
    const edge = narrow ? 56 : Math.max(s * 0.5, margin * 0.5);
    // Phones: keep to the clear space at the top right, beside the short "Waypoint" label
    if (narrow) return { x: vw - edge - 8, y: Math.max(96, vh * 0.13), s };
    return { x: i % 2 === 1 ? vw - edge : edge, y: vh * ([0.3, 0.32, 0.26, 0.5, 0.3][i] ?? 0.3), s };
  }

  // ---- State ----
  const pos = new Vector3(halfW * 0.4, 0, 0);
  const prev = pos.clone();
  const dir = new Vector3(1, 0.2, 0).normalize();
  const vel = new Vector3();
  const desired = new Vector3();
  const before = new Vector3();
  let scale = lenToScale(200);
  let bank = 0, rollT = -1, rollAngle = 0;
  let flyAway = 0, landedOnce = false;
  let lastAlt = '', lastWp = '';
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, px: -999, py: -999 };
  const call = { t: 0, x: 0, y: 0 };

  const onMove = (e) => {
    pointer.x = e.clientX / vw * 2 - 1;
    pointer.y = -(e.clientY / vh * 2 - 1);
    pointer.px = e.clientX;
    pointer.py = e.clientY;
  };
  const ripple = (x, y) => {
    if (reduced) return;
    const d = document.createElement('div');
    d.className = 'tap-ripple';
    d.style.left = `${x}px`;
    d.style.top = `${y}px`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 750);
  };
  const onDown = (e) => {
    if (e.target.closest('a, button, input, textarea, label, select, form')) return;
    const p = pivot.position.clone().project(camera);
    const sx = (p.x + 1) / 2 * vw, sy = (1 - p.y) / 2 * vh;
    const reach = Math.max(70, (scale * 2.5 / (2 * halfH)) * vh * 0.6);
    if (Math.hypot(e.clientX - sx, e.clientY - sy) < reach) {
      // Tap the plane → barrel roll
      if (rollT < 0) rollT = 0;
      if (hint) hint.textContent = 'Nice roll! Now tap anywhere to call it';
    } else {
      // Tap anywhere else → the plane flies over to that spot for a moment
      call.t = 2.4;
      call.x = e.clientX;
      call.y = e.clientY;
      ripple(e.clientX, e.clientY);
      if (hint) hint.textContent = 'It comes when you call. Now scroll down';
    }
  };
  const onSend = () => { flyAway = 2.6; };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('plane:send', onSend);

  let raf = 0, last = performance.now(), time = 0;
  if (import.meta.env.DEV) window.__plane = { pivot, camera, waypoint };

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    // Which section is the reader in?
    const mid = vh * 0.45;
    let i = 0;
    secs.forEach((s, k) => { if (s && s.getBoundingClientRect().top <= mid) i = k; });
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd) i = 5;

    const A = waypoint(i);
    let tx = A.x, ty = A.y, ts = A.s;
    if (i < 5 && secs[i] && secs[i + 1]) {
      const a = secs[i].getBoundingClientRect().top;
      const b = secs[i + 1].getBoundingClientRect().top;
      const t = clamp01((mid - a) / Math.max(1, b - a));
      const e = smooth(clamp01((t - 0.45) / 0.5));
      const B = waypoint(i + 1);
      tx = A.x + (B.x - A.x) * e;
      ty = A.y + (B.y - A.y) * e;
      ts = A.s + (B.s - A.s) * e;
      if (LOOPS[i] && !reduced && e > 0 && e < 1) {
        const th = e * Math.PI * 2, r = Math.min(vh, vw) * 0.16, d = Math.sign(B.x - A.x) || 1;
        tx += Math.sin(th) * r * 0.55 * d;
        ty -= (1 - Math.cos(th)) * r;
      }
    }

    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);
    const target = toWorld(tx, ty);
    if (!reduced && i < 5) { target.x += pointer.sx * halfW * 0.07; target.y += pointer.sy * halfH * 0.06; }

    if (call.t > 0) {
      call.t -= dt;
      const c = toWorld(call.x, call.y);
      target.copy(c);
      ts = Math.max(ts, vw < 760 ? 110 : 170);
    }

    if (flyAway > 0) {
      flyAway -= dt;
      target.set(halfW * 1.5, halfH * 1.4, 0);
      if (flyAway <= 0) landedOnce = false;
    }

    prev.copy(pos);
    pos.lerp(target, reduced ? 1 : 1 - Math.exp(-dt * 3.4));
    scale += (lenToScale(ts) - scale) * (reduced ? 1 : 1 - Math.exp(-dt * 3));
    vel.subVectors(pos, prev).divideScalar(Math.max(dt, 1e-4));

    if (vel.length() / halfH > 0.06) desired.copy(vel).normalize();
    else if (i === 5 && flyAway <= 0) desired.set(-1, -0.05, 0).normalize();
    else desired.set(1, 0.25 + Math.sin(time * 0.8) * 0.15, 0).normalize();
    before.copy(dir);
    dir.lerp(desired, reduced ? 1 : 1 - Math.exp(-dt * 5)).normalize();
    const turn = (before.x * dir.y - before.y * dir.x) / Math.max(dt, 1e-4);
    bank += (Math.max(-1.1, Math.min(1.1, -turn * 0.35)) - bank) * Math.min(1, dt * 4);

    const bob = reduced ? 0 : Math.sin(time * 1.7) * halfH * 0.018;
    pivot.position.set(pos.x, pos.y + bob, 0);
    pivot.lookAt(pos.x + dir.x, pos.y + bob + dir.y, dir.z);
    pivot.scale.setScalar(scale);

    if (rollT >= 0) {
      rollT += dt / 0.85;
      rollAngle = smooth(Math.min(1, rollT)) * Math.PI * 2;
      if (rollT >= 1) { rollT = -1; rollAngle = 0; }
    }
    roll.rotation.z = 0.5 + bank + rollAngle;

    shadow.position.set(pos.x + scale * 0.5, pos.y - scale * 1.4, -1.5);
    shadow.scale.set(scale * 2.6, scale * 1.2, 1);

    // Landing on the boarding pass
    const landed = i === 5 && flyAway <= 0 && pos.distanceTo(target) < halfH * 0.03;
    if (landed && !landedOnce && pass) {
      landedOnce = true;
      pass.classList.remove('unfold');
      void pass.offsetWidth;
      pass.classList.add('unfold');
    }
    if (i < 4) landedOnce = false;

    // No trail on phones: it would run through the text
    if (vw < 760) trailGeo.setDrawRange(0, 0);
    else if (TRAIL && pos.distanceTo(lastDot) > halfH * 0.045) {
      trailPos.copyWithin(3, 0, (TRAIL - 1) * 3);
      trailPos[0] = pos.x - dir.x * scale * 1.1;
      trailPos[1] = pos.y + bob - dir.y * scale * 1.1;
      trailPos[2] = -0.2;
      trailCount = Math.min(TRAIL, trailCount + 1);
      trailGeo.setDrawRange(0, trailCount);
      trailGeo.attributes.position.needsUpdate = true;
      lastDot.copy(pos);
    }

    // Clouds: drift sideways, scroll with parallax, slide away from the cursor
    const tanHalf = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const band = vh * 1.7;
    for (const g of clouds) {
      const u = g.userData;
      const hH = tanHalf * (camera.position.z - u.z);
      const hW = hH * camera.aspect;
      if (!reduced) u.nx += u.drift * dt * 2;
      if (u.nx > 1.3) u.nx = -1.3;
      const syRaw = (u.ny * band - window.scrollY * u.par) % band;
      const sy = (syRaw < 0 ? syRaw + band : syRaw) - vh * 0.35;
      const sx = (u.nx + 1) / 2 * vw;
      const near = Math.abs(sx - pointer.px) < 180 && Math.abs(sy - pointer.py) < 120;
      const pushTo = near && !reduced ? Math.sign(sx - pointer.px || 1) * 0.22 : 0;
      u.push += (pushTo - u.push) * Math.min(1, dt * 2.5);
      g.position.set((u.nx + u.push) * hW, -(sy / vh * 2 - 1) * hH, u.z);
      g.scale.setScalar(u.size * Math.sqrt(hH / halfH) * halfH * 0.16);
      if (!reduced) g.rotation.y += u.spin * dt;
    }

    renderer.render(scene, camera);

    // Altitude readout
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const prog = Math.min(1, window.scrollY / maxS);
    const alt = landed || atEnd ? 'LANDED' : `ALT ${(Math.round((1 - prog) * 120) * 100).toLocaleString('en-US')} ft`;
    if (altEl && alt !== lastAlt) { altEl.textContent = alt; lastAlt = alt; }
    const wp = `· ${NAMES[i]}`;
    if (wpEl && wp !== lastWp) { wpEl.textContent = wp; lastWp = wp; }

    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('plane:send', onSend);
    [wingGeo, keelGeo, stripeGeo, edgesGeo, shadowGeo, trailGeo, puffGeo].forEach((g) => g.dispose());
    [cloudMat, paperMat, keelMat, creaseMat, accentMat, shadowMat, trailMat, shadowTex, dotTex].forEach((m) => m.dispose());
    renderer.dispose();
  };
}
