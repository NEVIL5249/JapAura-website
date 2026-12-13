import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/*
  Two real 3D phones rendered into one fixed, transparent, full-viewport canvas.

  The canvas works in CSS pixels: the camera sits at the distance where 1 world unit == 1px
  on the z=0 plane, so every phone can be placed straight from a DOM element's
  getBoundingClientRect(). The page layout stays the source of truth — the hero "slots"
  and the statement-section landing slot decide where the phones are, and this module
  only adds depth, light and motion on top.
*/

const RATIO = 1481 / 720; // screenshot aspect (height / width)
const DEPTH = 0.09; // body thickness, as a fraction of the phone's width
const BEVEL = 0.014;
const CORNER = 0.138; // corner radius of the screenshots' rounded outline (≈ 0.145 × width)

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
const bezD = (a, b, c, d, t) => {
  const u = 1 - t;
  return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
};

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* Soft contact shadow: an analytic falloff that is fully transparent well before the
   plane's edges, so it can never show up as a visible rectangle. */
function shadowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 } },
    transparent: true,
    depthWrite: false,
    clipping: true,
    vertexShader: /* glsl */ `
      #include <clipping_planes_pars_vertex>
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        #include <clipping_planes_vertex>
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      #include <clipping_planes_pars_fragment>
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        #include <clipping_planes_fragment>
        vec2 p = (vUv - 0.5) * 2.0;
        float d = length(vec2(p.x, p.y * 0.92));
        float a = 1.0 - smoothstep(0.15, 0.95, d);
        gl_FragColor = vec4(0.09, 0.05, 0.03, a * a * uOpacity);
      }
    `,
  });
}

/* Screen: the screenshot itself at its exact colours, plus a very faint, narrow glass
   reflection (added in display space so it never washes the screen out). */
function screenMaterial(map) {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: map },
      uOpacity: { value: 0 },
      uSheen: { value: 0 },
    },
    transparent: true,
    clipping: true,
    vertexShader: /* glsl */ `
      #include <clipping_planes_pars_vertex>
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        #include <clipping_planes_vertex>
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      #include <clipping_planes_pars_fragment>
      uniform sampler2D map;
      uniform float uOpacity;
      uniform float uSheen;
      varying vec2 vUv;
      void main() {
        #include <clipping_planes_fragment>
        vec4 c = texture2D(map, vUv);
        if (c.a < 0.01) discard;
        gl_FragColor = vec4(c.rgb, c.a * uOpacity);
        #include <colorspace_fragment>
        float band = vUv.x * 0.6 - vUv.y * 0.4 + uSheen;
        float sheen = exp(-pow((band - 0.15) / 0.05, 2.0)) * 0.045;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), sheen);
      }
    `,
  });
}

/* "How it works" screen: wipes between two screenshots and draws small, precisely placed
   overlays on top (coordinates are in screenshot pixels, 720×1481):
   step 1 — the Radhe Radhe card gets a saffron selection outline and a tap ripple
   step 2 — tap ripples on the screen, with a pulse at the end of the counter ring
   step 3 — the counter ring breathes and a light travels around it (a completed round) */
function stepScreenMaterial(mapA, mapB) {
  return new THREE.ShaderMaterial({
    uniforms: {
      mapA: { value: mapA },
      mapB: { value: mapB },
      uOpacity: { value: 0 },
      uSheen: { value: 0 },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uSelect: { value: 0 },
      uTap: { value: 0 },
      uDone: { value: 0 },
    },
    transparent: true,
    clipping: true,
    vertexShader: /* glsl */ `
      #include <clipping_planes_pars_vertex>
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        #include <clipping_planes_vertex>
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      #include <clipping_planes_pars_fragment>
      uniform sampler2D mapA;
      uniform sampler2D mapB;
      uniform float uOpacity;
      uniform float uSheen;
      uniform float uMix;
      uniform float uTime;
      uniform float uSelect;
      uniform float uTap;
      uniform float uDone;
      varying vec2 vUv;
      const vec2 SZ = vec2(720.0, 1481.0);
      const float TAU = 6.2831853;

      float sdRoundBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      void main() {
        #include <clipping_planes_fragment>
        vec4 a = texture2D(mapA, vUv);
        vec4 b = texture2D(mapB, vUv);
        // Soft top-to-bottom wipe from screen A to screen B
        float t = uMix * 1.3 - 0.15;
        float k = smoothstep(t - 0.08, t + 0.08, 1.0 - vUv.y);
        vec4 c = mix(b, a, k);
        if (c.a < 0.01) discard;
        gl_FragColor = vec4(c.rgb, c.a * uOpacity);
        #include <colorspace_fragment>

        vec3 col = gl_FragColor.rgb;
        vec2 px = vec2(vUv.x, 1.0 - vUv.y) * SZ;
        vec3 saffron = vec3(0.976, 0.588, 0.235);
        vec3 ringC = vec3(0.965, 0.698, 0.31);

        // Step 1: select Radhe Radhe
        float sel = uSelect * k;
        if (sel > 0.001) {
          float d = sdRoundBox(px - vec2(358.0, 553.5), vec2(294.0, 83.5), 26.0);
          float stroke = 1.0 - smoothstep(1.5, 3.5, abs(d));
          float glow = exp(-max(d, 0.0) / 16.0) * step(0.0, d);
          float breathe = 0.8 + 0.2 * sin(uTime * 2.4);
          col = mix(col, saffron, stroke * 0.95 * sel);
          col += saffron * glow * 0.22 * breathe * sel;
          float ph = fract(uTime / 2.6);
          float rr = length(px - vec2(122.0, 553.5));
          float rip = exp(-pow((rr - ph * 300.0) / 7.0, 2.0)) * pow(1.0 - ph, 1.5) * step(d, 0.0);
          col = mix(col, saffron, rip * 0.35 * sel);
        }

        // Step 2: tap anywhere to count
        float tap = uTap * (1.0 - k);
        if (tap > 0.001) {
          float ph = fract(uTime / 1.15);
          float dd = length(px - vec2(468.0, 1150.0));
          float press = exp(-dd / 26.0) * (1.0 - smoothstep(0.0, 0.35, ph));
          float ring = exp(-pow((dd - ph * 170.0) / 5.0, 2.0)) * pow(1.0 - ph, 1.6);
          col = mix(col, vec3(1.0), clamp(press * 0.45 + ring * 0.55, 0.0, 1.0) * tap);
          float pulse = exp(-length(px - vec2(391.0, 905.0)) / 14.0) * pow(1.0 - ph, 2.0);
          col += ringC * pulse * 0.9 * tap;
        }

        // Step 3: complete your mala
        float done = uDone * (1.0 - k);
        if (done > 0.001) {
          vec2 q = px - vec2(357.0, 710.0);
          float rd = abs(length(q) - 198.0);
          float glow = exp(-rd / 16.0) * (0.55 + 0.45 * sin(uTime * 2.0));
          float ang = atan(q.x, -q.y);
          float head = mod(uTime * 1.8, TAU);
          float behind = mod(head - ang + TAU, TAU);
          float comet = exp(-behind * 2.2) * exp(-pow(rd / 7.0, 2.0));
          col += ringC * glow * 0.3 * done;
          col = mix(col, vec3(1.0, 0.86, 0.6), clamp(comet, 0.0, 1.0) * 0.9 * done);
          float halo = exp(-length(px - vec2(356.0, 1097.0)) / 38.0);
          col += saffron * halo * 0.3 * (0.6 + 0.4 * sin(uTime * 2.0)) * done;
        }

        float band = vUv.x * 0.6 - vUv.y * 0.4 + uSheen;
        float sheen = exp(-pow((band - 0.15) / 0.05, 2.0)) * 0.045;
        gl_FragColor.rgb = mix(col, vec3(1.0), sheen);
      }
    `,
  });
}

function buildGeometries() {
  const H = RATIO;
  const d = DEPTH - BEVEL * 2;
  const body = new THREE.ExtrudeGeometry(
    roundedRectShape(0.985 - BEVEL * 2, H - 0.015 - BEVEL * 2, CORNER - BEVEL),
    { depth: d, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 6, curveSegments: 36 }
  );
  body.translate(0, 0, -d / 2); // centre: z ∈ [-DEPTH/2, DEPTH/2]

  const screen = new THREE.PlaneGeometry(1, H);

  const bump = new THREE.ExtrudeGeometry(roundedRectShape(0.36, 0.36, 0.09), {
    depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 4, curveSegments: 20,
  });
  const lens = new THREE.CylinderGeometry(0.062, 0.062, 0.02, 40);
  lens.rotateX(Math.PI / 2);
  const button = new THREE.BoxGeometry(0.014, 1, DEPTH * 0.38);
  const shadow = new THREE.PlaneGeometry(1.25, H * 1.08);
  return { body, screen, bump, lens, button, shadow };
}

function buildPhone(geo, screen, clipPlanes) {
  const clip = clipPlanes || [];
  const frame = new THREE.MeshStandardMaterial({
    color: 0x1d1d20, metalness: 0.85, roughness: 0.3, clippingPlanes: clip,
  });
  const back = new THREE.MeshStandardMaterial({
    color: 0x161618, metalness: 0.4, roughness: 0.5, clippingPlanes: clip,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: 0x0b0908, metalness: 0.2, roughness: 0.08, clippingPlanes: clip,
  });
  screen.clippingPlanes = clip;

  const group = new THREE.Group();

  // ExtrudeGeometry groups: 0 = front/back caps, 1 = sides
  const body = new THREE.Mesh(geo.body, [back, frame]);
  group.add(body);

  const screenMesh = new THREE.Mesh(geo.screen, screen);
  screenMesh.position.z = DEPTH / 2 + 0.004;
  screenMesh.renderOrder = 2;
  group.add(screenMesh);

  // Camera bump on the back (appears top-left when the phone is turned around)
  const bump = new THREE.Mesh(geo.bump, frame);
  bump.rotation.y = Math.PI;
  bump.position.set(0.2, RATIO / 2 - 0.3, -DEPTH / 2);
  group.add(bump);
  [[0.12, RATIO / 2 - 0.22], [0.12, RATIO / 2 - 0.38], [0.28, RATIO / 2 - 0.3]].forEach(([x, y]) => {
    const l = new THREE.Mesh(geo.lens, glass);
    l.position.set(x, y, -DEPTH / 2 - 0.022);
    group.add(l);
  });

  // Side buttons
  [[0.5, 0.42, 0.2], [0.5, 0.18, 0.12], [-0.5, 0.36, 0.14]].forEach(([x, y, h]) => {
    const b = new THREE.Mesh(geo.button, frame);
    b.scale.y = h;
    b.position.set(x * 0.985 + Math.sign(x) * 0.004, y, 0);
    group.add(b);
  });

  // Soft contact shadow behind the phone
  const shadowMat = shadowMaterial();
  shadowMat.clippingPlanes = clip;
  const shadow = new THREE.Mesh(geo.shadow, shadowMat);
  shadow.renderOrder = -1;

  return {
    group,
    shadow,
    materials: { frame, back, glass, screen, shadowMat },
    setOpacity(o) {
      const fading = o < 0.999;
      [frame, back, glass].forEach((m) => {
        if (m.transparent !== fading) {
          m.transparent = fading;
          m.needsUpdate = true;
        }
        m.opacity = o;
      });
      screen.uniforms.uOpacity.value = o;
      shadowMat.uniforms.uOpacity.value = o * 0.35;
    },
  };
}

export function createPhoneScene({ canvas, els, reducedMotion, onReady }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;
  renderer.autoClear = false;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // One scene per phone: the back phone renders first, then depth is cleared so the front
  // phone always layers cleanly on top (like stacked images) instead of intersecting it.
  const makeScene = () => {
    const sc = new THREE.Scene();
    sc.environment = envTex;
    sc.environmentIntensity = 0.7;
    const key = new THREE.DirectionalLight(0xfff4ea, 1.2);
    key.position.set(-1, 1.2, 1.6);
    const rim = new THREE.DirectionalLight(0xffffff, 0.8); // subtle edge highlight
    rim.position.set(1.4, 0.6, -0.4);
    sc.add(key, rim);
    return sc;
  };
  const scenes = [makeScene(), makeScene(), makeScene()];

  const FOV = 20;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 10000);
  let vw = 0;
  let vh = 0;

  const resize = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(vw, vh, false);
    const dist = vh / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.aspect = vw / vh;
    camera.position.set(0, 0, dist);
    // Tight depth range around the z=0 plane → plenty of depth precision (no z-fighting)
    camera.near = dist * 0.45;
    camera.far = dist * 1.8;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  // Counter phone is clipped at the statement section's bottom edge (its "half-sunk" landing)
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e6);

  const geo = buildGeometries();
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const loadTex = (url) =>
    new Promise((res, rej) =>
      loader.load(
        url,
        (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = maxAniso;
          res(t);
        },
        undefined,
        rej
      )
    );

  let phones = null;
  let howPhone = null;
  // The intro waits for start() (called when the loader lifts); until then the phones stay hidden
  let introStart = Infinity;
  let startRequested = false;
  let disposed = false;
  const desktop = window.matchMedia('(min-width: 1280px)');

  // Pointer parallax
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, hx: 0, hy: 0 };
  const onPointer = (e) => {
    pointer.x = (e.clientX / vw) * 2 - 1;
    pointer.y = (e.clientY / vh) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const ready = Promise.all([loadTex('/screens/mantras.webp'), loadTex('/screens/counter.webp')]).then(([tm, tc]) => {
    if (disposed) return;
    const mantras = buildPhone(geo, screenMaterial(tm), null);
    const counter = buildPhone(geo, screenMaterial(tc), [clipPlane]);
    scenes[0].add(mantras.shadow, mantras.group);
    scenes[1].add(counter.shadow, counter.group);
    const how = buildPhone(geo, stepScreenMaterial(tm, tc), null);
    scenes[2].add(how.shadow, how.group);
    phones = [
      { ...mantras, el: () => els.mantras, baseRotZ: -7, phase: 0, introDelay: 0, introYaw: -0.4 },
      { ...counter, el: () => els.start, baseRotZ: 3, phase: 1.7, introDelay: 140, introYaw: 0.4 },
    ];
    howPhone = { ...how, fx: { select: 0, tap: 0, done: 0 } };

    // Compile every shader variant now, while the loader is up, so the intro never stutters
    [mantras, counter, how].forEach((p, i) => {
      p.setOpacity(1);
      renderer.compile(scenes[i], camera);
      p.setOpacity(0.5);
      renderer.compile(scenes[i], camera);
      p.setOpacity(0);
    });

    if (startRequested) introStart = performance.now() + 120;
    onReady?.();
  });

  const toWorld = (sx, sy) => [sx - vw / 2, vh / 2 - sy];
  let wasVisible = true;

  const place = (p, cx, cy, width, rot, opacity) => {
    const [wx, wy] = toWorld(cx, cy);
    p.group.position.set(wx, wy, 0);
    p.group.scale.setScalar(width);
    p.group.rotation.set(rot.x, rot.y, THREE.MathUtils.degToRad(rot.z), 'ZXY');
    p.shadow.position.set(wx + width * 0.07, wy - width * 0.12, -width * 0.6);
    p.shadow.scale.setScalar(width);
    p.shadow.rotation.set(0, 0, THREE.MathUtils.degToRad(rot.z));
    p.materials.screen.uniforms.uSheen.value = -rot.y * 0.55 + rot.x * 0.35;
    p.setOpacity(opacity);
  };

  function tick(now) {
    if (!phones || disposed) return;
    const wrap = els.wrap?.getBoundingClientRect();
    const howSec = els.howSection?.getBoundingClientRect();
    const howSlot = els.how?.getBoundingClientRect();
    const heroVis = !!wrap && wrap.bottom > -50 && wrap.top < vh + 50;
    const howVis = !!howSec && !!howSlot && howSlot.width > 0 && howSec.bottom > -50 && howSec.top < vh + 50;
    if (!heroVis && !howVis) {
      if (wasVisible) renderer.clear();
      wasVisible = false;
      return;
    }
    wasVisible = true;

    // Pointer damping (fades out as you scroll away from the hero)
    const heroFade = clamp01(1 - window.scrollY / (vh * 0.8));
    const pk = reducedMotion ? 0 : heroFade;
    pointer.sx += (pointer.x * pk - pointer.sx) * 0.06;
    pointer.sy += (pointer.y * pk - pointer.sy) * 0.06;
    const hk = reducedMotion ? 0 : 1;
    pointer.hx += (pointer.x * hk - pointer.hx) * 0.06;
    pointer.hy += (pointer.y * hk - pointer.hy) * 0.06;

    if (heroVis) phones.forEach((p, i) => {
      const el = p.el();
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0) return;

      // Intro: rise, turn to face front, fade in
      const it = reducedMotion ? 1 : clamp01((now - introStart - p.introDelay) / 1700);
      const ie = easeOutQuart(it);
      const introY = (1 - ie) * 110;
      const introYaw = (1 - ie) * p.introYaw;
      const introPitch = (1 - ie) * 0.18;
      const introScale = lerp(0.9, 1, ie);
      const opacity = reducedMotion ? 1 : easeOutQuart(clamp01((now - introStart - p.introDelay) / 900));

      // Idle float + sway
      const tt = now / 1000;
      const floatY = reducedMotion ? 0 : Math.sin(tt * 0.9 + p.phase) * 6 * ie;
      const swayY = reducedMotion ? 0 : Math.sin(tt * 0.55 + p.phase) * 0.05 * ie;
      const swayX = reducedMotion ? 0 : Math.cos(tt * 0.5 + p.phase) * 0.025 * ie;

      let cx = r.left + r.width / 2;
      let cy = r.top + r.height / 2 + introY + floatY;
      let width = r.width * introScale;
      const rot = {
        x: introPitch + swayX + pointer.sy * 0.12,
        y: introYaw + swayY + pointer.sx * 0.22,
        z: p.baseRotZ,
      };

      // Mantras phone: gentle tilt-back parallax as the hero scrolls away
      if (i === 0) rot.x += (1 - heroFade) * 0.3;

      // Counter phone: the scroll journey into the statement section (desktop)
      let shadowK = 1;
      if (i === 1) {
        clipPlane.constant = 1e6;
        const end = els.end;
        if (desktop.matches && end) {
          const e = end.getBoundingClientRect();
          const section = end.closest('section')?.getBoundingClientRect();
          if (e.width > 0 && section) {
            const sx = cx;
            const sy = r.top + r.height / 2 + introY;
            const ex = e.left + e.width / 2;
            const ey = e.top + e.height / 2;
            const endScroll = Math.max(1, section.bottom + window.scrollY - vh);
            const t = easeInOutSine(clamp01(window.scrollY / endScroll));

            const dy = ey - sy;
            const c1x = sx, c1y = sy + dy * 0.18;
            const c2x = ex, c2y = sy + dy * 0.38;
            cx = bez(sx, c1x, c2x, ex, t);
            cy = bez(sy, c1y, c2y, ey, t) + floatY * (1 - t);

            const tx = bezD(sx, c1x, c2x, ex, t);
            const ty = bezD(sy, c1y, c2y, ey, t);
            const bank = (tx / (Math.hypot(tx, ty) || 1)) * 4;

            width = lerp(width, e.width, t);
            rot.z = lerp(p.baseRotZ, -8, t) + bank;
            // Gentle 3D tilt mid-flight, settling flat on landing
            rot.y = lerp(rot.y, 0, t) + Math.sin(Math.PI * t) * 0.22;
            rot.x = lerp(rot.x, 0, t) + Math.sin(Math.PI * t) * 0.08;

            // Clip at the section bottom: keep only what's above it (world y grows upward)
            const [, bottomWorldY] = toWorld(0, section.bottom);
            clipPlane.constant = -bottomWorldY;
            shadowK = 1 - t;
          }
        }
      }

      place(p, cx, cy, width, rot, opacity);
      p.materials.shadowMat.uniforms.uOpacity.value *= shadowK;
    });

    // "How it works": the pinned phone follows the section's scroll progress
    if (howVis) {
      const p = howPhone;
      const total = Math.max(1, howSec.height - vh);
      const seg = clamp01(-howSec.top / total) * 3;
      const s0 = smooth(0.86, 1.14, seg); // step 1 → 2
      const s1 = smooth(1.86, 2.14, seg); // step 2 → 3
      const step = seg < 1 ? 0 : seg < 2 ? 1 : 2;
      const enter = reducedMotion ? 1 : easeOutQuart(clamp01((vh - howSec.top) / (vh * 0.75)));
      const tt = now / 1000;
      const floatY = reducedMotion ? 0 : Math.sin(tt * 0.9) * 6;
      const sway = reducedMotion ? 0 : Math.sin(tt * 0.55) * 0.04;

      const rot = {
        // A gentle turn while the screen changes, then it settles into each step's pose
        y: lerp(lerp(-0.12, 0.1, s0), -0.04, s1) + Math.sin(Math.PI * s0) * 0.22 - Math.sin(Math.PI * s1) * 0.22
          - (1 - enter) * 0.45 + pointer.hx * 0.18 + sway,
        x: 0.05 + (1 - enter) * 0.3 + pointer.hy * 0.1,
        z: lerp(lerp(-4, 3, s0), -1.5, s1),
      };

      const u = p.materials.screen.uniforms;
      u.uMix.value = s0;
      u.uTime.value = reducedMotion ? 0 : tt;
      p.fx.select += ((step === 0 ? 1 : 0) - p.fx.select) * 0.08;
      p.fx.tap += ((step === 1 ? 1 : 0) - p.fx.tap) * 0.08;
      p.fx.done += ((step === 2 ? 1 : 0) - p.fx.done) * 0.08;
      u.uSelect.value = p.fx.select;
      u.uTap.value = p.fx.tap;
      u.uDone.value = p.fx.done;

      place(
        p,
        howSlot.left + howSlot.width / 2,
        howSlot.top + howSlot.height / 2 + floatY + (1 - enter) * 80,
        howSlot.width * lerp(0.92, 1, enter),
        rot,
        enter
      );
    }

    phones[0].group.visible = phones[0].shadow.visible = heroVis;
    phones[1].group.visible = phones[1].shadow.visible = heroVis;
    howPhone.group.visible = howPhone.shadow.visible = howVis;

    renderer.clear();
    if (heroVis) {
      renderer.render(scenes[0], camera);
      renderer.clearDepth();
      renderer.render(scenes[1], camera);
    }
    if (howVis) {
      renderer.clearDepth();
      renderer.render(scenes[2], camera);
    }
  }

  function dispose() {
    disposed = true;
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointer);
    scenes.forEach((sc) => sc.traverse((o) => {
      if (o.material) [].concat(o.material).forEach((m) => {
        m.map?.dispose?.();
        ['map', 'mapA', 'mapB'].forEach((k) => m.uniforms?.[k]?.value?.dispose?.());
        m.dispose();
      });
    }));
    Object.values(geo).forEach((g) => g.dispose());
      envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  // Begin the phones' intro (rise, turn and fade in)
  function start() {
    startRequested = true;
    if (phones && introStart === Infinity) introStart = performance.now() + 120;
  }

  return { tick, dispose, ready, start };
}
