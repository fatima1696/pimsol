import * as THREE from "three";
import { random } from "remotion";

// Procedural canvas textures. All randomness goes through Remotion's seeded random() so every render
// worker produces identical pixels (Math.random() would make frames differ between tabs).

export const woodTexture = (seed = "wood", base = "#6b2f12", w = 512, h = 512): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    const y = random(`${seed}-y-${i}`) * h;
    const a = 0.05 + random(`${seed}-a-${i}`) * 0.16;
    const dark = random(`${seed}-d-${i}`) > 0.5;
    g.strokeStyle = dark ? `rgba(30,10,0,${a})` : `rgba(255,190,120,${a * 0.7})`;
    g.lineWidth = 0.6 + random(`${seed}-w-${i}`) * 2.2;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * (2 + random(`${seed}-s-${i}`) * 5));
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

export const ginghamTexture = (a = "#7f9fd6", b = "#f4f6fb", cells = 8, size = 512): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const s = size / cells;
  g.fillStyle = b;
  g.fillRect(0, 0, size, size);
  g.fillStyle = a;
  for (let i = 0; i < cells; i += 2) g.fillRect(i * s, 0, s, size); // vertical stripes
  g.globalAlpha = 0.85;
  for (let j = 0; j < cells; j += 2) g.fillRect(0, j * s, size, s); // horizontal stripes
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

export const radialTexture = (color = "#ffffff", size = 128): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, color);
  grd.addColorStop(0.35, color + "66");
  grd.addColorStop(1, color + "00");
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Engraved brass plaque. `text` is YOUR channel name; never copy another channel's brand. */
export const plaqueTexture = (text: string, w = 512, h = 96): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, "#d9b25a");
  grd.addColorStop(0.5, "#b8903a");
  grd.addColorStop(1, "#8a6a22");
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(60,40,5,0.8)";
  g.lineWidth = 4;
  g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = "rgba(50,32,4,0.92)";
  g.font = "600 40px Georgia, 'Times New Roman', serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text.toUpperCase(), w / 2, h / 2 + 2, w - 40);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** The load-line mark painted on the hull: ring with a line through it, optionally with the six seasonal lines and letters. */
export const markTexture = (full: boolean): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.strokeStyle = "#ffffff";
  g.fillStyle = "#ffffff";
  g.lineCap = "butt";
  g.lineWidth = 9;
  g.beginPath();
  g.arc(120, 128, 62, 0, Math.PI * 2);
  g.stroke();
  g.fillRect(120 - 95, 128 - 4.5, 190, 9); // line through the centre, 1.5 x the disc width
  if (full) {
    const rows: [string, number][] = [
      ["TF", -48],
      ["F", -32],
      ["T", -16],
      ["S", 0],
      ["W", 16],
      ["WNA", 32],
    ];
    g.fillRect(250, 128 - 56, 6, 100);
    g.font = "700 17px Arial, Helvetica, sans-serif";
    g.textBaseline = "middle";
    for (const [name, dy] of rows) {
      g.fillRect(250, 128 + dy - 3, 80, 6);
      g.fillText(name, 342, 128 + dy);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Venetian-style cross. */
export const crossTexture = (): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(54, 14, 20, 100);
  g.fillRect(24, 44, 80, 20);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Parchment bill with grey text lines and a red seal. */
export const paperTexture = (): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 340;
  const g = c.getContext("2d")!;
  g.fillStyle = "#efe3c2";
  g.fillRect(0, 0, 256, 340);
  g.fillStyle = "rgba(90,70,40,0.55)";
  for (let i = 0; i < 15; i++) g.fillRect(28, 36 + i * 17, 200 - (i % 4) * 22, 5);
  g.fillStyle = "#b3262a";
  g.beginPath();
  g.arc(190, 300, 22, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
