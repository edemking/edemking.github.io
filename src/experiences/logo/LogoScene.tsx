"use client";

/**
 * The 3D Devedem mark. This file pulls in three.js, so it is only ever
 * loaded through LogoIsland (next/dynamic, client only, when visible).
 *
 * The geometry is extruded at runtime from the vector paths in
 * src/lib/brand/mark.ts, so there is no model file to download.
 *
 * It has three states, one for each question on the homepage:
 *   design       the construction: its outline, curve points and edges
 *   engineering  how it is built: the body split into layers, the dot lifted off
 *   nuanced      the finished object: polished, lit, turning towards you
 * Every state uses the same geometry; only materials and positions move.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MARK_GRADIENT, MARK_PATHS, MARK_VIEWBOX } from "@/lib/brand/mark";

export type LogoStats = { fps: number; dpr: number; renderer: string };
export type LogoMode = "design" | "engineering" | "nuanced";

/** The dot of the mark uses its own short gradient in the source SVG. */
const DOT_GRADIENT = { start: { x: 1795.56, y: 2987.2 }, end: { x: 2203.4, y: 2706.58 } };

const DEPTH = 520;
const LAYERS = 4;
/** Gap between layers in the exploded view, in SVG units. */
const LAYER_GAP = 420;
const FPS_FLOOR = 30;
const LINE_COLOUR = "#9a6bff";

type Gradient = { start: { x: number; y: number }; end: { x: number; y: number } };

/** Colours each vertex along the brand gradient, measured in SVG units. */
function paintGradient(geometry: THREE.BufferGeometry, gradient: Gradient) {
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
  if (!geometry.index) {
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
}

const centre = (g: THREE.BufferGeometry, z = -DEPTH / 2) => g.translate(-MARK_VIEWBOX.width / 2, MARK_VIEWBOX.height / 2, z);

type Parts = {
  /** The finished mark: body and dot. */
  solid: THREE.BufferGeometry[];
  /** Hard edges of the finished mark. */
  edges: THREE.BufferGeometry[];
  /** The body, cut into equal slices front to back. */
  slices: THREE.BufferGeometry[];
  /** Points along the outline curves, on the front face. */
  points: THREE.BufferGeometry;
};

function useMarkParts(): Parts {
  const parts = useMemo(() => {
    const loader = new SVGLoader();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg">${MARK_PATHS.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
    const { paths } = loader.parse(svg);
    const shapes = paths.map((p) => p.toShapes());

    const solid = shapes.map((s, index) => {
      const g = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: true, bevelThickness: 90, bevelSize: 45, bevelSegments: 5, curveSegments: 18 });
      paintGradient(g, index === 0 ? MARK_GRADIENT : DOT_GRADIENT);
      flipY(g);
      return centre(g);
    });

    const edges = solid.map((g) => new THREE.EdgesGeometry(g, 28));

    const sliceDepth = DEPTH / LAYERS;
    const slices = Array.from({ length: LAYERS }, (_, i) => {
      const g = new THREE.ExtrudeGeometry(shapes[0], { depth: sliceDepth * 0.82, bevelEnabled: true, bevelThickness: 18, bevelSize: 14, bevelSegments: 2, curveSegments: 14 });
      paintGradient(g, MARK_GRADIENT);
      flipY(g);
      // Slice 0 is the front; each sits at its place inside the solid's depth.
      return centre(g, DEPTH / 2 - (i + 1) * sliceDepth);
    });

    const outline: number[] = [];
    shapes.flat().forEach((shape) => {
      const { shape: outer, holes } = shape.extractPoints(4);
      [outer, ...holes].forEach((ring) => ring.forEach((p) => outline.push(p.x - MARK_VIEWBOX.width / 2, -(p.y - MARK_VIEWBOX.height / 2), DEPTH / 2 + 95)));
    });
    const points = new THREE.BufferGeometry();
    points.setAttribute("position", new THREE.Float32BufferAttribute(outline, 3));

    return { solid, edges, slices, points };
  }, []);

  useEffect(
    () => () => {
      [...parts.solid, ...parts.edges, ...parts.slices, parts.points].forEach((g) => g.dispose());
    },
    [parts],
  );
  return parts;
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

/** Moves `current` towards `target` at a rate independent of frame rate. */
const damp = (current: number, target: number, rate: number, dt: number) => current + (target - current) * (1 - Math.exp(-dt * rate));

function Mark({
  mode,
  paused,
  onLowFps,
  onStats,
}: {
  mode: LogoMode;
  paused: boolean;
  onLowFps?: () => void;
  onStats?: (stats: LogoStats) => void;
}) {
  const parts = useMarkParts();
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const dot = useRef<THREE.Group>(null);
  const sliceRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const spin = useRef(0);
  const clock = useRef(0);
  const blend = useRef({ design: 0, engineering: 0 });
  const meter = useRef({ frames: 0, time: 0, warm: 0, strikes: 0 });
  const { gl, invalidate } = useThree();
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    invalidate();
  }, [mode, invalidate]);

  // Track the pointer anywhere on the page, so the finished mark turns towards it.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onTap = () => {
      if (pausedRef.current || modeRef.current !== "nuanced") return;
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

  const materials = useMemo(() => {
    const finish = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.35,
      metalness: 0.05,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.35,
      transparent: true,
    });
    const dotFinish = finish.clone();
    const slice = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, clearcoat: 0.2, envMapIntensity: 0.3, transparent: true });
    const line = new THREE.LineBasicMaterial({ color: LINE_COLOUR, transparent: true, opacity: 0 });
    const point = new THREE.PointsMaterial({ color: LINE_COLOUR, size: 0.028, sizeAttenuation: true, transparent: true, opacity: 0 });
    return { finish, dotFinish, slice, line, point };
  }, []);
  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.1);

    // Frame-rate guard: after a short warm-up, two slow seconds in a row
    // hand the visitor back to the poster.
    const m = meter.current;
    if (document.hidden || delta > 0.25) {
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

    // Blend towards the chosen state.
    const b = blend.current;
    b.design = damp(b.design, mode === "design" ? 1 : 0, 5, dt);
    b.engineering = damp(b.engineering, mode === "engineering" ? 1 : 0, 4, dt);
    const settled =
      Math.abs(b.design - (mode === "design" ? 1 : 0)) < 0.002 && Math.abs(b.engineering - (mode === "engineering" ? 1 : 0)) < 0.002;

    // Design: the solid thins to a ghost and its construction shows.
    const ghost = 1 - b.design * 0.9;
    materials.finish.opacity = ghost;
    materials.finish.depthWrite = ghost > 0.6;
    materials.dotFinish.opacity = ghost;
    materials.dotFinish.depthWrite = ghost > 0.6;
    materials.line.opacity = Math.max(b.design, b.engineering * 0.35);
    materials.point.opacity = b.design;

    // Engineering: the body's slices separate front to back and the dot lifts off.
    const showSlices = b.engineering > 0.04;
    if (body.current) body.current.visible = !showSlices;
    sliceRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.visible = showSlices;
      mesh.position.z = (LAYERS / 2 - i - 0.5) * LAYER_GAP * b.engineering;
    });
    materials.slice.opacity = Math.min(1, b.engineering * 1.6);
    if (dot.current) {
      dot.current.position.set(260 * b.engineering, 520 * b.engineering, (LAYERS / 2) * LAYER_GAP * b.engineering + 160 * b.engineering);
    }

    // Movement: idle sway and pointer follow belong to the finished mark.
    const alive = !paused;
    if (alive) clock.current += dt;
    const t = clock.current;
    const nuance = 1 - Math.max(b.design, b.engineering);
    const follow = alive ? nuance : 0;
    const idleY = Math.sin(t * 0.6) * 0.35 * nuance;
    const idleX = Math.sin(t * 0.45) * 0.08 * nuance;
    // Engineering turns the stack three-quarters so the layers read; design faces you.
    const targetY = idleY + pointer.current.x * 0.5 * follow + spin.current - 0.8 * b.engineering;
    const targetX = idleX + pointer.current.y * 0.3 * follow + 0.28 * b.engineering;
    g.rotation.y = damp(g.rotation.y, targetY, 4, dt);
    g.rotation.x = damp(g.rotation.x, targetX, 4, dt);
    g.position.y = alive ? Math.sin(t * 0.8) * 0.05 * nuance : 0;
    const scale = 1 - 0.12 * b.engineering;
    g.scale.setScalar(scale);

    if (paused && !settled) invalidate();
  });

  const unit = 1.75 / MARK_VIEWBOX.width;
  return (
    <group ref={group}>
      <group scale={unit}>
        <mesh ref={body} geometry={parts.solid[0]} material={materials.finish} />
        {parts.slices.map((geometry, i) => (
          <mesh
            key={i}
            ref={(el) => {
              sliceRefs.current[i] = el;
            }}
            geometry={geometry}
            material={materials.slice}
            visible={false}
          />
        ))}
        <group ref={dot}>
          <mesh geometry={parts.solid[1]} material={materials.dotFinish} />
          <lineSegments geometry={parts.edges[1]} material={materials.line} />
        </group>
        <lineSegments geometry={parts.edges[0]} material={materials.line} />
        <points geometry={parts.points} material={materials.point} />
      </group>
    </group>
  );
}

export default function LogoScene({
  active,
  paused,
  mode,
  onReady,
  onLowFps,
  onStats,
}: {
  /** False when off-screen: rendering stops entirely. */
  active: boolean;
  /** True when the visitor paused motion: the mark holds still between changes. */
  paused: boolean;
  mode: LogoMode;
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
      <Mark mode={mode} paused={paused} onLowFps={onLowFps} onStats={onStats} />
    </Canvas>
  );
}
