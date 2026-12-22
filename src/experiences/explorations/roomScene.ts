/**
 * A small bedroom in three.js, seen from eye height. Pulls in three, so it
 * is only ever imported once a visitor starts to walk. It draws only when
 * the view changes, and there is nothing to download: every surface is
 * made here.
 */
import * as THREE from "three";
import { BED, DESK, NEXT_DOOR, ROOM, WARDROBE, WINDOW, viewAt } from "./room";

const EYE = 1.55;

function painted(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void, repeat: [number, number]) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  paint(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The same "random" every time, so the room never changes between visits. */
function seeded() {
  let s = 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export type RoomScene = { walkTo: (t: number) => void; resize: () => void; dispose: () => void };

export function createRoom(canvas: HTMLCanvasElement): RoomScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#20242c");
  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 30);
  const rnd = seeded();
  const trash: { dispose: () => void }[] = [];

  const wood = painted(512, 512, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `hsl(28 ${30 + rnd() * 8}% ${40 + rnd() * 9}%)`;
      g.fillRect(i * 64, 0, 64, 512);
      for (let k = 0; k < 14; k++) {
        g.fillStyle = `rgba(50,28,12,${0.03 + rnd() * 0.07})`;
        g.fillRect(i * 64 + rnd() * 62, 0, 1 + rnd() * 2, 512);
      }
      g.fillStyle = "rgba(30,16,8,.55)";
      g.fillRect(i * 64, 0, 1.5, 512);
      g.fillRect(i * 64, rnd() * 512, 64, 2);
    }
  }, [3, 2]);
  const brick = painted(512, 512, (g) => {
    g.fillStyle = "#8d857c";
    g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 16; r++)
      for (let c = -1; c < 5; c++) {
        const x = c * 102.4 + (r % 2) * 51.2;
        // Bricks that cross the edge must match on both sides.
        const tone = Math.sin(r * 12.9 + ((c + 5) % 5) * 78.2) * 0.5 + 0.5;
        g.fillStyle = `hsl(${12 + tone * 8} ${32 + tone * 12}% ${30 + tone * 12}%)`;
        g.fillRect(x + 3, r * 32 + 3, 96, 26);
      }
  }, [3.4, 4]);
  trash.push(wood, brick);

  const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
    trash.push(m);
    return m;
  };
  /** A box placed by its corner, like the furniture on the plan. */
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material, parent: THREE.Object3D = scene) => {
    const geometry = new THREE.BoxGeometry(w, h, d);
    trash.push(geometry);
    const mesh = new THREE.Mesh(geometry, m);
    mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // The shell. The wall with the window is four pieces around the opening.
  const { w, d, h } = ROOM;
  const wall = mat("#e9e3da");
  const white = mat("#f6f3ee", { roughness: 0.6 });
  const T = 0.14;
  box(-T, -T, -T, w + 2 * T, T, d + 2 * T, mat("#ffffff", { map: wood, roughness: 0.55 }));
  box(-T, h, -T, w + 2 * T, T, d + 2 * T, white);
  box(-T, 0, -T, w + 2 * T, h, T, wall);
  box(-T, 0, 0, T, h, d, wall);
  box(-T, 0, d, w + 2 * T, h, T, wall);
  const { from, to, sill, top } = WINDOW;
  box(w, 0, 0, T, h, from, wall);
  box(w, 0, to, T, h, d - to, wall);
  box(w, 0, from, T, sill, to - from, wall);
  box(w, top, from, T, h - top, to - from, wall);
  box(0, 0, 0, w, 0.09, 0.02, white);
  box(0, 0, 0, 0.02, 0.09, d, white);

  // Window: frame, sill and curtains
  const F = 0.05;
  box(w + 0.03, sill, from, 0.05, F, to - from, white);
  box(w + 0.03, top - F, from, 0.05, F, to - from, white);
  box(w + 0.03, sill, from, 0.05, top - sill, F, white);
  box(w + 0.03, sill, to - F, 0.05, top - sill, F, white);
  box(w + 0.03, sill, (from + to) / 2 - F / 2, 0.05, top - sill, F, white);
  box(w - 0.1, sill - 0.04, from - 0.06, 0.24, 0.04, to - from + 0.12, white);
  const cloth = mat("#cbbfe8");
  for (const [z, dir] of [[from - 0.12, 1], [to + 0.12, -1]] as const)
    for (let i = 0; i < 4; i++) box(w - 0.11 + (i % 2) * 0.03, 0.12, z + dir * i * 0.055 - 0.03, 0.05, top + 0.08, 0.06, cloth);
  box(w - 0.1, top + 0.2, from - 0.25, 0.03, 0.03, to - from + 0.5, mat("#3a3440", { roughness: 0.4 }));

  // Next door
  box(w + T + NEXT_DOOR, -3, -4, 0.2, 9, 12, mat("#ffffff", { map: brick, roughness: 1 }));
  const pipe = mat("#5b5f66", { roughness: 0.5, metalness: 0.3 });
  box(w + T + NEXT_DOOR - 0.1, -3, 1.45, 0.09, 9, 0.09, pipe);

  // Furniture
  const oak = mat("#b88d62", { roughness: 0.6 });
  box(BED.x, 0.12, BED.z, BED.w, 0.2, BED.d, oak);
  box(BED.x, 0, BED.z, 0.08, 1.05, BED.d, oak);
  box(BED.x + 0.08, 0.32, BED.z + 0.03, BED.w - 0.1, 0.2, BED.d - 0.06, white);
  box(BED.x + 0.72, 0.36, BED.z, BED.w - 0.74, 0.2, BED.d + 0.03, mat("#7552c9"));
  box(BED.x + 0.66, 0.37, BED.z - 0.02, 0.2, 0.205, BED.d + 0.07, mat("#e6def8"));
  for (const z of [0.12, 0.82]) box(BED.x + 0.14, 0.52, BED.z + z, 0.42, 0.13, 0.6, white).rotation.z = 0.18;
  box(WARDROBE.x, 0, WARDROBE.z, WARDROBE.w, 2.2, WARDROBE.d, oak);
  const seam = mat("#6f5033");
  for (const f of [1 / 3, 2 / 3]) box(WARDROBE.x - 0.004, 0.06, WARDROBE.z + WARDROBE.d * f, 0.01, 2.1, 0.008, seam);
  for (const f of [0.28, 0.4, 0.72]) box(WARDROBE.x - 0.025, 0.95, WARDROBE.z + WARDROBE.d * f, 0.025, 0.3, 0.02, seam);
  box(DESK.x, 0.71, DESK.z, DESK.w, 0.04, DESK.d, oak);
  for (const z of [0, DESK.d - 0.04]) box(DESK.x + 0.02, 0, DESK.z + z, DESK.w - 0.06, 0.71, 0.04, white);
  box(DESK.x + 0.08, 0.75, DESK.z + 0.35, 0.16, 0.05, 0.24, mat("#8458f0"));
  box(DESK.x + 0.1, 0.8, DESK.z + 0.37, 0.14, 0.04, 0.2, mat("#e5b04c"));
  box(1.15, 0.001, 1.95, 1.5, 0.012, 1.6, mat("#d8cfe9", { roughness: 1 }));
  // A picture above the bed
  box(0.55, 1.35, 0, 0.95, 0.65, 0.03, seam);
  box(0.6, 1.4, 0.02, 0.85, 0.55, 0.02, mat("#efe7ff"));
  box(0.72, 1.46, 0.035, 0.3, 0.3, 0.012, mat("#7c3dfd"));
  box(0.94, 1.56, 0.04, 0.34, 0.24, 0.012, mat("#e0985a"));

  // Light: a ceiling lamp, and very little from between the buildings
  scene.add(new THREE.HemisphereLight("#fff4e6", "#7a6250", 1.15));
  const lamp = new THREE.PointLight("#ffe2bd", 13, 0, 1.8);
  lamp.position.set(1.7, 2.3, 2.3);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.bias = -0.003;
  lamp.shadow.radius = 4;
  scene.add(lamp);
  const alley = new THREE.PointLight("#c9d6ee", 5, 0, 1.6);
  alley.position.set(w + 0.6, 3.6, 0.9);
  scene.add(alley);
  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }));
  shade.position.set(1.7, 2.47, 2.3);
  scene.add(shade);
  trash.push(shade.geometry, shade.material);

  // The furniture never moves, so its shadows are worked out once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  let at = 0;
  let to_ = 0;
  let frame = 0;
  let last = 0;
  const draw = () => {
    const { stand, look } = viewAt(at);
    camera.position.set(stand[0], EYE + Math.sin(at * 26) * 0.012, stand[1]);
    // From the door the view is narrower, so the window waits until you go in.
    camera.fov = camera.aspect < 1.1 ? 64 : 43 + 15 * Math.min(1, at * 1.6);
    camera.updateProjectionMatrix();
    camera.lookAt(look[0], 1.28 + at * 0.14, look[1]);
    renderer.render(scene, camera);
  };
  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    at += (to_ - at) * (1 - Math.exp(-dt * 7));
    if (Math.abs(to_ - at) < 0.0005) [at, frame] = [to_, 0];
    else frame = requestAnimationFrame(step);
    draw();
  };
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    draw();
  };
  resize();

  return {
    walkTo: (t) => {
      to_ = t;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    },
    resize,
    dispose: () => {
      cancelAnimationFrame(frame);
      trash.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
