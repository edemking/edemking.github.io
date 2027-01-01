/*
 * The living business: a small, true-to-ModNod model of goods moving through
 * a company, drawn in isometric view on a 2D canvas.
 *
 * Its one rule is ModNod's own: stock always leaves one place and enters
 * another, and the road counts as a place. Every crate drawn is an object
 * held by exactly one list, so the tally shown to visitors is a real count,
 * not a script. The factory stops without materials, and a shop never sells
 * a crate it does not have: buyers queue, and the next crates go to whoever
 * has waited longest. The figures themselves are invented.
 */
import { CRATE, SACK, type Faces } from "./faces";

export type Disruption = "materials" | "trucks" | "crowd";
export type Status = {
  /** The line shown under the scene. */
  text: string;
  /** Set only while something is disrupted; safe to announce to screen readers. */
  event: string;
  on: Record<Disruption, boolean>;
};

type Point = { x: number; y: number };
type ShopId = "a" | "b";
type PlaceId = "store" | "factory" | "ware" | "books" | ShopId;
type BeltId = "in" | "raw" | "made";
type Route = { points: Point[]; length: number; at: (s: number) => Point & { alongX: boolean; dir: number } };

const CAPACITY = { raw: 24, ware: 48, shop: 18, truck: 8 };
const CROWD_SECONDS = 14;
/** Where buyers stand, measured from the middle of their shop: they come in at the edge and buy at the counter. */
const EDGE = 4.2;
const COUNTER = 1.5;
/** The queue folds back on itself once, so it reads as a line and never runs off the scene. */
const LANE = 7;
const QUEUE_LIMIT = LANE * 2;
const queueSpot = (i: number): Point => {
  const lane = Math.floor(i / LANE);
  const along = lane % 2 ? LANE - 1 - (i % LANE) : i % LANE;
  return { x: 1.7 + along * 0.34, y: 0.3 + lane * 1.05 };
};
const FONT = "300 {size}px var-body";

type Palette = {
  slab: Faces;
  wall: Faces;
  bed: Faces;
  cab: Faces;
  bar: Faces;
  barNow: Faces;
  edge: string;
  grid: string;
  road: string;
  belt: string;
  line: string;
  lineHeld: string;
  beltLine: string;
  label: string;
  person: string;
  turnedAway: string;
  smoke: string;
  coin: string;
  windowOff: [string, string];
  windowOn: [string, string];
  /** Multiplies every glow: light pages need far less of it. */
  glow: number;
  haze: string;
};

const DARK: Palette = {
  slab: ["#1c1a22", "#15131a", "#110f15"],
  wall: ["#2b2734", "#1f1c27", "#17151d"],
  bed: ["#8f86a5", "#6a627c", "#4b4559"],
  cab: ["#ffffff", "#cfc8de", "#a49bb8"],
  bar: ["#e9b949", "#a87a1c", "#6e4e0e"],
  barNow: ["#fff0b8", "#ffcf4a", "#c78f12"],
  edge: "#6b5a94",
  grid: "154,107,255",
  road: "#25202f",
  belt: "#1d1926",
  line: "#8f7bc0",
  lineHeld: "#ff6b57",
  beltLine: "#6a5a8f",
  label: "#b4b1ba",
  person: "#ffffff",
  turnedAway: "#6f6a7a",
  smoke: "200,185,235",
  coin: "255,212,92",
  windowOff: ["#2a2635", "#1f1c29"],
  windowOn: ["#ffd79a", "#d99a55"],
  glow: 1,
  haze: "#7c3dfd30",
};

const LIGHT: Palette = {
  slab: ["#ffffff", "#d9d3e6", "#c6bed8"],
  wall: ["#f4f1fa", "#cfc7e0", "#b3a8cb"],
  bed: ["#8a8299", "#6a627c", "#544d66"],
  cab: ["#4a4358", "#2b2734", "#1a1720"],
  bar: ["#f2c14e", "#cf9421", "#a06f12"],
  barNow: ["#ffe08a", "#f5b921", "#c98d0c"],
  edge: "#a99bc9",
  grid: "92,54,170",
  road: "#ddd7e9",
  belt: "#e4dfee",
  line: "#8a78b5",
  lineHeld: "#c62828",
  beltLine: "#a698c6",
  label: "#55505e",
  person: "#111014",
  turnedAway: "#a19bac",
  smoke: "110,95,150",
  coin: "214,150,20",
  windowOff: ["#a99fc2", "#9489b0"],
  windowOn: ["#ffe3a6", "#ffcf73"],
  glow: 0.55,
  haze: "#7c3dfd1c",
};

/** Places are set out by how far across and how far down the screen they sit. */
const spot = (across: number, down: number): Point => ({ x: across + down, y: down - across });

function route(...points: Point[]): Route {
  const parts: { from: Point; to: Point; start: number; size: number }[] = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const [from, to] = [points[i - 1], points[i]];
    const size = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
    parts.push({ from, to, start: length, size });
    length += size;
  }
  return {
    points,
    length,
    at(s) {
      const t = Math.max(0, Math.min(length, s));
      const part = parts.find((p) => t <= p.start + p.size) ?? parts[parts.length - 1];
      const k = (t - part.start) / part.size;
      const [dx, dy] = [part.to.x - part.from.x, part.to.y - part.from.y];
      return { x: part.from.x + dx * k, y: part.from.y + dy * k, alongX: Math.abs(dx) > 0.01, dir: Math.sign(dx + dy) };
    },
  };
}
const cornerX = (p: Point, q: Point): Point => ({ x: q.x, y: p.y });
const cornerY = (p: Point, q: Point): Point => ({ x: p.x, y: q.y });

function mix(a: string, b: string, k: number) {
  const t = Math.max(0, Math.min(1, k));
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const to = rgb(b);
  return `rgb(${rgb(a).map((v, i) => Math.round(v + (to[i] - v) * t))})`;
}

export function createWorld(canvas: HTMLCanvasElement, fontFamily: string, onStatus: (s: Status) => void) {
  const screen = canvas.getContext("2d")!;
  /** The ground never moves, so it is painted once per size and theme. */
  const ground = document.createElement("canvas");
  const groundContext = ground.getContext("2d")!;
  let g = screen;
  const on: Record<Disruption, boolean> = { materials: false, trucks: false, crowd: false };
  let palette = DARK;

  // ---------------------------------------------------------------- layout
  let [width, height, unit, originX, originY] = [0, 0, 1, 0, 0];
  let upright = false;
  let places!: Record<PlaceId, Point>;
  let routes!: Record<BeltId | ShopId, Route>;

  const iso = (x: number, y: number, z = 0): [number, number] => [
    originX + (x - y) * unit,
    originY + (x + y) * unit * 0.5 - z * unit * 1.1,
  ];

  function layout() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    [width, height] = [rect.width, rect.height];
    for (const [c, context] of [[canvas, screen], [ground, groundContext]] as const) {
      c.width = Math.round(width * ratio);
      c.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    upright = width < 700;
    originX = width / 2;
    if (upright) {
      unit = Math.min(width / 12.8, height / 23);
      originY = height / 2 - unit * 0.2;
      places = { store: spot(-1.7, -9), factory: spot(1.55, -6.6), ware: spot(-0.4, -2.2), books: spot(-1.75, 0.8), a: spot(-1.7, 5.8), b: spot(1.55, 8.6) };
    } else {
      unit = Math.min(width / 36.5, height / 19);
      originY = height * (width < 1024 ? 0.54 : width < 1280 ? 0.61 : 0.575);
      places = { store: spot(-7.3, 2.2), factory: spot(-3.7, -0.4), ware: spot(0.3, 2.4), books: spot(1.9, -4.1), a: spot(4.9, -1.9), b: spot(7, 2.6) };
    }
    const { store, factory, ware, a, b } = places;
    routes = {
      in: route({ x: store.x, y: store.y + 7 }, store),
      raw: route(store, (upright ? cornerX : cornerY)(store, factory), factory),
      made: route(factory, (upright ? cornerY : cornerX)(factory, ware), ware),
      a: route(ware, (upright ? cornerX : cornerY)(ware, a), a),
      b: upright
        ? route(ware, cornerX(ware, a), { x: a.x, y: 2.4 }, { x: 6.5, y: 2.4 }, { x: 6.5, y: b.y }, b)
        : route(ware, cornerX(ware, b), b),
    };
  }

  // ------------------------------------------------------------ the business
  const stock = { raw: 14, ware: 30, a: 11, b: 13 };
  let made = stock.ware + stock.a + stock.b;
  let sold = 0;
  type Moving = { belt: BeltId; s: number; done?: boolean };
  type Truck = { to: ShopId; s: number; state: "load" | "go" | "drop" | "back"; load: number; wait: number };
  type Person = { shop: ShopId; x: number; y: number; state: "in" | "queue" | "out"; side: number; speed: number; still: boolean; got: boolean };
  type Coin = { shop: ShopId; s: number; side: number };
  let moving: Moving[] = [];
  let people: Person[] = [];
  let coins: Coin[] = [];
  let smoke: { s: number; stack: number; side: number }[] = [];
  const trucks: Truck[] = [
    { to: "a", s: 0, state: "load", load: 0, wait: 0 },
    { to: "b", s: 0, state: "load", load: 0, wait: 0.8 },
  ];
  const bars = [4, 9, 7, 5, 10, 8, 6, 4, 2];
  const pulse: Record<PlaceId, number> = { store: 0, factory: 0, ware: 0, books: 0, a: 0, b: 0 };
  const nextBuyer = { a: 0, b: 0.6 };
  /** Everyone waiting at each shop, longest wait first. */
  const queue: Record<ShopId, Person[]> = { a: [], b: [] };
  const nextServed = { a: 0, b: 0 };
  let [clock, nextDelivery, nextRun, crowdLeft] = [0, 0, 0, 0];

  const onBelt = (...belts: BeltId[]) => moving.filter((m) => belts.includes(m.belt)).length;
  const onTrucks = () => trucks.reduce((n, t) => n + t.load, 0);
  const held = () => stock.ware + stock.a + stock.b + onBelt("made") + onTrucks();

  function sell(p: Person) {
    stock[p.shop]--;
    sold++;
    p.got = true;
    p.state = "out";
    pulse[p.shop] = 1;
    coins.push({ shop: p.shop, s: 0, side: Math.random() - 0.5 });
  }

  /** Walks towards a point beside the shop, and says whether they have got there. */
  function walk(p: Person, to: Point, dt: number) {
    const [dx, dy] = [to.x - p.x, to.y - p.y];
    const distance = Math.hypot(dx, dy);
    const stride = p.speed * dt;
    p.still = distance <= stride;
    p.x = p.still ? to.x : p.x + (dx / distance) * stride;
    p.y = p.still ? to.y : p.y + (dy / distance) * stride;
    return p.still;
  }

  function step(dt: number) {
    clock += dt;
    for (const k of Object.keys(pulse) as PlaceId[]) pulse[k] = Math.max(0, pulse[k] - dt * 1.6);

    nextDelivery -= dt;
    if (!on.materials && nextDelivery <= 0 && stock.raw + onBelt("in") < CAPACITY.raw) {
      moving.push({ belt: "in", s: 0 });
      nextDelivery = 0.62;
    }
    // A run starts only with materials in the store and room in the warehouse.
    nextRun -= dt;
    if (nextRun <= 0 && stock.raw > 0 && stock.ware + onBelt("raw", "made") < CAPACITY.ware) {
      stock.raw--;
      moving.push({ belt: "raw", s: 0 });
      nextRun = 0.66;
    }
    for (const m of [...moving]) {
      m.s += dt * 2.1;
      if (m.s < routes[m.belt].length) continue;
      m.done = true;
      if (m.belt === "in") stock.raw++;
      else if (m.belt === "raw") {
        made++;
        pulse.factory = 1;
        moving.push({ belt: "made", s: 0 });
        smoke.push({ s: 0, stack: made % 2, side: Math.random() - 0.5 });
      } else {
        stock.ware++;
        pulse.ware = 0.6;
      }
    }
    moving = moving.filter((m) => !m.done);

    for (const t of trucks) {
      const start = 2.1;
      const end = routes[t.to].length - 2;
      t.wait -= dt;
      if (t.state === "load") {
        t.s = start;
        if (t.wait > 0) continue;
        if (t.load < CAPACITY.truck && stock.ware > 0 && stock[t.to] + t.load < CAPACITY.shop) {
          stock.ware--;
          t.load++;
          t.wait = 0.13;
        } else if (t.load >= 4) t.state = "go";
        else t.wait = 0.3;
      } else if (t.state === "go") {
        if (!on.trucks) t.s += dt * 3.1;
        if (t.s >= end) [t.s, t.state, t.wait] = [end, "drop", 0.3];
      } else if (t.state === "drop") {
        if (t.wait > 0) continue;
        if (t.load > 0) {
          t.load--;
          stock[t.to]++;
          pulse[t.to] = 0.7;
          t.wait = 0.13;
        } else t.state = "back";
      } else {
        if (!on.trucks) t.s -= dt * 3.6;
        if (t.s <= start) [t.state, t.wait] = ["load", 0.4];
      }
    }

    if (crowdLeft > 0 && (crowdLeft -= dt) <= 0) {
      on.crowd = false;
      report();
    }
    for (const shop of ["a", "b"] as const) {
      const line = queue[shop];
      // New stock goes to the front of the queue, one crate at a time.
      nextServed[shop] -= dt;
      if (line.length && line[0].still && stock[shop] > 0 && nextServed[shop] <= 0) {
        sell(line.shift()!);
        nextServed[shop] = 0.28;
      }
      nextBuyer[shop] -= dt;
      if (nextBuyer[shop] > 0) continue;
      // A crowd stops growing once the queue is full, and fewer people stop by when there is one.
      const gap = on.crowd && line.length < QUEUE_LIMIT ? 0.17 : line.length ? 2.6 : 1.55;
      nextBuyer[shop] = gap * (0.7 + Math.random() * 0.6);
      const side = Math.random() * 2 - 1;
      people.push({ shop, x: EDGE, y: side * 1.1 + 0.35, state: "in", side, speed: 1.45 + Math.random() * 0.45, still: false, got: false });
    }
    for (const p of people) {
      const line = queue[p.shop];
      if (p.state === "in") {
        // Nobody is sold a crate the shop does not have, and nobody jumps the queue.
        if (line.length || stock[p.shop] <= 0) {
          if (line.length < QUEUE_LIMIT) {
            p.state = "queue";
            line.push(p);
          } else p.state = "out";
        } else if (walk(p, { x: COUNTER, y: p.y }, dt)) sell(p);
      } else if (p.state === "queue") walk(p, queueSpot(line.indexOf(p)), dt);
      else walk(p, { x: EDGE, y: p.y }, dt);
    }
    people = people.filter((p) => p.state !== "out" || p.x < EDGE);

    for (const c of coins) {
      c.s += dt * 0.85;
      if (c.s < 1) continue;
      pulse.books = 1;
      bars[8] += 0.34;
      if (bars[8] >= 11) {
        bars.shift();
        bars.push(1);
      }
    }
    coins = coins.filter((c) => c.s < 1);
    for (const q of smoke) q.s += dt * 0.45;
    smoke = smoke.filter((q) => q.s < 1);
  }

  // ---------------------------------------------------------------- drawing
  function shape(points: [number, number][], fill: string, stroke?: string) {
    g.beginPath();
    points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (stroke) {
      g.strokeStyle = stroke;
      g.stroke();
    }
  }
  function box(x: number, y: number, z: number, w: number, d: number, h: number, [top, left, right]: Faces, edge?: string) {
    const [x0, x1, y0, y1, z1] = [x - w / 2, x + w / 2, y - d / 2, y + d / 2, z + h];
    shape([iso(x0, y1, z), iso(x1, y1, z), iso(x1, y1, z1), iso(x0, y1, z1)], left);
    shape([iso(x1, y0, z), iso(x1, y1, z), iso(x1, y1, z1), iso(x1, y0, z1)], right);
    shape([iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)], top, edge);
  }
  function glow(p: Point, radius: number, colour: string, strength: number, z = 0.4) {
    const alpha = Math.min(1, strength * palette.glow);
    if (alpha <= 0) return;
    const [x, y] = iso(p.x, p.y, z);
    const r = radius * unit;
    const gradient = g.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, colour + Math.round(alpha * 255).toString(16).padStart(2, "0"));
    gradient.addColorStop(1, `${colour}00`);
    g.fillStyle = gradient;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function road(r: Route, w: number, colour: string, dash?: [number, number], offset = 0) {
    g.lineJoin = g.lineCap = "round";
    if (dash) g.lineCap = "butt";
    g.setLineDash(dash ? dash.map((d) => d * unit) : []);
    g.lineDashOffset = offset * unit;
    g.beginPath();
    r.points.forEach((p, i) => (i ? g.lineTo(...iso(p.x, p.y)) : g.moveTo(...iso(p.x, p.y))));
    g.strokeStyle = colour;
    g.lineWidth = w * unit;
    g.stroke();
    g.setLineDash([]);
  }
  function stack(p: Point, count: number, across: number, deep: number, faces: Faces, size = 0.36, gap = 0.44) {
    for (let i = 0; i < count; i++) {
      const n = i % (across * deep);
      box(p.x + ((n % across) - (across - 1) / 2) * gap, p.y + (Math.floor(n / across) - (deep - 1) / 2) * gap, 0.2 + Math.floor(i / (across * deep)) * 0.37, size, size, 0.33, faces);
    }
  }
  /** Lit windows on the two walls that face us. */
  function windows(x: number, y: number, w: number, d: number, h: number, lit: number) {
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++) {
        const u = (i + 0.5) / 5;
        const z = ((j + 0.55) * h) / 2;
        const e = h * 0.11;
        const k = (i * 7 + j * 3) % 5 === 0 ? 0 : lit;
        const [cx, cy, sx, sy] = [x - w / 2 + u * w, y - d / 2 + u * d, w * 0.056, d * 0.056];
        shape([iso(cx - sx, y + d / 2, z - e), iso(cx + sx, y + d / 2, z - e), iso(cx + sx, y + d / 2, z + e), iso(cx - sx, y + d / 2, z + e)], mix(palette.windowOff[0], palette.windowOn[0], k));
        shape([iso(x + w / 2, cy - sy, z - e), iso(x + w / 2, cy + sy, z - e), iso(x + w / 2, cy + sy, z + e), iso(x + w / 2, cy - sy, z + e)], mix(palette.windowOff[1], palette.windowOn[1], k));
      }
  }
  function drawFactory({ x, y }: Point) {
    box(x, y, 0, 3, 3, 0.18, palette.slab, palette.edge);
    box(x - 0.75, y - 0.85, 0.18, 0.4, 0.4, 2.3, palette.wall, palette.edge);
    box(x + 0.1, y - 0.85, 0.18, 0.4, 0.4, 2.6, palette.wall, palette.edge);
    box(x, y + 0.1, 0.18, 2.4, 1.9, 1.5, palette.wall, palette.edge);
    windows(x, y + 0.1, 2.4, 1.9, 1.75, pulse.factory * 2 + (stock.raw > 0 ? 0.55 : 0));
    for (let i = 0; i < 3; i++) box(x - 0.8 + i * 0.8, y + 0.1, 1.68, 0.42, 1.5, 0.22, palette.wall, palette.edge);
    for (const q of smoke) {
      const [sx, sy] = iso(x + (q.stack ? 0.1 : -0.75) + q.side * 0.5 * q.s, y - 0.85, 2.7 + q.s * 1.9);
      g.fillStyle = `rgba(${palette.smoke},${0.22 * (1 - q.s)})`;
      g.beginPath();
      g.arc(sx, sy, unit * (0.14 + 0.42 * q.s), 0, Math.PI * 2);
      g.fill();
    }
  }
  function drawShop(p: Point, count: number) {
    box(p.x, p.y, 0, 3, 3, 0.18, palette.slab, palette.edge);
    const [x, y] = [p.x - 0.75, p.y - 0.6];
    box(x, y, 0.18, 1.3, 1.6, 1.25, palette.wall, palette.edge);
    const front = x + 0.65;
    shape([iso(front, y - 0.55, 0.3), iso(front, y + 0.55, 0.3), iso(front, y + 0.55, 0.98), iso(front, y - 0.55, 0.98)], mix(palette.windowOff[1], palette.windowOn[0], count > 0 ? 1 : 0));
    for (let i = 0; i < 6; i++) {
      const u = y - 0.75 + i * 0.25;
      shape([iso(front, u, 1.2), iso(front, u + 0.25, 1.2), iso(front + 0.37, u + 0.25, 1), iso(front + 0.37, u, 1)], i % 2 ? "#f3eefc" : "#7c3dfd");
    }
    stack({ x: p.x + 0.72, y: p.y + 0.62 }, count, 3, 3, CRATE);
  }
  function drawTruck(t: Truck, q: ReturnType<Route["at"]>) {
    const facing = (t.state === "back" ? -1 : 1) * q.dir;
    const [w, d] = q.alongX ? [1.5, 0.7] : [0.7, 1.5];
    const cab = { x: q.x + (q.alongX ? facing * 0.95 : 0), y: q.y + (q.alongX ? 0 : facing * 0.95) };
    const drawCab = () => box(cab.x, cab.y, 0.1, q.alongX ? 0.45 : 0.66, q.alongX ? 0.66 : 0.45, 0.72, palette.cab);
    const drawBed = () => {
      box(q.x, q.y, 0.12, w, d, 0.14, palette.bed);
      for (let i = 0; i < t.load; i++) {
        const along = ((i % 4) - 1.5) * 0.36;
        const side = i < 4 ? -0.17 : 0.17;
        box(q.x + (q.alongX ? along : side), q.y + (q.alongX ? side : along), 0.27, 0.32, 0.32, 0.31, CRATE);
      }
    };
    if (facing > 0) {
      drawBed();
      drawCab();
      glow({ x: cab.x + (q.alongX ? 0.5 : 0), y: cab.y + (q.alongX ? 0 : 0.5) }, 0.8, "#ffe9b8", 0.5, 0.3);
    } else {
      drawCab();
      drawBed();
    }
  }
  function drawPerson(p: Person, x: number, y: number) {
    const [u, v] = iso(x, y, 0.38 + (p.still ? 0.018 * Math.sin(clock * 2 + p.side * 9) : 0.05 * Math.abs(Math.sin(clock * 9 + p.side * 9))));
    const colour = p.state === "out" && !p.got ? palette.turnedAway : palette.person;
    g.globalAlpha = Math.max(0, Math.min(1, (EDGE - p.x) * 2.2));
    g.strokeStyle = g.fillStyle = colour;
    g.lineCap = "round";
    g.lineWidth = unit * 0.17;
    g.beginPath();
    g.moveTo(u, v + unit * 0.02);
    g.lineTo(u, v + unit * 0.24);
    g.stroke();
    g.beginPath();
    g.arc(u, v - unit * 0.16, unit * 0.115, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 1;
    if (p.got) box(x + 0.16, y + 0.16, 0.18, 0.26, 0.26, 0.26, CRATE);
    g.globalAlpha = 1;
  }
  /** The line painted on the ground for people to queue along. */
  function drawQueueLine(shop: ShopId) {
    const { x, y } = places[shop];
    g.beginPath();
    [0, LANE - 1, LANE, QUEUE_LIMIT - 1].map(queueSpot).forEach((q, i) => (i ? g.lineTo(...iso(x + q.x, y + q.y)) : g.moveTo(...iso(x + q.x, y + q.y))));
    g.globalAlpha = Math.min(1, queue[shop].length / 4);
    g.strokeStyle = palette.line;
    g.lineWidth = unit * 0.07;
    g.stroke();
    g.globalAlpha = g.lineWidth = 1;
  }
  function drawCoin(c: Coin) {
    const from = iso(places[c.shop].x, places[c.shop].y, 1.4);
    const to = iso(places.books.x + 0.72, places.books.y + 0.72, upright ? 1 : 1.6);
    const over = [(from[0] + to[0]) / 2 + c.side * unit, Math.min(from[1], to[1]) - unit * (upright ? 1.4 : 2.6)];
    for (let i = 7; i >= 0; i--) {
      const s = c.s - i * 0.022;
      if (s < 0) continue;
      const at = (n: 0 | 1) => (1 - s) ** 2 * from[n] + 2 * s * (1 - s) * over[n] + s * s * to[n];
      g.fillStyle = `rgba(${palette.coin},${(1 - i / 8) * 0.95})`;
      g.beginPath();
      g.arc(at(0), at(1), unit * (0.125 - 0.011 * i), 0, Math.PI * 2);
      g.fill();
    }
  }

  function paintGround() {
    if (!width) return;
    g = groundContext;
    g.clearRect(0, 0, width, height);

    const [hx, hy] = iso(0, 0);
    const reach = Math.max(width, height) * 0.5;
    const haze = g.createRadialGradient(hx, hy, 0, hx, hy, reach);
    haze.addColorStop(0, palette.haze);
    haze.addColorStop(1, `${palette.haze.slice(0, 7)}00`);
    g.fillStyle = haze;
    g.fillRect(0, 0, width, height);

    g.lineWidth = 1;
    const lines = upright ? 16 : 22;
    for (let i = -lines; i <= lines; i++) {
      g.strokeStyle = `rgba(${palette.grid},${0.085 * (1 - Math.abs(i) / lines)})`;
      g.beginPath();
      g.moveTo(...iso(i, -lines));
      g.lineTo(...iso(i, lines));
      g.moveTo(...iso(-lines, i));
      g.lineTo(...iso(lines, i));
      g.stroke();
    }

    road(routes.a, 0.74, palette.road);
    road(routes.b, 0.74, palette.road);
    for (const belt of ["in", "raw", "made"] as const) road(routes[belt], 0.4, palette.belt);
    g = screen;
  }

  function draw() {
    if (!width) return;
    const { store, factory, ware, books, a, b } = places;
    g.clearRect(0, 0, width, height);
    g.drawImage(ground, 0, 0, width, height);

    for (const shop of ["a", "b"] as const) road(routes[shop], 0.045, on.trucks ? palette.lineHeld : palette.line, [0.3, 0.34]);
    for (const belt of ["in", "raw", "made"] as const) {
      road(routes[belt], 0.05, palette.beltLine, [0.1, 0.22], belt === "in" && on.materials ? 0 : -clock * 1.1);
    }

    glow(factory, 3.6, "#ff8a3d", 0.1 + 0.22 * pulse.factory, 0.6);
    glow(ware, 4, "#7c3dfd", 0.2 + 0.12 * pulse.ware);
    if (stock.a) glow(a, 3.4, "#ffb35c", 0.12 + 0.16 * pulse.a);
    if (stock.b) glow(b, 3.4, "#ffb35c", 0.12 + 0.16 * pulse.b);
    glow(books, 3.4, "#ffd45c", 0.1 + 0.22 * pulse.books, 0.6);
    g.lineWidth = 1;

    for (const shop of ["a", "b"] as const) if (queue[shop].length) drawQueueLine(shop);

    // Everything that stands on the ground, painted from the back forwards.
    const items: [depth: number, paint: () => void][] = [
      [store.x + store.y, () => {
        box(store.x, store.y, 0, 2.4, 2.4, 0.18, palette.slab, palette.edge);
        stack(store, stock.raw, 4, 3, SACK, 0.4, 0.5);
      }],
      [factory.x + factory.y, () => drawFactory(factory)],
      [ware.x + ware.y, () => {
        box(ware.x, ware.y, 0, 3.4, 3.4, 0.18, palette.slab, palette.edge);
        stack(ware, stock.ware, 4, 4, CRATE, 0.5, 0.62);
      }],
      [a.x + a.y, () => drawShop(a, stock.a)],
      [b.x + b.y, () => drawShop(b, stock.b)],
      [books.x + books.y, () => {
        box(books.x, books.y, 0, 2.6, 2.6, 0.18, palette.slab, palette.edge);
        bars.forEach((h, i) => box(books.x + ((i % 3) - 1) * 0.72, books.y + (Math.floor(i / 3) - 1) * 0.72, 0.18, 0.5, 0.5, h * (upright ? 0.12 : 0.2), i === 8 ? palette.barNow : palette.bar));
      }],
    ];
    for (const m of moving) {
      const q = routes[m.belt].at(m.s);
      const inside = (p: Point, r: number) => Math.abs(q.x - p.x) < r && Math.abs(q.y - p.y) < r;
      if (inside(factory, 1.35) || inside(store, 1.05) || inside(ware, 1.55)) continue;
      items.push([q.x + q.y, () => box(q.x, q.y, 0.06, 0.36, 0.36, 0.33, m.belt === "made" ? CRATE : SACK)]);
    }
    for (const t of trucks) {
      const q = routes[t.to].at(t.s);
      items.push([q.x + q.y, () => drawTruck(t, q)]);
    }
    for (const p of people) {
      const x = places[p.shop].x + p.x;
      const y = places[p.shop].y + p.y;
      items.push([x + y, () => drawPerson(p, x, y)]);
    }
    items.sort((p, q) => p[0] - q[0]).forEach(([, paint]) => paint());
    coins.forEach(drawCoin);

    g.font = FONT.replace("{size}", upright ? "12" : "14").replace("var-body", fontFamily);
    g.textAlign = "center";
    g.fillStyle = palette.label;
    const label = (p: Point, text: string, below: number, across = 0) => {
      const [x, y] = iso(p.x, p.y);
      g.fillText(text, x + across * unit, y + below * unit);
    };
    label(store, "Materials", 2);
    label(factory, "Factory", 2.35);
    label(ware, "Warehouse", 2.55, upright ? 1.3 : 0);
    label(a, "Shop", 2.35);
    label(b, "Shop", 2.35);
    label(books, "Accounts", 2.1);
  }

  // ------------------------------------------------------------------ words
  let lastText = "";
  function report() {
    const here = held();
    const missing = made - sold - here;
    const waiting = queue.a.length + queue.b.length;
    let event = "";
    if (on.trucks) {
      const n = onTrucks();
      event = n
        ? `${n} ${n === 1 ? "crate is" : "crates are"} held on the trucks, no longer in the warehouse and not yet in a shop. ${n === 1 ? "It still counts" : "They still count"}.`
        : "The trucks are held where they are. Nothing more reaches the shops.";
    }
    else if (on.materials) event = stock.raw > 0 ? "No more deliveries. The factory works through what it has left." : "Out of materials, so the factory stops and waits.";
    else if (on.crowd) event = stock.a > 0 && stock.b > 0 ? "Here they come." : "A shelf is empty, so people queue. The shop never sells a crate it does not have.";
    else if (waiting > 2) event = "People are still queuing. The next crates go to whoever has waited longest.";
    // The count changes too often to read aloud, so it is shown but not announced.
    const count = waiting > 2 ? ` ${waiting} waiting.` : "";
    const text = event ? event + count : `${made} crates made. ${here} in stock or on the road, ${sold} sold. ${missing === 0 ? "None" : missing} missing.`;
    const key = text + JSON.stringify(on);
    if (key === lastText) return;
    lastText = key;
    onStatus({ text, event, on: { ...on } });
  }

  // ---------------------------------------------------------------- running
  let [frame, previous, lastReport] = [0, 0, 0];
  function tick(now: number) {
    step(Math.min(0.05, previous ? (now - previous) / 1000 : 0));
    previous = now;
    draw();
    if (now - lastReport > 600) {
      lastReport = now;
      report();
    }
    frame = requestAnimationFrame(tick);
  }

  layout();
  paintGround();
  // Start part-way through a working day, with everything already moving.
  for (let i = 0; i < 900; i++) step(1 / 30);
  report();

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
    resize() {
      layout();
      paintGround();
      draw();
    },
    setDark(dark: boolean) {
      palette = dark ? DARK : LIGHT;
      paintGround();
      draw();
    },
    toggle(kind: Disruption) {
      on[kind] = !on[kind];
      if (kind === "crowd") {
        crowdLeft = on.crowd ? CROWD_SECONDS : 0;
        // "Send them home" means the queue too.
        if (!on.crowd) for (const line of [queue.a, queue.b]) for (const p of line.splice(0)) p.state = "out";
      }
      report();
    },
  };
}

export type World = ReturnType<typeof createWorld>;
