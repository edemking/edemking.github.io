/**
 * The bedroom, in metres, shared by the floor plan and the 3D view so the
 * two can never disagree. x runs left to right on the plan, z top to
 * bottom; the door is at the bottom and the window is on the right.
 */
export const ROOM = { w: 3.6, d: 4.4, h: 2.6 };
export const DOOR = { from: 0.4, to: 1.3 };
export const WINDOW = { from: 0.45, to: 1.85, sill: 0.85, top: 2.1 };
export const BED = { x: 0.05, z: 0.15, w: 2.0, d: 1.55 };
export const WARDROBE = { x: 2.95, z: 2.0, w: 0.65, d: 1.8 };
export const DESK = { x: 0, z: 2.4, w: 0.55, d: 1.15 };
/** How far away the building next door is. */
export const NEXT_DOOR = 0.9;

/** Where you stand, and what you look at, from the door to the window. */
const STAND = [[0.95, 4.15], [1.35, 3.25], [1.95, 2.35], [2.35, 1.6], [2.55, 1.2]];
const LOOK = [[0.75, 0], [1.5, 0], [2.6, 0], [3.6, 0.75], [4.5, 1.12]];

function along(points: number[][], t: number): [number, number] {
  const p = Math.min(0.9999, Math.max(0, t)) * (points.length - 1);
  const i = Math.floor(p);
  const f = p - i;
  const q = (k: number) => points[Math.min(points.length - 1, Math.max(0, k))];
  // Catmull-Rom, so the walk has no corners in it.
  const mix = (a: number) => {
    const [p0, p1, p2, p3] = [q(i - 1)[a], q(i)[a], q(i + 1)[a], q(i + 2)[a]];
    return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f);
  };
  return [mix(0), mix(1)];
}

export const viewAt = (t: number) => ({ stand: along(STAND, t), look: along(LOOK, t) });
