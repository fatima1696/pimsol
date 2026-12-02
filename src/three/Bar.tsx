import React, { useMemo } from "react";
import * as THREE from "three";
import type { Vec3 } from "../lib/camera";

/** Thin bar between two points in 3D (gauges, markers). */
export const Bar: React.FC<{ from: Vec3; to: Vec3; color?: string; thickness?: number; opacity?: number }> = ({
  from,
  to,
  color = "#ffd36a",
  thickness = 0.05,
  opacity = 1,
}) => {
  const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const len = Math.hypot(d[0], d[1], d[2]);
  const q = useMemo(() => {
    const dir = new THREE.Vector3(d[0], d[1], d[2]).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
  }, [d[0], d[1], d[2]]);
  if (len < 1e-6 || opacity <= 0.001) return null;
  return (
    <mesh position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]} quaternion={q}>
      <boxGeometry args={[len, thickness, thickness]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  );
};
