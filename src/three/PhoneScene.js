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

function buildPhone(geo, texture, clipPlanes) {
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
  const screen = screenMaterial(texture);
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
  const scenes = [makeScene(), makeScene()];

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
  let introStart = 0;
  let disposed = false;
  const desktop = window.matchMedia('(min-width: 1280px)');

  // Pointer parallax
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => {
    pointer.x = (e.clientX / vw) * 2 - 1;
    pointer.y = (e.clientY / vh) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const ready = Promise.all([loadTex('/screens/mantras.webp'), loadTex('/screens/counter.webp')]).then(([tm, tc]) => {
    if (disposed) return;
    const mantras = buildPhone(geo, tm, null);
    const counter = buildPhone(geo, tc, [clipPlane]);
    scenes[0].add(mantras.shadow, mantras.group);
    scenes[1].add(counter.shadow, counter.group);
    phones = [
      { ...mantras, el: () => els.mantras, baseRotZ: -7, phase: 0, introDelay: 0, introYaw: -0.4 },
      { ...counter, el: () => els.start, baseRotZ: 3, phase: 1.7, introDelay: 140, introYaw: 0.4 },
    ];
    introStart = performance.now() + 120;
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
    if (!wrap) return;

    const visible = wrap.bottom > -50 && wrap.top < vh + 50;
    if (!visible) {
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

    phones.forEach((p, i) => {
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
          }
        }
      }

      place(p, cx, cy, width, rot, opacity);
    });

    renderer.clear();
    renderer.render(scenes[0], camera);
    renderer.clearDepth();
    renderer.render(scenes[1], camera);
  }

  function dispose() {
    disposed = true;
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointer);
    scenes.forEach((sc) => sc.traverse((o) => {
      if (o.material) [].concat(o.material).forEach((m) => {
        m.map?.dispose?.();
        m.uniforms?.map?.value?.dispose?.();
        m.dispose();
      });
    }));
    Object.values(geo).forEach((g) => g.dispose());
      envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  return { tick, dispose, ready };
}
