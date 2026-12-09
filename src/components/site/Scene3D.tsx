'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Palette = { a: number; b: number; c: number; dark: boolean };
const palette = (el?: Element | null): Palette => {
  const dark = (el?.closest('[data-theme]') ?? document.documentElement).getAttribute('data-theme') === 'dark';
  return dark ? { a: 0xbcd0ff, b: 0x5eead4, c: 0x60a5fa, dark } : { a: 0x2f5bff, b: 0x0ea5a0, c: 0x38bdf8, dark };
};
type Ctx = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; recolor: (fn: (p: Palette) => void) => void };
type Frame = (t: number, mouse: { x: number; y: number }) => void;

/** Shared setup: renderer, resize, pause off screen, theme colours, cleanup. */
function useThree(build: (ctx: Ctx) => Frame, camZ: number) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current; if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { return; }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100); camera.position.z = camZ;
    const painters: ((p: Palette) => void)[] = [];
    const frame = build({ scene, camera, recolor: (fn) => { painters.push(fn); } });
    const mouse = { x: 0, y: 0 }, target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect(); target.x = ((e.clientX - r.left) / r.width - 0.5) * 2; target.y = ((e.clientY - r.top) / r.height - 0.5) * 2; };
    window.addEventListener('pointermove', onMove, { passive: true });
    const resize = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    const paint = () => { const p = palette(el); painters.forEach((f) => f(p)); };
    const mo = new MutationObserver(paint);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    paint();
    let raf = 0, visible = true; const t0 = performance.now();
    const loop = (now: number) => {
      raf = 0; if (!visible) return;
      mouse.x += (target.x - mouse.x) * 0.05; mouse.y += (target.y - mouse.y) * 0.05;
      frame((now - t0) / 1000, mouse); renderer.render(scene, camera);
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); });
    io.observe(el); raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mo.disconnect(); window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose()); });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [build, camZ]);
  return host;
}

/* ───────────────────────── HERO ───────────────────────── */
export function HeroScene({ className }: { className?: string }) {
  const host = useThree(buildHero, 14);
  return <div ref={host} className={className} aria-hidden />;
}

const WAVE_VERT = `
uniform float uTime; uniform vec2 uMouse; uniform float uSize; uniform float uAmp;
varying float vH; varying float vFade;
void main(){
  vec3 p = position;
  float w = sin(p.x*0.45 + uTime*0.9)*0.55 + sin(p.z*0.55 - uTime*0.7)*0.45 + sin((p.x+p.z)*0.3 + uTime*0.5)*0.5;
  float d = distance(p.xz, uMouse);
  w += sin(d*1.6 - uTime*3.0) * exp(-d*0.35) * 0.9;
  p.y += w * uAmp;
  vH = w;
  vFade = smoothstep(19.0, 6.0, abs(p.x)) * smoothstep(-14.0, -3.0, p.z);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (14.0 / -mv.z) * (0.75 + 0.25 * (w + 1.0));
  gl_Position = projectionMatrix * mv;
}`;
const WAVE_FRAG = `
uniform vec3 uA; uniform vec3 uB; uniform float uAlpha;
varying float vH; varying float vFade;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r = length(c);
  if (r > 0.5) discard;
  float soft = smoothstep(0.5, 0.05, r);
  vec3 col = mix(uA, uB, clamp(vH * 0.5 + 0.5, 0.0, 1.0));
  gl_FragColor = vec4(col, soft * uAlpha * vFade);
}`;

function buildHero({ scene, camera, recolor }: Ctx): Frame {
  camera.position.set(0, 3.2, 13); camera.lookAt(0, -2.2, 0);
  const root = new THREE.Group(); scene.add(root);

  const layer = (cols: number, rows: number, w: number, d: number, size: number, amp: number, alpha: number, y: number, z: number) => {
    const pos = new Float32Array(cols * rows * 3);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const k = (i * rows + j) * 3; pos[k] = (i / (cols - 1) - 0.5) * w; pos[k + 1] = 0; pos[k + 2] = (j / (rows - 1) - 0.5) * d; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: WAVE_VERT, fragmentShader: WAVE_FRAG,
      uniforms: { uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(99, 99) }, uSize: { value: size }, uAmp: { value: amp }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uAlpha: { value: alpha } } });
    const pts = new THREE.Points(g, m); pts.position.set(0, y, z); root.add(pts); return m;
  };
  const front = layer(150, 70, 40, 24, 5.2, 1.0, 0.95, -5.4, 0);
  const back = layer(100, 40, 40, 24, 3.4, 1.5, 0.55, -3.2, -6);

  // flowing light ribbons above the waves
  const RIB = 6, SEG = 120;
  const ribbons = Array.from({ length: RIB }, (_, r) => {
    const pos = new Float32Array(SEG * 3), col = new Float32Array(SEG * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const line = new THREE.Line(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5 - r * 0.04, depthWrite: false })); root.add(line);
    return { pos, col, g, r };
  });

  // drifting glow motes
  const mn = 90, mp = new Float32Array(mn * 3), mseed = Array.from({ length: mn }, () => Math.random() * 100);
  for (let i = 0; i < mn; i++) { mp[i * 3] = (Math.random() - 0.5) * 30; mp[i * 3 + 1] = (Math.random() - 0.2) * 9; mp[i * 3 + 2] = -6 + Math.random() * 8; }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ size: 0.12, transparent: true, opacity: 0.55, depthWrite: false })); root.add(motes);

  let ca = new THREE.Color(), cb = new THREE.Color();
  recolor((p) => {
    ca = new THREE.Color(p.a); cb = new THREE.Color(p.b);
    front.uniforms.uA.value.setHex(p.dark ? 0x93b4ff : 0x2f5bff); front.uniforms.uB.value.setHex(p.dark ? 0x5eead4 : 0x22c3d6);
    back.uniforms.uA.value.setHex(p.dark ? 0x6b8cff : 0x7aa2ff); back.uniforms.uB.value.setHex(p.dark ? 0x38bdf8 : 0x38bdf8);
    motes.material.color.setHex(p.a);
  });

  const mouseW = new THREE.Vector2(99, 99);
  return (t, m) => {
    front.uniforms.uTime.value = t; back.uniforms.uTime.value = t * 0.8;
    mouseW.set(m.x * 14, 4 + m.y * 8); front.uniforms.uMouse.value.lerp(mouseW, 0.15);
    ribbons.forEach(({ pos, col, g, r }) => {
      for (let i = 0; i < SEG; i++) {
        const u = i / (SEG - 1), x = (u - 0.5) * 34;
        const y = -1.2 + r * 0.55 + Math.sin(x * 0.28 + t * (0.5 + r * 0.07) + r) * (0.9 + r * 0.18) + Math.sin(x * 0.6 - t * 0.7 + r * 2) * 0.25;
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = -4 - r * 0.7;
        const f = Math.sin(u * Math.PI); const c = r % 2 ? ca : cb;
        col[i * 3] = c.r * f; col[i * 3 + 1] = c.g * f; col[i * 3 + 2] = c.b * f;
      }
      g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
    });
    const arr = mg.attributes.position.array as Float32Array;
    for (let i = 0; i < mn; i++) { arr[i * 3 + 1] += Math.sin(t * 0.5 + mseed[i]) * 0.003; arr[i * 3] += 0.004; if (arr[i * 3] > 15) arr[i * 3] = -15; }
    mg.attributes.position.needsUpdate = true;
    root.rotation.y = m.x * 0.05; root.position.y = Math.min(window.scrollY, 700) * 0.004;
  };
}

/* ───────────────────────── GLOBE ───────────────────────── */
const CITIES: [number, number][] = [[51.5, -0.1], [51.9, 4.5], [25.2, 55.3], [31.2, 121.5], [40.7, -74], [1.35, 103.8], [24.9, 67], [-33.9, 151.2], [19.4, -99.1], [-23.5, -46.6]];
const ROUTES: [number, number][] = [[0, 4], [1, 2], [2, 3], [3, 5], [0, 2], [4, 7], [1, 6], [5, 7], [4, 9], [8, 0]];
const ll = (lat: number, lon: number, r: number) => { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); };
// rough continent blobs: [lat, lon, half-height°, half-width°]
const LAND: [number, number, number, number][] = [[45, -100, 24, 36], [62, -45, 10, 18], [-14, -60, 26, 17], [52, 15, 13, 26], [5, 20, 32, 30], [45, 90, 27, 58], [22, 78, 13, 14], [-25, 134, 12, 22], [-3, 115, 8, 16]];
const onLand = (lat: number, lon: number) => LAND.some(([la, lo, h, w]) => { const dx = (lon - lo) / w, dy = (lat - la) / h; return dx * dx + dy * dy < 0.8 + 0.25 * Math.sin(lat * 0.9 + lon * 0.7); });

export function GlobeScene({ className }: { className?: string }) {
  const host = useThree(buildGlobe, 5.6);
  return <div ref={host} className={className} aria-hidden />;
}

function buildGlobe({ scene, camera, recolor }: Ctx): Frame {
  camera.position.set(0, 0.5, 5.6);
  const R = 1.5;
  const mats = {
    core: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.94 }),
    grid: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.16 }),
    land: new THREE.PointsMaterial({ size: 0.03, transparent: true, opacity: 0.95, depthWrite: false }),
    sea: new THREE.PointsMaterial({ size: 0.012, transparent: true, opacity: 0.35, depthWrite: false }),
    arc: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55 }),
    city: new THREE.MeshBasicMaterial(),
    pulse: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }),
    mover: new THREE.MeshBasicMaterial(),
    stars: new THREE.PointsMaterial({ size: 0.02, transparent: true, opacity: 0.7, depthWrite: false }),
  };
  const halo = new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(0x60a5fa) } },
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 vN; uniform vec3 c; void main(){ float i = pow(0.72 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(c, 1.0) * i; }',
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.22, 48, 48), halo));

  const globe = new THREE.Group(); scene.add(globe);
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.995, 48, 36), mats.core));

  // graticule
  const gl: number[] = [];
  for (let lat = -60; lat <= 60; lat += 30) for (let lo = 0; lo < 360; lo += 6) { const a = ll(lat, lo, R), b = ll(lat, lo + 6, R); gl.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  for (let lo = 0; lo < 360; lo += 30) for (let lat = -84; lat < 84; lat += 6) { const a = ll(lat, lo, R), b = ll(lat + 6, lo, R); gl.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3)); globe.add(new THREE.LineSegments(gg, mats.grid));

  // dotted continents + faint sea dots
  const land: number[] = [], sea: number[] = []; const N = 9000;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const lat = Math.asin(y) * 180 / Math.PI, lon = ((Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180 / Math.PI) + 360) % 360 - 180;
    const v = ll(lat, lon, R * 1.004);
    (onLand(lat, lon) ? land : sea).push(v.x, v.y, v.z);
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(land, 3));
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sea.filter((_, i) => i % 9 < 3), 3));
  globe.add(new THREE.Points(lg, mats.land)); globe.add(new THREE.Points(sg, mats.sea));

  // cities with pulsing rings
  const pulses: { m: THREE.Mesh; ph: number }[] = [];
  CITIES.forEach(([la, lo], i) => {
    const p = ll(la, lo, R * 1.01);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), mats.city); dot.position.copy(p); globe.add(dot);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.055, 32), mats.pulse); ring.position.copy(p); ring.lookAt(p.clone().multiplyScalar(2)); globe.add(ring); pulses.push({ m: ring, ph: i * 0.6 });
  });

  // routes: arc + comet with fading trail
  const TR = 26;
  const routes = ROUTES.map(([a, b], i) => {
    const A = ll(...CITIES[a], R * 1.01), B = ll(...CITIES[b], R * 1.01);
    const mid = A.clone().add(B).multiplyScalar(0.5).normalize().multiplyScalar(R + A.distanceTo(B) * 0.42);
    const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), mats.arc));
    const tp = new Float32Array(TR * 3), tc = new Float32Array(TR * 3);
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('color', new THREE.BufferAttribute(tc, 3));
    const trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); globe.add(trail);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), mats.mover); globe.add(head);
    return { curve, tp, tc, tg, head, off: i / ROUTES.length, sp: 0.1 + (i % 4) * 0.02 };
  });

  // stars
  const sp = new Float32Array(420 * 3);
  for (let i = 0; i < 420; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(7 + Math.random() * 6); sp.set([v.x, v.y, v.z], i * 3); }
  const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const stars = new THREE.Points(sgeo, mats.stars); scene.add(stars);

  globe.rotation.z = 0.28; globe.rotation.x = 0.25;
  let col = new THREE.Color(0x5eead4);
  recolor((p) => {
    mats.core.color.setHex(p.dark ? 0x0a1150 : 0x1b2f9a); mats.grid.color.setHex(p.a); mats.land.color.setHex(p.a); mats.sea.color.setHex(p.c);
    mats.arc.color.setHex(p.b); mats.city.color.setHex(p.b); mats.pulse.color.setHex(p.b); mats.mover.color.setHex(0xffffff); mats.stars.color.setHex(p.a);
    halo.uniforms.c.value.setHex(p.c); col = new THREE.Color(p.b);
  });

  return (t, m) => {
    globe.rotation.y = t * 0.12 + m.x * 0.5; globe.rotation.x = 0.25 + m.y * 0.25;
    stars.rotation.y = t * 0.01;
    pulses.forEach((p) => { const s = 1 + ((t * 0.7 + p.ph) % 2) * 1.6; p.m.scale.setScalar(s); (p.m.material as THREE.MeshBasicMaterial).opacity = 0.6 * Math.max(0, 1 - (s - 1) / 3.2); });
    routes.forEach((r) => {
      const u = (t * r.sp + r.off) % 1; r.head.position.copy(r.curve.getPoint(u));
      for (let k = 0; k < TR; k++) { const uu = Math.max(0, u - (k / TR) * 0.16); const p = r.curve.getPoint(uu); r.tp[k * 3] = p.x; r.tp[k * 3 + 1] = p.y; r.tp[k * 3 + 2] = p.z; const f = (1 - k / TR) ** 2 * (u > 0.02 ? 1 : 0); r.tc[k * 3] = col.r * f; r.tc[k * 3 + 1] = col.g * f; r.tc[k * 3 + 2] = col.b * f; }
      r.tg.attributes.position.needsUpdate = true; r.tg.attributes.color.needsUpdate = true;
    });
  };
}
