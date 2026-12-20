import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/**
 * A small hotel that explains StayFlow. Everything it does is a function of one
 * number, the chapter: 0 is the first screen, 1 the second, 1.5 halfway between.
 * Nothing is remembered between frames, so it looks the same scrolled up or down.
 */
export type HotelScene = {
  /** Draws the given chapter. `time` is in seconds and only drives the idle sway. */
  render: (chapter: number, time: number) => void;
  resize: (width: number, height: number, pixelRatio: number) => void;
  dispose: () => void;
};

/* ---------- Timing ---------- */

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before `from`, 1 after `to`, eased between. */
const during = (p: number, from: number, to: number) => smooth(clamp((p - from) / (to - from)));
/** One value per chapter. It holds near each chapter and moves between them. */
function track(values: number[], p: number) {
  const i = Math.min(values.length - 2, Math.max(0, Math.floor(p)));
  return mix(values[i], values[i + 1], during(p - i, 0.12, 0.88));
}

/* ---------- Sizes and colours ---------- */

const ROOM = { w: 1.5, h: 1.2, d: 1.7 };
const LOBBY = 1.35;
const WIDTH = ROOM.w * 4;
const PANEL = { w: ROOM.w - 0.08, h: ROOM.h - 0.1 };

const colour = {
  plaster: "#f7f5ef",
  wall: "#e9ebe4",
  slab: "#ffffff",
  frame: "#2b3a34",
  free: "#58b48c",
  guest: "#4b7fb9",
  cleaning: "#f3c148",
  green: "#17624e",
  greenPale: "#cfe5da",
  glass: "#b9cdd0",
  lamp: "#ffd98a",
  wood: "#b98a5e",
  brass: "#d8a84a",
  ink: "#13201a",
  tank: "#26302c",
  ground: "#e3ebe4",
} as const;

type Look = "free" | "guest" | "cleaning";

const ROOMS: { number: string; look: Look }[] = [
  { number: "101", look: "guest" },
  { number: "102", look: "free" },
  { number: "103", look: "cleaning" },
  { number: "104", look: "guest" },
  { number: "201", look: "free" },
  { number: "202", look: "guest" },
  { number: "203", look: "free" },
  { number: "204", look: "cleaning" },
  { number: "301", look: "guest" },
  { number: "302", look: "free" },
  { number: "303", look: "guest" },
  { number: "304", look: "free" },
];
/** The room the story follows: booked, checked in, billed, cleaned. */
const STAR = 6;

/** When each room changes colour, as [chapter, look]. */
const changes: Record<number, [number, Look][]> = {
  2: [[5.0, "free"]],
  [STAR]: [
    [2.36, "guest"],
    [4.5, "cleaning"],
    [5.2, "free"],
  ],
  7: [[5.1, "free"]],
};

/* ---------- Drawing text on things ---------- */

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

function printed(width: number, height: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/* ---------- The scene ---------- */

export async function createHotelScene(canvas: HTMLCanvasElement, font: string): Promise<HotelScene> {
  await Promise.all([document.fonts.load(`700 40px ${font}`, "A₹"), document.fonts.load(`500 40px ${font}`, "A₹")]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.4;
  pmrem.dispose();

  const sun = new THREE.DirectionalLight("#fff1dc", 2.1);
  sun.position.set(-6, 11, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -6, near: 1, far: 32 });
  scene.add(sun, new THREE.HemisphereLight("#ffffff", "#b9cbc0", 0.35));

  const camera = new THREE.PerspectiveCamera(26, 1, 1, 90);

  const paint = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
  const material = {
    plaster: paint(colour.plaster),
    wall: paint(colour.wall),
    slab: paint(colour.slab),
    frame: paint(colour.frame, 0.6),
    green: paint(colour.green, 0.7),
    greenPale: paint(colour.greenPale),
    wood: paint(colour.wood),
    linen: paint("#ffffff", 0.95),
    blanket: paint(colour.green, 0.95),
    tank: paint(colour.tank, 0.5),
    leaf: paint("#3f8a68", 0.9),
    ground: paint(colour.ground, 1),
    glass: new THREE.MeshStandardMaterial({ color: colour.glass, roughness: 0.15, metalness: 0.1 }),
    lamp: new THREE.MeshStandardMaterial({ color: colour.lamp, emissive: colour.lamp, emissiveIntensity: 0.9 }),
    brass: new THREE.MeshStandardMaterial({ color: colour.brass, roughness: 0.28, metalness: 0.85 }),
    coin: new THREE.MeshStandardMaterial({ color: "#e9b84f", roughness: 0.35, metalness: 0.6 }),
  };

  const unit = new THREE.BoxGeometry(1, 1, 1);
  function box(parent: THREE.Object3D, size: [number, number, number], at: [number, number, number], m: THREE.Material, round = 0) {
    const mesh = round
      ? new THREE.Mesh(new RoundedBoxGeometry(...size, 3, round), m)
      : new THREE.Mesh(unit, m);
    if (!round) mesh.scale.set(...size);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function label(parent: THREE.Object3D, size: [number, number], at: [number, number, number], px: [number, number], draw: Draw, see = false) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({ map: printed(...px, draw), toneMapped: false, transparent: see }),
    );
    mesh.position.set(...at);
    parent.add(mesh);
    return mesh;
  }
  const write = (c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight = 600, align: CanvasTextAlign = "left", ink: string = colour.ink) => {
    c.font = `${weight} ${size}px ${font}`;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillStyle = ink;
    c.fillText(text, x, y);
  };
  const fill = (c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number, r = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };

  /* Hotel: lobby, three floors, roof */
  const hotel = new THREE.Group();
  scene.add(hotel);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 4.7, 0.16, 96), material.ground);
  plinth.position.y = -0.08;
  plinth.receiveShadow = true;
  hotel.add(plinth);

  const front = ROOM.d / 2;
  box(hotel, [WIDTH + 0.5, 0.14, ROOM.d + 1.3], [0, 0.07, 0.3], material.slab);
  box(hotel, [WIDTH, LOBBY - 0.14, 0.1], [0, 0.14 + (LOBBY - 0.14) / 2, -front + 0.05], material.plaster);
  for (const side of [-1, 1]) {
    box(hotel, [0.12, LOBBY - 0.14, ROOM.d], [side * (WIDTH / 2 - 0.06), 0.14 + (LOBBY - 0.14) / 2, 0], material.plaster);
    box(hotel, [1.75, LOBBY - 0.14, 0.1], [side * (WIDTH / 2 - 0.875), 0.14 + (LOBBY - 0.14) / 2, front - 0.05], material.plaster);
    box(hotel, [1.05, 0.62, 0.06], [side * (WIDTH / 2 - 0.9), 0.78, front + 0.01], material.frame);
    box(hotel, [0.93, 0.5, 0.06], [side * (WIDTH / 2 - 0.9), 0.78, front + 0.03], material.lamp);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.28, 20), material.frame);
    pot.position.set(side * 1.42, 0.28, front + 0.42);
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 2), material.leaf);
    bush.position.set(side * 1.42, 0.66, front + 0.42);
    pot.castShadow = bush.castShadow = true;
    hotel.add(pot, bush);
  }
  // Open entrance with the reception desk inside
  box(hotel, [1.3, 0.46, 0.4], [0, 0.37, -0.1], material.wood, 0.04);
  box(hotel, [1.4, 0.05, 0.5], [0, 0.62, -0.1], material.slab);
  box(hotel, [0.34, 0.22, 0.03], [0.3, 0.77, -0.05], material.frame).rotation.x = -0.2;
  const awning = new THREE.Group();
  awning.position.set(0, LOBBY - 0.06, front);
  awning.rotation.x = 0.42;
  const stripes = 14;
  for (let i = 0; i < stripes; i++) {
    const w = (WIDTH - 0.5) / stripes;
    const m = i % 2 ? material.slab : material.green;
    box(awning, [w, 0.04, 0.86], [-(WIDTH - 0.5) / 2 + w * (i + 0.5), 0, 0.43], m);
    const flap = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 20, Math.PI, Math.PI), m);
    flap.position.set(-(WIDTH - 0.5) / 2 + w * (i + 0.5), 0.02, 0.861);
    awning.add(flap);
  }
  hotel.add(awning);

  const floors: THREE.Group[] = [];
  type Cell = { hinge: THREE.Group; wall: THREE.MeshStandardMaterial; back: THREE.MeshStandardMaterial; glass: THREE.MeshStandardMaterial; panel: THREE.Mesh };
  const cells: Cell[] = [];
  const panelShape = new RoundedBoxGeometry(PANEL.w, PANEL.h, 0.08, 3, 0.03);

  for (let f = 0; f < 3; f++) {
    const floor = new THREE.Group();
    floors.push(floor);
    hotel.add(floor);
    const mid = ROOM.h / 2;
    box(floor, [WIDTH + 0.16, 0.1, ROOM.d + 0.16], [0, 0, 0], material.slab);
    for (let wall = 0; wall <= 4; wall++) {
      box(floor, [0.07, ROOM.h - 0.1, ROOM.d - 0.1], [-WIDTH / 2 + wall * ROOM.w + (wall === 0 ? 0.035 : wall === 4 ? -0.035 : 0), mid, -0.02], material.plaster);
    }
    for (let i = 0; i < 4; i++) {
      const index = f * 4 + i;
      const x = -WIDTH / 2 + ROOM.w * (i + 0.5);
      const back = paint(colour.wall);
      box(floor, [ROOM.w, ROOM.h - 0.1, 0.08], [x, mid, -front + 0.04], back);
      // A window at the back, so the hotel looks finished from behind
      box(floor, [0.5, 0.5, 0.04], [x, mid + 0.05, -front - 0.005], material.frame);
      box(floor, [0.4, 0.4, 0.04], [x, mid + 0.05, -front - 0.02], material.glass);

      box(floor, [0.78, 0.16, 1.12], [x - 0.2, 0.16, -0.16], material.wood);
      box(floor, [0.74, 0.14, 1.08], [x - 0.2, 0.3, -0.16], material.linen, 0.05);
      box(floor, [0.78, 0.15, 0.66], [x - 0.2, 0.31, 0.08], material.blanket, 0.05);
      box(floor, [0.5, 0.1, 0.24], [x - 0.2, 0.41, -0.54], material.linen, 0.04);
      box(floor, [0.24, 0.3, 0.24], [x + 0.44, 0.2, -0.55], material.wood);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.16, 20), material.lamp);
      lamp.position.set(x + 0.44, 0.46, -0.55);
      floor.add(lamp);

      // The front of the room swings open like a door
      const hinge = new THREE.Group();
      hinge.position.set(x - PANEL.w / 2, mid, front);
      floor.add(hinge);
      const wall = paint(colour.plaster);
      const panel = new THREE.Mesh(panelShape, wall);
      panel.position.x = PANEL.w / 2;
      panel.castShadow = panel.receiveShadow = true;
      hinge.add(panel);
      box(panel, [0.72, 0.66, 0.05], [-0.2, 0.02, 0.03], material.slab);
      const glass = new THREE.MeshStandardMaterial({ color: colour.glass, roughness: 0.2, emissive: colour.lamp, emissiveIntensity: 0 });
      box(panel, [0.28, 0.54, 0.05], [-0.36, 0.02, 0.045], glass);
      box(panel, [0.28, 0.54, 0.05], [-0.04, 0.02, 0.045], glass);
      box(panel, [0.84, 0.05, 0.14], [-0.2, -0.33, 0.07], material.slab);
      label(panel, [0.4, 0.2], [0.42, 0.28, 0.0415], [256, 128], (c, w, h) => write(c, ROOMS[index].number, w / 2, h / 2, 92, 700, "center"), true);
      cells.push({ hinge, wall, back, glass, panel });
    }
  }

  const roof = new THREE.Group();
  hotel.add(roof);
  box(roof, [WIDTH + 0.3, 0.14, ROOM.d + 0.3], [0, 0, 0], material.slab);
  for (const side of [-1, 1]) {
    box(roof, [WIDTH + 0.3, 0.2, 0.08], [0, 0.16, side * (front + 0.11)], material.plaster);
    box(roof, [0.08, 0.2, ROOM.d + 0.3], [side * (WIDTH / 2 + 0.11), 0.16, 0], material.plaster);
    box(roof, [0.05, 0.5, 0.05], [side * 0.85 - 0.9, 0.35, 0.45], material.frame);
  }
  box(roof, [2.5, 0.62, 0.08], [-0.9, 0.78, 0.45], material.green, 0.03);
  label(roof, [2.4, 0.56], [-0.9, 0.78, 0.4915], [960, 224], (c, w, h) => {
    fill(c, colour.green, 0, 0, w, h);
    write(c, "HOTEL", w / 2, h / 2 + 8, 170, 700, "center", "#ffffff");
  });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.62, 32), material.tank);
  tank.position.set(1.9, 0.48, -0.2);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.12, 32), material.tank);
  lid.position.set(1.9, 0.85, -0.2);
  tank.castShadow = lid.castShadow = true;
  roof.add(tank, lid);

  /* Things that come forward to explain a chapter */
  const booking = new THREE.Group();
  box(booking, [2.5, 1.7, 0.07], [0, 0, 0], material.slab, 0.03);
  label(booking, [2.4, 1.6], [0, 0, 0.0365], [1200, 800], (c, w, h) => {
    fill(c, "#ffffff", 0, 0, w, h);
    write(c, "Asha Verma", 60, 110, 96, 700);
    write(c, "Friday to Sunday", 60, 225, 62, 500, "left", "#55635c");
    const days = ["W", "T", "F", "S", "S", "M"];
    days.forEach((day, i) => {
      const x = 60 + i * 183;
      const taken = i === 2 || i === 3;
      fill(c, taken ? colour.guest : "#eaf0ec", x, 320, 165, 165, 24);
      write(c, day, x + 82, 405, 76, 600, "center", taken ? "#ffffff" : "#55635c");
    });
    fill(c, colour.green, 60, 575, w - 120, 160, 28);
    write(c, "Room 203 is free", w / 2, 658, 74, 600, "center", "#ffffff");
  });

  const key = new THREE.Group();
  const turned = (mesh: THREE.Mesh, x: number, y: number) => {
    mesh.position.set(x, y, 0);
    mesh.castShadow = true;
    key.add(mesh);
  };
  turned(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.095, 24, 64), material.brass), 0, 0.75);
  turned(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.3, 32), material.brass), 0, -0.22);
  box(key, [0.34, 0.14, 0.12], [0.2, -0.55, 0], material.brass, 0.03);
  box(key, [0.26, 0.14, 0.12], [0.16, -0.8, 0], material.brass, 0.03);
  turned(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 16, 48), material.brass), -0.4, 0.72);
  const tag = new THREE.Group();
  tag.position.set(-0.62, 0.2, 0);
  tag.rotation.z = -0.16;
  key.add(tag);
  box(tag, [0.5, 0.86, 0.09], [0, 0, 0], material.green, 0.04);
  for (const side of [1, -1]) {
    const face = label(tag, [0.44, 0.44], [0, -0.05, side * 0.0465], [256, 256], (c, w, h) => write(c, "203", w / 2, h / 2, 128, 700, "center", "#ffffff"), true);
    if (side < 0) face.rotation.y = Math.PI;
  }

  const bill = new THREE.Group();
  const paperShape = new THREE.PlaneGeometry(2.1, 2.9, 1, 28);
  const points = paperShape.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i) / 2.9;
    points.setZ(i, 0.1 * Math.sin(y * 5.2) + (y < -0.38 ? (-0.38 - y) * 2.2 : 0));
  }
  paperShape.computeVertexNormals();
  const paper = new THREE.Mesh(
    paperShape,
    new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      toneMapped: false,
      map: printed(1050, 1450, (c, w, h) => {
        fill(c, "#ffffff", 0, 0, w, h);
        write(c, "Bill", 80, 130, 120, 700);
        write(c, "Room 203", w - 80, 135, 60, 500, "right", "#55635c");
        const rows: [string, string][] = [
          ["Room, 2 nights", "₹3,600"],
          ["Food and tea", "₹400"],
          ["GST 5%", "₹200"],
        ];
        rows.forEach(([name, amount], i) => {
          write(c, name, 80, 330 + i * 130, 66, 500);
          write(c, amount, w - 80, 330 + i * 130, 66, 600, "right");
        });
        fill(c, "#dde4df", 80, 690, w - 160, 6);
        write(c, "Total", 80, 800, 86, 700);
        write(c, "₹4,200", w - 80, 800, 104, 700, "right");
        fill(c, colour.greenPale, 80, 920, w - 160, 170, 30);
        write(c, "Paid by UPI", w / 2, 1008, 76, 600, "center", colour.green);
      }),
    }),
  );
  paper.castShadow = true;
  bill.add(paper);

  const cash = new THREE.Group();
  const coinShape = new THREE.CylinderGeometry(0.6, 0.6, 0.12, 48);
  const stacks = [
    { name: "Cash", amount: "₹6,800", coins: 11 },
    { name: "UPI", amount: "₹9,400", coins: 16 },
    { name: "Card", amount: "₹3,200", coins: 6 },
  ].map(({ name, amount, coins }, s) => {
    const x = (s - 1) * 1.75;
    const stack = new THREE.InstancedMesh(coinShape, material.coin, coins);
    const place = new THREE.Matrix4();
    for (let i = 0; i < coins; i++) {
      place.makeTranslation(x + Math.sin(i * 12.9 + s) * 0.03, 0.07 + i * 0.135, Math.cos(i * 7.3 + s) * 0.03);
      stack.setMatrixAt(i, place);
    }
    stack.castShadow = stack.receiveShadow = true;
    stack.frustumCulled = false;
    cash.add(stack);
    const sign = new THREE.Group();
    sign.position.set(x, 0.36, 0.95);
    sign.rotation.x = -0.28;
    cash.add(sign);
    box(sign, [1.5, 0.74, 0.06], [0, 0, 0], material.slab, 0.03);
    label(sign, [1.42, 0.66], [0, 0, 0.0315], [640, 298], (c, w, h) => {
      fill(c, "#ffffff", 0, 0, w, h);
      write(c, name, w / 2, 82, 72, 500, "center", "#55635c");
      write(c, amount, w / 2, 200, 124, 700, "center");
    });
    return { stack, coins };
  });

  const phone = new THREE.Group();
  box(phone, [4.5, 0.3, 8.6], [0, -0.16, 0], material.frame, 0.14);
  const screen = label(phone, [4.2, 8.3], [0, -0.006, 0], [1012, 2000], (c, w, h) => {
    fill(c, "#f5f7f4", 0, 0, w, h);
    write(c, "Rooms", 70, 1085, 92, 700);
    write(c, "Today", w - 70, 1090, 60, 500, "right", "#55635c");
    const final: Look[] = ["guest", "free", "free", "guest", "free", "guest", "free", "free", "guest", "free", "guest", "free"];
    final.forEach((look, i) => {
      const x = 70 + (i % 4) * 224;
      const y = 1180 + (2 - Math.floor(i / 4)) * 224;
      fill(c, colour[look], x, y, 200, 200, 34);
      write(c, ROOMS[i].number, x + 100, y + 104, 72, 700, "center", look === "guest" ? "#ffffff" : colour.ink);
    });
  });
  screen.rotation.x = -Math.PI / 2;

  scene.add(booking, key, bill, cash, phone);
  let aspect = 1;
  let frame = { w: 1, h: 1 };

  /* ---------- One frame ---------- */

  const shades = {
    wall: new THREE.Color(colour.wall),
    free: new THREE.Color(colour.free),
    guest: new THREE.Color(colour.guest),
    cleaning: new THREE.Color(colour.cleaning),
  };
  const mixed = new THREE.Color();
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();

  function show(group: THREE.Object3D, scale: number) {
    group.visible = scale > 0.004;
    group.scale.setScalar(Math.max(scale, 0.004));
  }

  function render(p: number, time: number) {
    const wide = aspect >= 1;

    /* Camera: how far, how high, what it looks at */
    const far = wide ? track([17.5, 17.5, 15.5, 14, 16.5, 21, 18.5, 16.5], p) : track([18, 17.5, 18, 17.5, 18, 21, 18.5, 17], p) / clamp(aspect / 0.98);
    const look = track([2.75, 2.75, 3.0, 3.1, 2.6, 3.2, 2.2, 1.0], p);
    const height = track([4.2, 3.6, 3.7, 3.7, 4.0, 4.6, 5.0, 15.5], p);
    const side = wide ? track([0, 0, 0.5, 0.75, 0, 0, 0, 0], p) : 0;
    camera.position.set(side, height, far);
    camera.lookAt(side, look, 0);
    // Beside the words on a computer. On a phone the canvas already sits above them.
    const { w, h } = frame;
    camera.setViewOffset(w, h, wide ? -w * 0.215 : 0, 0, w, h);

    /* The hotel turns once on the way to the first answer */
    const turn = track([-0.62, Math.PI * 2 + 0.12, Math.PI * 2 - 0.3, Math.PI * 2 + 0.16, Math.PI * 2 - 0.32, Math.PI * 2 + 0.42, Math.PI * 2 - 0.2, Math.PI * 2 - 0.5], p);
    hotel.rotation.y = turn + Math.sin(time * 0.5) * 0.07 * (1 - during(p, 0.1, 0.5));
    const onPhone = during(p, 6.3, 6.95);
    hotel.scale.setScalar(mix(1, 0.5, onPhone));
    const away = during(p, 5.3, 5.9) * (1 - onPhone);
    hotel.position.set(0, mix(0, 0.02, onPhone), -3.2 * away - 1.7 * onPhone);
    plinth.visible = onPhone < 0.5;

    const apart = during(p, 4.45, 4.95) * (1 - during(p, 5.25, 5.7));
    floors.forEach((floor, f) => (floor.position.y = LOBBY + f * ROOM.h + apart * (0.34 + f * 0.42)));
    roof.position.y = LOBBY + 3 * ROOM.h + apart * 1.75;

    cells.forEach((cell, i) => {
      mixed.copy(shades[ROOMS[i].look]);
      let lit = ROOMS[i].look === "guest" ? 1 : 0;
      for (const [when, look] of changes[i] ?? []) {
        const t = during(p, when, when + 0.12);
        mixed.lerp(shades[look], t);
        lit = mix(lit, look === "guest" ? 1 : 0, t);
      }
      cell.wall.color.copy(mixed);
      cell.back.color.copy(shades.wall).lerp(mixed, 0.55);
      cell.glass.emissiveIntensity = lit * 0.75;

      const all = during(p, 4.5 + i * 0.02, 4.8 + i * 0.02) * (1 - during(p, 5.25, 5.6));
      const star = i === STAR ? during(p, 2.62, 3.0) * (1 - during(p, 3.5, 3.8)) : 0;
      cell.hinge.rotation.y = -1.85 * Math.max(all, star);
      cell.hinge.position.z = front + (i === STAR ? 0.18 * during(p, 2.3, 2.42) * (1 - during(p, 2.5, 2.62)) : 0);
    });

    /* Booking card: comes forward, then goes into room 203 */
    const inCard = during(p, 1.55, 1.95);
    const dock = during(p, 2.12, 2.42);
    show(booking, inCard * mix(0.95, 0.12, dock) * (p < 2.44 ? 1 : 0));
    from.set(wide ? -1.15 : 0, mix(0.4, wide ? 2.5 : 1.75, inCard), 3.4);
    cells[STAR].panel.getWorldPosition(to);
    booking.position.lerpVectors(from, to, dock);
    booking.rotation.set(-0.06, mix(1.5, 0.22, inCard) * (1 - dock), 0);

    /* Key */
    const inKey = during(p, 2.6, 2.95) * (1 - during(p, 3.4, 3.65));
    show(key, inKey * 0.92);
    key.position.set(wide ? 2.5 : 1.5, mix(1.2, wide ? 2.75 : 2.0, inKey), 2.6);
    key.rotation.set(0.1, mix(-2.4, 0.35, inKey) + Math.sin(time * 1.1) * 0.45 * inKey, -0.12);

    /* Bill rises out of the lobby */
    const inBill = during(p, 3.55, 3.98) * (1 - during(p, 4.35, 4.6));
    show(bill, mix(0.2, 1, inBill) * (inBill > 0.002 ? 1 : 0));
    bill.position.set(mix(0, wide ? 0.9 : 0.5, inBill), mix(0.7, 2.45, inBill), mix(1.2, 4.2, inBill));
    bill.rotation.set(-0.05, mix(0.9, -0.16, inBill), mix(0, 0.035, inBill));

    /* Coins */
    const inCash = during(p, 5.45, 5.95) * (1 - during(p, 6.2, 6.5));
    show(cash, inCash > 0 ? mix(0.7, 1, inCash) : 0);
    cash.position.set(0, 0.02, 2.9);
    stacks.forEach(({ stack, coins }, s) => (stack.count = Math.max(1, Math.round(coins * during(p, 5.5 + s * 0.07, 5.9 + s * 0.07) * inCash))));

    /* Phone */
    const inPhone = during(p, 6.25, 6.85);
    show(phone, inPhone > 0 ? mix(0.75, 1, inPhone) : 0);
    phone.position.set(0, mix(-3, 0, inPhone), 0.4);
    phone.rotation.y = mix(-1.6, -0.34, inPhone);
    if (onPhone > 0) {
      // Keep the hotel standing on the top half of the turning screen
      const a = phone.rotation.y;
      hotel.position.x = -1.75 * onPhone * Math.sin(a);
      hotel.position.z = mix(hotel.position.z, 0.4 - 1.75 * Math.cos(a), onPhone);
      hotel.rotation.y = mix(hotel.rotation.y, Math.PI * 2 + a, onPhone);
    }

    renderer.render(scene, camera);
  }

  return {
    render,
    resize(width, height, pixelRatio) {
      aspect = width / height;
      frame = { w: width, h: height };
      camera.aspect = aspect;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
    },
    dispose() {
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const m of [object.material].flat() as (THREE.MeshStandardMaterial | THREE.MeshBasicMaterial)[]) {
          m.map?.dispose();
          m.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
