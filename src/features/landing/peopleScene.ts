import {
  Color,
  DoubleSide,
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  VideoTexture,
  WebGLRenderer,
} from 'three';

const PEOPLE = Array.from({ length: 12 }, (_, i) => `/media/people/${String(i + 1).padStart(2, '0')}.webp`);
const POSTER = '/media/film-poster.webp';
const COUNT = PEOPLE.length + 1;
const RADIUS = 6.6;
const CARD = new Vector2(2.2, 2.85);
const TURN = Math.PI * 2;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const t = clamp01(v);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const vertexShader = /* glsl */ `
  uniform vec2 uSize;
  uniform float uBend;
  varying vec2 vPoint;
  void main() {
    vPoint = position.xy * uSize;
    // Wrap the card around the ring
    float a = vPoint.x / ${RADIUS.toFixed(1)};
    vec3 p = vec3(
      mix(vPoint.x, sin(a) * ${RADIUS.toFixed(1)}, uBend),
      vPoint.y,
      (cos(a) - 1.0) * ${RADIUS.toFixed(1)} * uBend
    );
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uImageAspect;
  uniform float uRadius;
  uniform float uFrame;
  uniform float uColor;
  uniform float uFade;
  uniform float uOpacity;
  uniform float uSheen;
  uniform float uShade;
  uniform vec3 uMist;
  uniform vec3 uPage;
  uniform vec3 uGlass;
  uniform vec3 uOnyx;
  varying vec2 vPoint;

  float box(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float outer = box(vPoint, uSize * 0.5, uRadius);
    float edge = fwidth(outer);
    float alpha = 1.0 - smoothstep(-edge, 0.0, outer);
    if (alpha < 0.01) discard;

    // Photo, cropped to cover the area inside the glass frame
    vec2 inner = uSize - uFrame * 2.0;
    float aspect = inner.x / inner.y;
    vec2 fit = aspect > uImageAspect ? vec2(1.0, uImageAspect / aspect) : vec2(aspect / uImageAspect, 1.0);
    vec3 photo = texture2D(uMap, vPoint / inner * fit + 0.5).rgb;
    float grey = pow(dot(photo, vec3(0.2126, 0.7152, 0.0722)), 0.9);
    photo = mix(mix(uOnyx, uMist, grey), photo, uColor);
    photo *= 1.0 - uShade * (0.35 + 0.65 * smoothstep(0.35, -0.5, vPoint.y / uSize.y));

    float hole = 1.0 - smoothstep(-edge, edge, box(vPoint, inner * 0.5, max(uRadius - uFrame, 0.0)));
    // Light rim on the upper left, as on a real pane
    float rim = smoothstep(-0.035, 0.0, outer) * (0.55 + 0.45 * dot(normalize(vPoint + 0.001), normalize(vec2(-1.0, 1.0))));
    float band = smoothstep(0.22, 0.0, abs(vPoint.x + vPoint.y * 0.6 - uSheen)) * 0.22 * uFrame * 16.0;

    vec3 color = mix(uGlass, photo, hole) + rim * uFrame * 6.0 + band;
    float solid = mix(0.5, 1.0, hole);
    color = mix(color, uPage, uFade);
    gl_FragColor = vec4(color, alpha * solid * uOpacity);
    #include <colorspace_fragment>
  }
`;

export interface PeopleScene {
  /** 0: ring of people. About 0.35: the film card is in front. From 0.7: the film fills the screen. */
  setProgress: (progress: number) => void;
  setPointer: (x: number, y: number) => void;
  resize: () => void;
  setDark: (dark: boolean) => void;
  /** Starts or stops the continuous movement; a stopped scene still follows the scroll. */
  setRunning: (running: boolean) => void;
  dispose: () => void;
}

/** The 3D opening of the landing page. Rejects when WebGL or the photos are not available. */
export const createPeopleScene = async (canvas: HTMLCanvasElement, video: HTMLVideoElement): Promise<PeopleScene> => {
  const loader = new TextureLoader();
  const textures = await Promise.all([POSTER, ...PEOPLE].map((url) => loader.loadAsync(url)));
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.z = 18;

  // Shared by all cards, so that one change recolours the whole ring
  const page = new Color('#eef1f1');
  const glass = new Color('#ffffff');
  const geometry = new PlaneGeometry(1, 1, 24, 1);
  const makeCard = (texture: Texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    const image = texture.image as { width: number; height: number };
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: {
        uMap: { value: texture },
        uSize: { value: CARD.clone() },
        uImageAspect: { value: image.width / image.height },
        uRadius: { value: 0.2 },
        uFrame: { value: 0.065 },
        uBend: { value: 1 },
        uColor: { value: 0 },
        uFade: { value: 0 },
        uOpacity: { value: 1 },
        uSheen: { value: 0 },
        uShade: { value: 0 },
        uMist: { value: new Color('#eef1f1') },
        uPage: { value: page },
        uGlass: { value: glass },
        uOnyx: { value: new Color('#0b0e12') },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    return mesh;
  };

  const ring = new Group();
  scene.add(ring);
  const cards = textures.map(makeCard);
  // The film card leaves the ring, so it is placed in the scene itself
  const film = cards[0];
  scene.add(film);
  cards.slice(1).forEach((card) => ring.add(card));

  let videoTexture: VideoTexture | undefined;
  const onPlaying = () => {
    if (videoTexture) return;
    videoTexture = new VideoTexture(video);
    videoTexture.colorSpace = SRGBColorSpace;
    film.material.uniforms.uMap.value = videoTexture;
  };
  video.addEventListener('playing', onPlaying);
  if (!video.paused && video.readyState > 2) onPlaying();

  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  const start = new Vector3();
  const end = new Vector3();
  const startTurn = new Quaternion();
  const straight = new Quaternion();
  let progress = 0;
  let spin = 0.5;
  let goal = TURN;
  let time = 0;
  let previous = 0;
  let running = false;
  let frame = 0;
  let quality = 1;
  let slowness = 0;
  let samples = 0;

  const render = () => {
    const portrait = camera.aspect < 0.8;
    // Wide screens get a wider ring with wider cards, so the sides do not stay empty
    const wide = Math.min(1.45, Math.max(1, camera.aspect / 1.55));
    const cardWidth = CARD.x * (1 + (wide - 1) * 0.55);
    if (progress <= 0.02) goal = (Math.floor(spin / TURN) + 1) * TURN;
    const turn = mix(spin, goal, ease((progress - 0.02) / 0.34));
    const open = ease((progress - 0.2) / 0.48);

    lean.x += (pointer.x - lean.x) * 0.06;
    lean.y += (pointer.y - lean.y) * 0.06;
    ring.position.y = portrait ? 0.6 : -0.92;
    ring.rotation.set((portrait ? 0.08 : 0.12) + lean.y * 0.05, lean.x * 0.1, (portrait ? 0 : -0.055) + lean.x * 0.015);
    ring.updateMatrixWorld();

    cards.forEach((card, i) => {
      const angle = (i / COUNT) * TURN + turn;
      const front = Math.cos(angle);
      const radius = RADIUS * (card === film ? 1 : 1 + open * 1.1);
      card.position.set(Math.sin(angle) * radius * wide, Math.sin(time * 0.7 + i * 1.7) * 0.08, front * radius);
      card.rotation.set(0, angle, 0);
      const u = card.material.uniforms;
      u.uSize.value.x = cardWidth;
      u.uColor.value = clamp01((front - 0.72) / 0.22);
      // Cards at the back dissolve into the mist
      u.uFade.value = clamp01((0.25 - front) * 0.62);
      u.uOpacity.value = card === film ? 1 : 1 - open;
      u.uSheen.value = mix(-2.4, 2.4, (Math.sin(angle * 1.5 + time * 0.2) + 1) / 2);
      card.renderOrder = front * 10;
      card.visible = card === film || open < 0.999;
    });

    // Film: from its place in the ring to a flat picture that covers the screen
    start.copy(film.position).applyMatrix4(ring.matrixWorld);
    startTurn.copy(ring.quaternion).multiply(film.quaternion);
    end.set(0, 0, 8);
    film.position.copy(start).lerp(end, open);
    film.quaternion.copy(startTurn).slerp(straight, open);
    const height = 2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - end.z) * 1.01;
    const u = film.material.uniforms;
    u.uSize.value.set(mix(cardWidth, height * camera.aspect, open), mix(CARD.y, height, open));
    u.uBend.value = 1 - open;
    u.uRadius.value = 0.2 * (1 - open);
    u.uFrame.value = 0.065 * (1 - open);
    u.uShade.value = open * 0.62;
    u.uColor.value = Math.max(u.uColor.value, open);
    u.uFade.value *= 1 - open;
    if (open > 0.12) film.renderOrder = 100;

    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.75 : 1.5) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  };

  /** Lowers the resolution in steps on devices that cannot keep up. */
  const watchSpeed = (elapsed: number) => {
    // Long gaps are hidden tabs or page loading, not slow drawing
    if (elapsed > 250) return;
    slowness += elapsed;
    samples += 1;
    if (samples < 45) return;
    if (slowness / samples > 26 && quality > 0.5) {
      quality -= 0.25;
      resize();
    }
    slowness = 0;
    samples = 0;
  };

  const tick = (now: number) => {
    const elapsed = now - previous;
    previous = now;
    watchSpeed(elapsed);
    // Capped so that returning to the tab does not make the ring jump
    const step = Math.min(0.05, elapsed / 1000);
    time += step;
    spin += step * 0.16 * (1 - clamp01(progress / 0.02));
    render();
    frame = requestAnimationFrame(tick);
  };

  return {
    setProgress: (value) => {
      progress = clamp01(value);
      if (!running) render();
    },
    setPointer: (x, y) => {
      pointer.x = x;
      pointer.y = y;
    },
    resize,
    setDark: (dark) => {
      page.set(dark ? '#0b0e12' : '#eef1f1');
      glass.set(dark ? '#46505c' : '#ffffff');
      if (!running) render();
    },
    setRunning: (value) => {
      if (value === running) return;
      running = value;
      cancelAnimationFrame(frame);
      if (running) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    dispose: () => {
      running = false;
      cancelAnimationFrame(frame);
      video.removeEventListener('playing', onPlaying);
      videoTexture?.dispose();
      textures.forEach((texture) => texture.dispose());
      cards.forEach((card) => card.material.dispose());
      geometry.dispose();
      renderer.dispose();
    },
  };
};
