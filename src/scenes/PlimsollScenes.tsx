import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { orbitKeys, type CamKey3D, type Vec3 } from "../lib/camera";
import { MARK_STEP } from "../lib/ship";
import { mark, ramp } from "../lib/timing";
import { Bar } from "../three/Bar";
import { GlowSprite } from "../three/Glow";
import { Plinth } from "../three/Plinth";
import { Bill, Galley, SHIP, Ship, WATER_H, Water, cargoFor, draftFor } from "../three/Ship";
import { ThreeStage } from "../three/ThreeStage";
import type { SceneProps } from "./types";

// "The Plimsoll line": a toy cargo ship in a water tank. Sentence numbers refer to script.txt; camera and animation phases
// follow params.marks (scene-local start of each sentence), so re-timing to the real voice moves them too.

const WH = WATER_H;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};
/** fade a thing in at a and out at b (seconds), returns 0..1 */
const vis = (t: number, a: number, b: number, fade = 0.35) => ramp(t, a, a + fade) * (1 - ramp(t, b - fade, b));
const bob = (t: number, k = 0) => ({ y: 0.025 * Math.sin(t * 1.6 + k), rz: 0.02 * Math.sin(t * 1.2 + k) });
/** ship position so that its waterline sits at the given draft (local units); a scaled ship floats at draft * scale */
const at = (x: number, z: number, draft: number, dy = 0, scale = 1): Vec3 => [x, WH - draft * scale + dy, z];

/* ---------------------------------------------------------------- 1. hook (sentences 0-1) */
export const PlimsollHook: React.FC<SceneProps> = ({ meta, params }) => {
  const t = useT();
  const m1 = mark(params.marks, 1, 3);
  const m2 = mark(params.marks, 2, 6);
  const b = bob(t);
  const galley = ramp(t, m1, m1 + 0.8);
  const keys: CamKey3D[] = [
    { t: 0, pos: [-10, 5.5, 12], look: [0, 1.7, 0], fov: 34 }, // = last key of the closing scene
    { t: m1, pos: [1.6, 2.7, 6.6], look: [0.6, 1.5, 0.8], fov: 26 },
    { t: m2, pos: [-4.6, 3.0, 4.6], look: [-3.8, 1.3, -2.3], fov: 28 },
    { t: m2 + 1, pos: [-5, 3.1, 5], look: [-3.8, 1.3, -2.3], fov: 27 },
  ];
  return (
    <AbsoluteFill>
      <ThreeStage keys={keys} lights="toy">
        <Plinth plaque={meta.plaque} />
        <Water />
        <Ship position={at(0, 0, draftFor(0.5), b.y)} rotation={[0, 0, b.rz]} markY={1.2} markFull cargo={0.5} />
        {galley > 0.01 ? <Galley position={[-3.8, WH - 0.35 * galley + b.y, -2.3]} scale={galley} cargo={4 / 6} /> : null}
      </ThreeStage>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 2. old ways (sentences 2-3) */
export const PlimsollOld: React.FC<SceneProps> = ({ meta, params }) => {
  const t = useT();
  const m1 = mark(params.marks, 1, 4);
  const m2 = mark(params.marks, 2, 9);
  const b = bob(t, 1);
  // Venice: two boxes are unloaded until the cross sits at the waterline
  const r5 = ramp(t, 0.25 * m1, 0.6 * m1);
  const r4 = ramp(t, 0.5 * m1, 0.85 * m1);
  const nBoxes = 6 - r5 - r4;
  const gDraft = 0.15 + 0.3 * (nBoxes / 6);
  const galleyVis = vis(t, 0, m1 + 0.3, 0.3);
  const gS = 1.5;
  const shown = (6 - (r5 > 0.01 ? 1 : 0) - (r4 > 0.01 ? 1 : 0)) / 6;
  // Britain: the cargo keeps growing past the line
  const c = 0.3 + 0.5 * ramp(t, m1, m2 - 0.3);
  const shipVis = ramp(t, m1 - 0.1, m1 + 0.4);
  const danger = ramp(t, m1 + (m2 - m1) * 0.55, m2 - 0.2);
  const keys: CamKey3D[] = [
    { t: 0, pos: [-3, 2.5, 5.8], look: [0, 1.3, 1], fov: 30 },
    { t: m1, pos: [5, 3.6, 9], look: [0, 1.6, 0], fov: 32 },
    { t: m2, pos: [3, 2, 6], look: [1, 1.3, 0], fov: 28 },
  ];
  const fly = (r: number, i: number): Vec3 => [-1 + (i % 3) * 0.55 + 2.2 * r, 0.9 + 0.22 + Math.floor(i / 3) * 0.44 + 3.2 * r, 0];
  return (
    <AbsoluteFill>
      <ThreeStage keys={keys} lights="toy">
        <Plinth plaque={meta.plaque} />
        <Water />
        {galleyVis > 0.01 ? (
          <>
            <Galley position={[0, WH - gDraft * gS * galleyVis + b.y, 1.0]} scale={gS * galleyVis} cargo={shown} />
            {[5, 4].map((i) => {
              const r = i === 5 ? r5 : r4;
              return r > 0.01 ? (
                <group key={i} position={[0, WH - gDraft * gS * galleyVis + b.y, 1.0]} scale={gS * galleyVis}>
                  <mesh position={fly(r, i)} scale={[1 - 0.5 * r, 1 - 0.5 * r, 1 - 0.5 * r]}>
                    <boxGeometry args={[0.46, 0.4, 0.5]} />
                    <meshStandardMaterial color={i === 5 ? "#3c8de8" : "#7ac36a"} />
                  </mesh>
                </group>
              ) : null;
            })}
          </>
        ) : null}
        {shipVis > 0.01 ? (
          <Ship
            position={at(0, 0, draftFor(c), b.y, shipVis)}
            rotation={[0, 0, b.rz + 0.05 * danger * Math.sin(t * 2.2)]}
            scale={shipVis}
            markY={1.2}
            cargo={c}
            glow={danger > 0.02 ? { color: "#ff5a3a", intensity: 0.6 * danger } : null}
          />
        ) : null}
      </ThreeStage>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 3. Lloyd's freeboard, classed ships, depth scale (sentences 4-7) */
export const PlimsollScale: React.FC<SceneProps> = ({ meta, params }) => {
  const t = useT();
  const m = (i: number, f: number) => mark(params.marks, i, f);
  const m1 = m(1, 5);
  const m2 = m(2, 8);
  const m3 = m(3, 12);
  const m4 = m(4, 17);
  const b = bob(t, 2);
  const a = vis(t, 0, m1 + 0.2, 0.3); // freeboard bars on the main ship
  const two = vis(t, m1, m2 + 0.2, 0.4); // classed vs unclassed
  const one = ramp(t, m2 - 0.2, m2 + 0.4); // main ship with depth scale
  const tick = ramp(t, m2 + 0.2, m3 - 0.3);
  const load = ramp(t, m3 + 0.2, m4 - 0.5);
  const cMain = t < m3 ? 0.5 : 0.5 + 0.3 * load;
  const draft = draftFor(cMain);
  const keys: CamKey3D[] = [
    { t: 0, pos: [2.5, 2.3, 6], look: [1.8, 1.5, 0.8], fov: 26 },
    { t: m1, pos: [0, 4, 10.5], look: [0, 1.6, 0], fov: 32 },
    { t: m2, pos: [-5, 2.6, 5.5], look: [-2.6, 1.4, 1], fov: 26 },
    { t: m3, pos: [-4.4, 2.2, 5.2], look: [-2.8, 1.3, 1], fov: 24 },
    { t: m4, pos: [-1, 3.2, 8.5], look: [-1.5, 1.4, 0.5], fov: 30 },
  ];
  return (
    <AbsoluteFill>
      <ThreeStage keys={keys} lights="toy">
        <Plinth plaque={meta.plaque} />
        <Water />
        {a > 0.01 ? (
          <>
            <Ship position={at(0, 0, draftFor(0.5), b.y, a)} rotation={[0, 0, b.rz]} scale={a} cargo={0.5} />
            <Bar from={[1.9, WH - 1.2, 1.15]} to={[1.9, WH - 1.2 + SHIP.HD, 1.15]} color="#53affa" thickness={0.07} opacity={a} />
            <Bar from={[2.35, WH, 1.15]} to={[2.35, WH + 0.4, 1.15]} color="#fc9131" thickness={0.07} opacity={a} />
          </>
        ) : null}
        {two > 0.01 ? (
          <>
            <Ship position={at(-3.2, 0, draftFor(0.5), b.y, 0.62 * two)} rotation={[0, 0, b.rz]} scale={0.62 * two} cargo={0.5} glow={{ color: "#4fd089", intensity: 0.5 * two }} />
            <Ship position={at(3.2, 0, draftFor(0.8), b.y, 0.62 * two)} rotation={[0, 0, -b.rz]} scale={0.62 * two} cargo={0.8} glow={{ color: "#ff5a3a", intensity: 0.55 * two }} />
          </>
        ) : null}
        {one > 0.01 ? (
          <>
            <Ship position={at(0, 0, draft, b.y, one)} rotation={[0, 0, b.rz]} scale={one} cargo={cMain} ticks={tick} />
            <Bar from={[-3.6, WH, 1.15]} to={[-1.9, WH, 1.15]} color="#ffd36a" thickness={0.05} opacity={tick} />
          </>
        ) : null}
      </ThreeStage>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 4. Plimsoll's cause, the 1876 law, owners choose (sentences 8-11) */
const OWNERS = [
  { x: -3.2, z: 1.7, markY: 1.55 },
  { x: 0.3, z: 0.2, markY: 1.2 },
  { x: 3.6, z: -1.3, markY: 0.85 },
];
export const PlimsollLaw: React.FC<SceneProps> = ({ meta, params }) => {
  const t = useT();
  const m = (i: number, f: number) => mark(params.marks, i, f);
  const m1 = m(1, 2.5);
  const m2 = m(2, 5.5);
  const m3 = m(3, 9);
  const m4 = m(4, 12);
  const b = bob(t, 3);
  const solo = 1 - ramp(t, m2 - 0.1, m2 + 0.4);
  const billDrop = ramp(t, m1 + 0.4, m1 + 1.5);
  const billGone = 1 - ramp(t, m1 + 1.4, m1 + 1.8);
  const markIn = ramp(t, m1 + 1.3, m1 + 2.2);
  const trio = ramp(t, m2 - 0.1, m2 + 0.5);
  const load = ramp(t, m2 + 0.4, m3 - 0.4);
  const wob = t > m3 ? 0.05 * Math.sin((t - m3) * 3) : 0;
  const keys: CamKey3D[] = [
    { t: 0, pos: [-5, 3.5, 8], look: [0, 2, 0], fov: 32 },
    { t: m1, pos: [1.5, 2.8, 6], look: [0.2, 1.6, 0.8], fov: 26 },
    { t: m2, pos: [0, 3.2, 11], look: [0, 1.4, 0], fov: 34 },
    { t: m4, pos: [0, 4.2, 14], look: [0, 1.3, 0], fov: 38 },
  ];
  return (
    <AbsoluteFill>
      <ThreeStage keys={keys} lights="toy">
        <Plinth plaque={meta.plaque} />
        <Water />
        {solo > 0.01 ? (
          <>
            <Ship position={at(0, 0, draftFor(0.5), b.y, solo)} rotation={[0, 0, b.rz]} scale={solo} markY={1.2} markIn={markIn} cargo={0.5} />
            {billGone > 0.01 ? (
              <Bill
                position={[lerp(0, 0.2, billDrop), lerp(4.4 + 0.15 * Math.sin(t * 2), 1.25 + WH - 1.2, billDrop), lerp(1.0, 1.35, billDrop)]}
                rotation={[lerp(0, -0.2, billDrop), lerp(t * 0.9, 0, billDrop), 0]}
                scale={1.1 * billGone}
              />
            ) : null}
          </>
        ) : null}
        {trio > 0.01
          ? OWNERS.map((o, i) => {
              const c0 = 0.2;
              const target = cargoFor(o.markY);
              const c = lerp(c0, target, load);
              return (
                <Ship
                  key={i}
                  position={at(o.x, o.z, draftFor(c), b.y + wob * (i - 1), 0.55 * trio)}
                  rotation={[0, 0, b.rz]}
                  scale={0.55 * trio}
                  markY={o.markY}
                  cargo={c}
                  glow={i === 0 && t > m3 ? { color: "#ff5a3a", intensity: 0.5 } : null}
                />
              );
            })
          : null}
      </ThreeStage>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 5. fixed height, fresh water, the full mark (sentences 12-16) */
export const PlimsollMarks: React.FC<SceneProps> = ({ meta, params }) => {
  const t = useT();
  const m = (i: number, f: number) => mark(params.marks, i, f);
  const m1 = m(1, 5);
  const m2 = m(2, 8);
  const m3 = m(3, 13);
  const m4 = m(4, 17);
  const m5 = m(5, 21);
  const b = bob(t, 4);
  const STEP = MARK_STEP; // spacing of the seasonal lines on the mark (exaggerated, see the brief)
  // 12: three owners' marks slide to one approved height
  const slide = ramp(t, 0.3, m1 - 0.8);
  const trio = t < m1 ? 1 : 0;
  // 13: one ship loaded to the line
  const s13 = vis(t, m1 - 0.1, m2 + 0.1, 0.3);
  // 14: sea vs river
  const s14 = vis(t, m2, m3 + 0.1, 0.3);
  // 15-16: the full mark; the water level walks through the lines
  const s15 = ramp(t, m3 - 0.1, m3 + 0.4);
  const full = ramp(t, m3 + 0.2, m4 - 0.8);
  const walk = ramp(t, m4, m5 - 0.4);
  const draft16 = 1.2 + STEP * (-1 + 4 * walk); // W ... TF
  const keys: CamKey3D[] = [
    { t: 0, pos: [0, 3.2, 11], look: [0, 1.4, 0], fov: 34 },
    { t: m1, pos: [1.6, 2.5, 6.4], look: [0.4, 1.5, 0.8], fov: 24 },
    { t: m2, pos: [0, 3.4, 10.5], look: [0, 1.5, 0], fov: 34 },
    { t: m3, pos: [0.6, 2.4, 5.6], look: [0.2, 1.5, 0.8], fov: 22 },
    { t: m4, pos: [1.4, 2.2, 5.2], look: [0.4, 1.5, 0.8], fov: 21 },
    { t: m5, pos: [-3, 4.2, 12.5], look: [0, 1.4, 0], fov: 36 },
  ];
  return (
    <AbsoluteFill>
      <ThreeStage keys={keys} lights="toy">
        <Plinth plaque={meta.plaque} />
        {s14 > 0.01 ? (
          <>
            <Water x={-3.1} width={5.7} color="#4f9fe0" />
            <Water x={3.1} width={5.7} color="#6fd0c8" />
          </>
        ) : (
          <Water />
        )}
        {trio ? (
          OWNERS.map((o, i) => {
            const my = lerp(o.markY, 1.2, slide);
            const c = cargoFor(my);
            return <Ship key={i} position={at(o.x, o.z, draftFor(c), b.y, 0.55)} rotation={[0, 0, b.rz]} scale={0.55} markY={my} cargo={c} />;
          })
        ) : null}
        {s13 > 0.01 ? (
          <>
            <Ship position={at(0, 0, draftFor(0.5), b.y, s13)} rotation={[0, 0, b.rz]} scale={s13} markY={1.2} cargo={0.5} />
            <Bar from={[-0.9, WH + b.y, 1.1]} to={[1.3, WH + b.y, 1.1]} color="#ffd36a" thickness={0.04} opacity={s13} />
          </>
        ) : null}
        {s14 > 0.01 ? (
          <>
            <Ship position={at(-3.1, 0, draftFor(0.5), b.y, 0.62 * s14)} rotation={[0, 0, b.rz]} scale={0.62 * s14} markY={1.2} markFull cargo={0.5} />
            <Ship position={at(3.1, 0, draftFor(0.5) + 2 * STEP, b.y, 0.62 * s14)} rotation={[0, 0, -b.rz]} scale={0.62 * s14} markY={1.2} markFull cargo={0.5} />
          </>
        ) : null}
        {s15 > 0.01 ? (
          <Ship position={at(0, 0, t < m4 ? draftFor(0.5) : draft16, b.y, s15)} rotation={[0, 0, b.rz]} scale={s15} markY={1.2} fullIn={full} cargo={0.5} />
        ) : null}
        {s15 > 0.01 && t > m3 + 0.2 ? <GlowSprite color="#ffd36a" size={3} opacity={0.2 * full} position={[0.2, WH, 1.2]} /> : null}
      </ThreeStage>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 6. today (sentence 17): orbit ends on the first frame's pose */
export const PlimsollToday: React.FC<SceneProps> = ({ meta, params }) => {
  const t = useT();
  const end = mark(params.marks, 1, 4.5);
  const b = bob(t, 5);
  const keys = orbitKeys(0, end, [0, 1.7, 0], 15.62, 3.8, 0, 320.2, 9, 34); // last key = pos [-10, 5.5, 12], same as the hook
  return (
    <AbsoluteFill>
      <ThreeStage keys={keys} lights="toy">
        <Plinth plaque={meta.plaque} />
        <Water />
        <Ship position={at(0, 0, draftFor(0.5), b.y)} rotation={[0, 0, b.rz]} markY={1.2} markFull bothSides cargo={0.5} />
      </ThreeStage>
    </AbsoluteFill>
  );
};
