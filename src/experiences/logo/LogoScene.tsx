"use client";

/**
 * The 3D Devedem mark. This file pulls in three.js, so it is only ever
 * loaded through LogoIsland (next/dynamic, client only, when visible).
 *
 * The geometry is extruded at runtime from the vector paths in
 * src/lib/brand/mark.ts, so there is no model file to download.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MARK_GRADIENT, MARK_PATHS, MARK_VIEWBOX } from "@/lib/brand/mark";

export type LogoStats = { fps: number; dpr: number; renderer: string };

/** The dot of the mark uses its own short gradient in the source SVG. */
const DOT_GRADIENT = { start: { x: 1795.56, y: 2987.2 }, end: { x: 2203.4, y: 2706.58 } };

const DEPTH = 520;
const FPS_FLOOR = 30;

/** Colours each vertex along the brand gradient, measured in SVG units. */
function paintGradient(geometry: THREE.BufferGeometry, gradient: { start: { x: number; y: number }; end: { x: number; y: number } }) {
  const from = new THREE.Color(MARK_GRADIENT.from);
  const to = new THREE.Color(MARK_GRADIENT.to);
  const pos = geometry.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const dx = gradient.end.x - gradient.start.x;
  const dy = gradient.end.y - gradient.start.y;
  const len2 = dx * dx + dy * dy;
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = ((pos.getX(i) - gradient.start.x) * dx + (pos.getY(i) - gradient.start.y) * dy) / len2;
    c.copy(from).lerp(to, Math.min(1, Math.max(0, t)));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

/** SVG's y axis points down. Flip it and restore the triangle winding. */
function flipY(geometry: THREE.BufferGeometry) {
  geometry.scale(1, -1, 1);
  const attrs = ["position", "normal", "color", "uv"]
    .map((name) => geometry.getAttribute(name) as THREE.BufferAttribute | undefined)
    .filter((a): a is THREE.BufferAttribute => Boolean(a));
  const count = geometry.getAttribute("position").count;
  for (let tri = 0; tri < count; tri += 3) {
    for (const attr of attrs) {
      for (let k = 0; k < attr.itemSize; k++) {
        const a = attr.array[(tri + 1) * attr.itemSize + k];
        attr.array[(tri + 1) * attr.itemSize + k] = attr.array[(tri + 2) * attr.itemSize + k];
        attr.array[(tri + 2) * attr.itemSize + k] = a;
      }
    }
  }
}

function useMarkGeometries() {
  const geometries = useMemo(() => {
    const loader = new SVGLoader();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg">${MARK_PATHS.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
    const { paths } = loader.parse(svg);
    const list = paths.map((path, index) => {
      const geometry = new THREE.ExtrudeGeometry(path.toShapes(), {
        depth: DEPTH,
        bevelEnabled: true,
        bevelThickness: 90,
        bevelSize: 45,
        bevelSegments: 5,
        curveSegments: 18,
      });
      paintGradient(geometry, index === 0 ? MARK_GRADIENT : DOT_GRADIENT);
      flipY(geometry);
      return geometry;
    });
    // Centre both parts around the origin together.
    const cx = -MARK_VIEWBOX.width / 2;
    const cy = MARK_VIEWBOX.height / 2;
    list.forEach((g) => g.translate(cx, cy, -DEPTH / 2));
    return list;
  }, []);

  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries]);
  return geometries;
}

/** Soft studio reflections without downloading an HDR file. */
function StudioLight() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Mark({
  paused,
  onLowFps,
  onStats,
}: {
  paused: boolean;
  onLowFps?: () => void;
  onStats?: (stats: LogoStats) => void;
}) {
  const geometries = useMarkGeometries();
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const spin = useRef(0);
  const clock = useRef(0);
  const meter = useRef({ frames: 0, time: 0, warm: 0, strikes: 0 });
  const { gl, invalidate } = useThree();
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  // Track the pointer anywhere on the page, so the mark turns towards it.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onTap = () => {
      if (pausedRef.current) return;
      spin.current += Math.PI * 2;
      invalidate();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const canvas = gl.domElement;
    canvas.addEventListener("pointerdown", onTap);
    return () => {
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onTap);
    };
  }, [gl, invalidate]);

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.35,
        metalness: 0.05,
        clearcoat: 0.6,
        clearcoatRoughness: 0.18,
        envMapIntensity: 0.35,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.1);

    // Frame-rate guard: after a short warm-up, two slow seconds in a row
    // hand the visitor back to the poster.
    const m = meter.current;
    if (document.hidden || delta > 0.25) {
      // A hidden tab or a long stall is the browser throttling us, not a
      // slow device: start measuring again from scratch.
      m.frames = 0;
      m.time = 0;
      m.warm = 0;
      m.strikes = 0;
    } else {
      m.frames += 1;
      m.time += delta;
    }
    if (m.time >= 1) {
      const fps = m.frames / m.time;
      onStats?.({ fps: Math.round(fps), dpr: state.gl.getPixelRatio(), renderer: state.gl.capabilities.isWebGL2 ? "WebGL 2" : "WebGL 1" });
      m.warm += 1;
      if (m.warm > 2 && !paused) {
        m.strikes = fps < FPS_FLOOR ? m.strikes + 1 : 0;
        if (m.strikes >= 2) onLowFps?.();
      }
      m.frames = 0;
      m.time = 0;
    }

    if (!paused) clock.current += dt;
    const t = clock.current;
    const idleY = Math.sin(t * 0.6) * 0.35;
    const idleX = Math.sin(t * 0.45) * 0.08;
    const follow = paused ? 0 : 1;
    const targetY = idleY + pointer.current.x * 0.5 * follow + spin.current;
    const targetX = idleX + pointer.current.y * 0.3 * follow;
    const ease = 1 - Math.exp(-dt * 4);
    g.rotation.y += (targetY - g.rotation.y) * ease;
    g.rotation.x += (targetX - g.rotation.x) * ease;
    g.position.y = paused ? 0 : Math.sin(t * 0.8) * 0.05;
  });

  const scale = 1.75 / MARK_VIEWBOX.width;
  return (
    <group ref={group}>
      <group scale={scale}>
        {geometries.map((geometry, i) => (
          <mesh key={i} geometry={geometry} material={material} />
        ))}
      </group>
    </group>
  );
}

export default function LogoScene({
  active,
  paused,
  onReady,
  onLowFps,
  onStats,
}: {
  /** False when off-screen: rendering stops entirely. */
  active: boolean;
  /** True when the visitor paused motion: the mark holds still. */
  paused: boolean;
  onReady?: () => void;
  onLowFps?: () => void;
  onStats?: (stats: LogoStats) => void;
}) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop={!active ? "never" : paused ? "demand" : "always"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 4.2], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
        // Show the canvas once the first frame is on screen.
        requestAnimationFrame(() => onReady?.());
      }}
      style={{ touchAction: "pan-y" }}
    >
      <StudioLight />
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 4, 5]} intensity={0.9} />
      <directionalLight position={[-4, -2, 2]} intensity={0.35} color="#cd93ff" />
      <Mark paused={paused} onLowFps={onLowFps} onStats={onStats} />
    </Canvas>
  );
}
