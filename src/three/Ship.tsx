import React, { useMemo } from "react";
import * as THREE from "three";
import type { Vec3 } from "../lib/camera";
import { GlowSprite } from "./Glow";
import { crossTexture, markTexture, paperTexture } from "./textures";

import { SHIP, WATER_H, cargoFor, draftFor } from "../lib/ship";
export { SHIP, WATER_H, cargoFor, draftFor };

const hullShape = (): THREE.Shape => {
  const s = new THREE.Shape();
  s.moveTo(-3.6, 0);
  s.lineTo(2.6, 0);
  s.lineTo(4, SHIP.HD);
  s.lineTo(-4, SHIP.HD);
  s.lineTo(-4, 0.5);
  s.closePath();
  return s;
};

const BOX_COLORS = ["#e8b33c", "#3c8de8", "#7ac36a", "#d9523a"];

/** Toy cargo ship. Keel at y = 0 of its own group, bow towards +x, near side towards +z.
 *  markY = height of the mark's centre line above the keel; cargo 0..1 = fraction of 20 deck boxes shown. */
export const Ship: React.FC<{
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  markY?: number | null;
  markFull?: boolean;
  markIn?: number; // 0..1 scale-in of the mark
  fullIn?: number; // 0..1 opacity of the seasonal lines on top of the basic mark
  bothSides?: boolean;
  cargo?: number;
  ticks?: number; // 0..1 reveal of the depth scale near the stern
  glow?: { color: string; intensity: number } | null;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, markY = null, markFull = false, markIn = 1, fullIn = 0, bothSides = false, cargo = 0.5, ticks = 0, glow = null }) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(hullShape(), { depth: SHIP.B, bevelEnabled: false });
    g.translate(0, 0, -SHIP.B / 2);
    return g;
  }, []);
  const basic = useMemo(() => markTexture(false), []);
  const full = useMemo(() => markTexture(true), []);
  const boxes = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        const layer = i < 10 ? 0 : 1;
        const k = i % 10;
        const col = k % 5;
        const row = Math.floor(k / 5);
        return { x: -2.2 + col * 0.9 + 0.2, z: row ? 0.46 : -0.46, y: SHIP.HD + 0.28 + layer * 0.52, c: BOX_COLORS[(col + row + layer) % 4] };
      }),
    [],
  );
  const showMark = markY !== null && markIn > 0.01;
  const markPlane = (z: number, flip: boolean, tex: THREE.Texture, opacity: number) => (
    <mesh position={[0.2, markY as number, z]} rotation={[0, flip ? Math.PI : 0, 0]} scale={[markIn, markIn, 1]}>
      <planeGeometry args={[2.0, 1.0]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#b5453a" roughness={0.5} />
      </mesh>
      <mesh position={[0, SHIP.HD + 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.9, 0.06, SHIP.B * 0.97]} />
        <meshStandardMaterial color="#cdc5b3" roughness={0.7} />
      </mesh>
      <mesh position={[-3.0, SHIP.HD + 0.45, 0]} castShadow>
        <boxGeometry args={[1.1, 0.8, 1.3]} />
        <meshStandardMaterial color="#f1f0ea" roughness={0.5} />
      </mesh>
      <mesh position={[-3.0, SHIP.HD + 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.5, 20]} />
        <meshStandardMaterial color="#e8b33c" roughness={0.45} />
      </mesh>
      {boxes.map((b, i) => {
        const k = Math.min(1, Math.max(0, cargo * 20 - i));
        return k > 0.01 ? (
          <mesh key={i} position={[b.x, b.y, b.z]} scale={[k, k, k]} castShadow>
            <boxGeometry args={[0.8, 0.5, 0.82]} />
            <meshStandardMaterial color={b.c} roughness={0.55} />
          </mesh>
        ) : null;
      })}
      {showMark ? (
        <>
          {markPlane(SHIP.B / 2 + 0.006, false, basic, 1)}
          {markFull || fullIn > 0.01 ? markPlane(SHIP.B / 2 + 0.008, false, full, markFull ? 1 : fullIn) : null}
          {bothSides ? markPlane(-SHIP.B / 2 - 0.006, true, markFull ? full : basic, 1) : null}
        </>
      ) : null}
      {ticks > 0.01
        ? Array.from({ length: 12 }, (_, i) => {
            const k = Math.min(1, Math.max(0, ticks * 12 - i));
            return k > 0.01 ? (
              <mesh key={i} position={[-2.7, 0.25 + i * 0.11, SHIP.B / 2 + 0.006]} scale={[k, 1, 1]}>
                <boxGeometry args={[i % 2 ? 0.2 : 0.38, 0.03, 0.01]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            ) : null;
          })
        : null}
      {glow ? <GlowSprite color={glow.color} size={5} opacity={glow.intensity} position={[0, 0.9, SHIP.B / 2 + 0.3]} /> : null}
    </group>
  );
};

/** Small old ship with a cross marked on its side. Keel at y = 0, bow towards +x. cargo 0..1 shows up to 6 deck boxes. */
export const Galley: React.FC<{ position?: Vec3; scale?: number; cargo?: number; crossY?: number }> = ({
  position = [0, 0, 0],
  scale = 1,
  cargo = 1,
  crossY = 0.35,
}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.5, 0.1);
    s.lineTo(-1.2, 0);
    s.lineTo(1.0, 0);
    s.lineTo(1.6, 0.9);
    s.lineTo(-1.5, 0.9);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false });
    g.translate(0, 0, -0.45);
    return g;
  }, []);
  const cross = useMemo(() => crossTexture(), []);
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#8a5a34" roughness={0.6} />
      </mesh>
      <mesh position={[-0.2, crossY, 0.452]}>
        <planeGeometry args={[0.36, 0.36]} />
        <meshBasicMaterial map={cross} transparent depthWrite={false} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) =>
        i < Math.round(cargo * 6) ? (
          <mesh key={i} position={[-1 + (i % 3) * 0.55, 0.9 + 0.22 + Math.floor(i / 3) * 0.44, 0]} castShadow>
            <boxGeometry args={[0.46, 0.4, 0.5]} />
            <meshStandardMaterial color={BOX_COLORS[i % 4]} roughness={0.55} />
          </mesh>
        ) : null,
      )}
    </group>
  );
};

/** Open-top aquarium slab around the ship; the water surface is at y = WATER_H above the plinth top. */
export const Water: React.FC<{ x?: number; width?: number; depth?: number; color?: string; opacity?: number; level?: number }> = ({
  x = 0,
  width = 11.6,
  depth = 6.6,
  color = "#4f9fe0",
  opacity = 0.34,
  level = WATER_H,
}) => (
  <group position={[x, 0, 0]}>
    <mesh position={[0, level / 2, 0]}>
      <boxGeometry args={[width, level, depth]} />
      <meshPhysicalMaterial color={color} transparent opacity={opacity} roughness={0.08} depthWrite={false} />
    </mesh>
    <mesh position={[0, level + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial color="#cfeaff" transparent opacity={0.22} depthWrite={false} />
    </mesh>
  </group>
);

/** A parchment bill with a seal, for "a new law". */
export const Bill: React.FC<{ position?: Vec3; rotation?: Vec3; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const tex = useMemo(() => paperTexture(), []);
  return (
    <mesh position={position} rotation={rotation} scale={[scale, scale, scale]} castShadow>
      <planeGeometry args={[1.5, 2.0]} />
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.8} />
    </mesh>
  );
};
