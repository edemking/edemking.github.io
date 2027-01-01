/*
 * One set of crates that rearranges itself into whatever is being talked
 * about: a business, a website and phone, a house, or a chart. The crates
 * are the ones from the living business on the homepage.
 *
 * Every crate is pulled towards its place by a spring, so switching,
 * poking and knocking it all over are the same movement with a different push.
 */
import { CRATE, SACK, type Faces } from "../business/faces";

export type Shape = "business" | "app" | "space" | "data";
type Tone = "crate" | "sack" | "wall" | "panel" | "lit" | "coin" | "leaf";
type Cell = { x: number; y: number; z: number; tone: Tone; /** Inside a building, so out of sight. */ inside?: boolean };
type Crate = { x: number; y: number; z: number; vx: number; vy: number; vz: number; size: number; tone: Tone; wait: number };

const SHARED = { crate: CRATE, sack: SACK, coin: ["#ffe08a", "#f2b632", "#b27c12"] as Faces, leaf: ["#7fd6a4", "#3a9d6a", "#23694a"] as Faces };
const TONES: Record<"dark" | "light", Record<Tone, Faces>> = {
  dark: { ...SHARED, wall: ["#3a3548", "#2a2636", "#1d1a26"], panel: ["#a9a1bd", "#7d748f", "#57506a"], lit: ["#fff0c9", "#ffdc94", "#f3b858"] },
  light: { ...SHARED, wall: ["#8b8299", "#6d647d", "#4f475d"], panel: ["#ffffff", "#e3deed", "#c4bcd4"], lit: ["#ffe9b0", "#ffcb62", "#e09a2c"] },
};

/** Fills a block, leaving out the crates nobody could see from the front. */
function block(cells: Cell[], [x0, x1]: number[], [y0, y1]: number[], [z0, z1]: number[], tone: Tone | ((x: number, y: number, z: number) => Tone)) {
  for (let z = z0; z <= z1; z++)
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        if (z === z1 || x === x1 || y === y1) cells.push({ x, y, z, tone: typeof tone === "function" ? tone(x, y, z) : tone });
}

/** Goods go from the factory to the warehouse to the shop; money goes to the accounts and buys materials. */
function business(t: number): Cell[] {
  const cells: Cell[] = [];
  const [side, moving] = [8, 16];
  for (let i = 0; i < moving; i++) {
    const s = ((i / moving) * side * 4 + t * 1.5) % (side * 4);
    const leg = Math.floor(s / side);
    const k = (s % side) - side / 2;
    const [x, y] = [[k, -4], [4, k], [-k, 4], [-4, -k]][leg];
    cells.push({ x, y, z: 0, tone: leg < 2 ? "crate" : leg === 2 ? "coin" : "sack", inside: Math.abs(k) > 2.5 });
  }
  block(cells, [-6, -3], [-5, -3], [0, 2], (x, y, z) => (z === 1 && (x + y) % 2 === 0 ? "lit" : "wall"));
  block(cells, [-6, -6], [-5, -5], [3, 5], "wall");
  block(cells, [-4, -4], [-5, -5], [3, 4], "wall");
  block(cells, [3, 5], [-5, -3], [0, 2], "crate");
  block(cells, [3, 5], [3, 5], [0, 1], (x, y, z) => (z === 0 && y === 5 && x === 4 ? "lit" : "panel"));
  block(cells, [3, 5], [3, 5], [2, 2], (x, y) => ((x + y) % 2 ? "crate" : "panel"));
  [1, 3, 2].forEach((h, i) => block(cells, [-5 + i, -5 + i], [4, 4], [0, h], "coin"));
  return cells;
}

/** A website and a phone. The same card is picked on both, always at the same moment. */
function app(t: number): Cell[] {
  const cells: Cell[] = [];
  const picked = Math.floor(t / 1.4) % 3;
  block(cells, [-5, 5], [-3, -3], [0, 7], (x, _, z) => {
    if (z === 7) return x === -5 ? "sack" : x === -4 ? "coin" : x === -3 ? "leaf" : "wall";
    if (z === 5 && x > -5 && x < 1) return "crate";
    const card = Math.floor((x + 4) / 3);
    if (z > 0 && z < 4 && x >= -4 && x <= 4 && (x + 4) % 3 !== 2) return card === picked ? "sack" : "crate";
    return "panel";
  });
  block(cells, [-1, 3], [4, 4], [0, 8], (x, _, z) => {
    if (z === 0 || z === 8 || x === -1 || x === 3) return "wall";
    const card = Math.floor((7 - z) / 2);
    if ((7 - z) % 2 === 1 && card < 3) return card === picked ? "sack" : "crate";
    return "panel";
  });
  return cells;
}

/** A house, with the light following someone from room to room. */
function space(t: number): Cell[] {
  const cells: Cell[] = [];
  const room = Math.floor(t / 1.1) % 4;
  const lit = (n: number): Tone => (n === room ? "lit" : "wall");
  block(cells, [-3, 3], [-3, 2], [0, 3], (x, y, z) => {
    const window = z === 1 || z === 2;
    if (y === 2 && x === 0 && z < 3) return "crate";
    if (window && y === 2 && x === -2) return lit(0);
    if (window && y === 2 && x === 2) return lit(1);
    if (window && x === 3 && y === 0) return lit(2);
    if (window && x === 3 && y === -2) return lit(3);
    return "panel";
  });
  for (let i = 0; i < 4; i++) block(cells, [-4, 4], [-4 + i, 3 - i], [4 + i, 4 + i], "crate");
  for (let y = 4; y < 7; y++) cells.push({ x: 0, y, z: 0, tone: "wall" });
  cells.push({ x: -4, y: 6, z: 0, tone: "sack" });
  block(cells, [-5, -4], [5, 6], [1, 2], "leaf");
  cells.push({ x: -4, y: 6, z: 3, tone: "leaf" });
  return cells;
}

/** Each step lifts one layer from a bar and puts it on another, so the total never changes. */
const MOVES = [[3, 0], [1, 4], [3, 2], [4, 0], [2, 1], [0, 3], [4, 3], [0, 4], [0, 3], [3, 4]];
function data(t: number): Cell[] {
  const bars: number[][] = [[], [], [], [], []];
  let id = 0;
  [3, 5, 4, 8, 5].forEach((h, b) => { while (h--) bars[b].push(id++); });
  for (let i = 0; i < Math.floor(t / 1.5) % (MOVES.length + 1); i++) {
    const layer = bars[MOVES[i][0]].pop();
    if (layer !== undefined) bars[MOVES[i][1]].push(layer);
  }
  const tallest = bars.reduce((best, bar, i) => (bar.length > bars[best].length ? i : best), 0);
  const cells: Cell[] = new Array(id * 4);
  bars.forEach((bar, b) =>
    bar.forEach((layer, z) => {
      for (let n = 0; n < 4; n++) cells[layer * 4 + n] = { x: b * 2.75 - 6 + (n % 2), y: (n >> 1) - 0.5, z, tone: b === tallest ? "sack" : "crate" };
    }),
  );
  for (let x = -7; x <= 6; x++) cells.push({ x, y: 2, z: 0, tone: "wall" });
  return cells;
}

const SHAPES: Record<Shape, (t: number) => Cell[]> = { business, app, space, data };
const COUNT = Math.max(...Object.values(SHAPES).map((s) => s(0).length));

export function createCrates(canvas: HTMLCanvasElement, first: Shape, onRebuilt: () => void) {
  const g = canvas.getContext("2d")!;
  let tones = TONES.dark;
  let shape = first;
  let [width, height, unit, originX, originY] = [0, 0, 1, 0, 0];
  let clock = 0;
  /** Seconds left lying on the floor, then seconds spent going back up. */
  let [fallen, rebuilding] = [0, 0];

  const crates: Crate[] = Array.from({ length: COUNT }, () => ({
    x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 12, z: 0,
    vx: 0, vy: 0, vz: 0, size: 0, tone: "crate" as Tone, wait: Math.random() * 0.5,
  }));

  const iso = (x: number, y: number, z: number): [number, number] => [originX + (x - y) * unit, originY + (x + y) * unit * 0.5 - z * unit * 1.1];

  /** Lets go of every crate in turn, lowest places first, with a small hop. */
  function release(cells: Cell[]) {
    crates.forEach((c, i) => {
      c.wait = (cells[i]?.z ?? 0) * 0.055 + Math.random() * 0.22;
      c.vz += 5 + Math.random() * 5;
    });
  }

  function step(dt: number) {
    clock += dt;
    const cells = SHAPES[shape](clock);
    if (fallen > 0) {
      fallen -= dt;
      for (const c of crates) {
        c.vz -= 34 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.z += c.vz * dt;
        if (c.z < 0) {
          c.z = 0;
          c.vz *= -0.35;
          c.vx *= 0.6;
          c.vy *= 0.6;
        }
      }
      if (fallen <= 0) {
        rebuilding = 4;
        release(cells);
      }
      return;
    }
    let settled = true;
    crates.forEach((c, i) => {
      const cell = cells[i];
      c.wait -= dt;
      if (c.wait > 0) {
        settled = false;
        return;
      }
      c.size += ((cell && !cell.inside ? 1 : 0) - c.size) * Math.min(1, dt * 12);
      if (!cell) return;
      c.tone = cell.tone;
      const pull = (from: number, v: number, to: number) => v + ((to - from) * 62 - v * 13.5) * dt;
      c.vx = pull(c.x, c.vx, cell.x);
      c.vy = pull(c.y, c.vy, cell.y);
      c.vz = pull(c.z, c.vz, cell.z);
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z = Math.max(0, c.z + c.vz * dt);
      if (Math.abs(c.x - cell.x) + Math.abs(c.y - cell.y) + Math.abs(c.z - cell.z) > 0.8) settled = false;
    });
    if (rebuilding > 0) {
      rebuilding -= dt;
      if (settled || rebuilding <= 0) {
        rebuilding = 0;
        onRebuilt();
      }
    }
  }

  function side(points: [number, number][], fill: string) {
    g.beginPath();
    points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }

  function draw() {
    if (!width) return;
    g.clearRect(0, 0, width, height);
    const reach = unit * 11;
    const haze = g.createRadialGradient(originX, originY, 0, originX, originY, reach);
    haze.addColorStop(0, "#7c3dfd2e");
    haze.addColorStop(1, "#7c3dfd00");
    g.fillStyle = haze;
    g.fillRect(0, 0, width, height);
    for (const c of [...crates].sort((p, q) => p.x + p.y + p.z - (q.x + q.y + q.z))) {
      if (c.size < 0.03) continue;
      const h = 0.47 * c.size;
      const [x0, x1, y0, y1, z0, z1] = [c.x - h, c.x + h, c.y - h, c.y + h, c.z, c.z + h * 2];
      const [top, left, right] = tones[c.tone];
      side([iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x0, y1, z1)], left);
      side([iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x1, y0, z1)], right);
      side([iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)], top);
    }
  }

  /** Puts every crate straight into place, for visitors who prefer no movement. */
  function place() {
    const cells = SHAPES[shape](clock);
    crates.forEach((c, i) => Object.assign(c, cells[i] ?? {}, { vx: 0, vy: 0, vz: 0, wait: 0, size: cells[i] && !cells[i].inside ? 1 : 0 }));
    draw();
  }

  let [frame, previous] = [0, 0];
  function tick(now: number) {
    step(Math.min(0.033, previous ? (now - previous) / 1000 : 0));
    previous = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    [width, height] = [rect.width, rect.height];
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    unit = Math.min(width / 22, height / 18.5);
    originX = width / 2;
    originY = height / 2 + unit * 3.1;
    draw();
  }
  resize();

  return {
    play() {
      if (frame) return;
      previous = 0;
      frame = requestAnimationFrame(tick);
    },
    pause() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    resize,
    place,
    setDark(dark: boolean) {
      tones = dark ? TONES.dark : TONES.light;
      draw();
    },
    show(next: Shape) {
      if (next === shape) return;
      shape = next;
      clock = 0;
      fallen = 0;
      if (rebuilding > 0) rebuilding = 4;
      release(SHAPES[shape](0));
    },
    /** Pushes the crates near a point on the canvas; they find their own way back. */
    poke(px: number, py: number, force: number) {
      if (fallen > 0) return;
      for (const c of crates) {
        const [x, y] = iso(c.x, c.y, c.z + 0.5);
        const [dx, dy] = [(x - px) / unit, (y - py) / unit];
        const near = 1 - Math.hypot(dx, dy) / 3;
        if (near <= 0) continue;
        c.vx += (dx / 2 + dy) * force * near;
        c.vy += (dy - dx / 2) * force * near;
        c.vz += force * near * 1.2;
      }
    },
    knock() {
      fallen = 1.5;
      for (const c of crates) {
        c.wait = 0;
        c.vx = 3 + (Math.random() - 0.4) * 9;
        c.vy = (Math.random() - 0.5) * 10;
        c.vz = Math.random() * 7;
      }
    },
  };
}

export type Crates = ReturnType<typeof createCrates>;
