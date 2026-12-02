// Pure numbers for the toy cargo ship and the load-line facts it illustrates (unit-tested, no Three/Remotion imports).

export const SHIP = { L: 8, B: 2, HD: 1.6 }; // length, beam, hull depth keel-to-deck (scene units)
export const WATER_H = 1.8; // water surface height above the plinth top
export const T_EMPTY = 0.6;

/** Draft (keel to waterline) for a cargo fraction c in 0..1: c = 0.5 floats exactly on the summer mark (draft 1.2). */
export const draftFor = (c: number): number => T_EMPTY + 1.2 * c;
export const cargoFor = (draft: number): number => (draft - T_EMPTY) / 1.2;

/** Fresh-water allowance in mm: displacement (tonnes) / (4 x tonnes per cm immersion), as used for the F mark. */
export const freshWaterAllowanceMm = (displacementT: number, tpc: number): number => displacementT / (4 * tpc);

/** Same quantity from first principles: extra draft when the same ship moves from sea water (1025) to fresh (1000 kg/m3). */
export const freshWaterExtraDraftMm = (displacementT: number, tpc: number): number => {
  const waterplaneArea = (100 * tpc) / 1.025; // TPC = rho_sea * A / 100  (tonnes per cm, A in m2)
  return ((displacementT / 1.0 - displacementT / 1.025) / waterplaneArea) * 1000;
};

/** Lloyd's 1835 recommendation as quoted: three inches of freeboard per foot of depth of hold = 1/4. */
export const lloydsFreeboard = (holdDepth: number): number => holdDepth * (3 / 12);

/** Spacing of the seasonal lines drawn on the toy mark (exaggerated for the picture; real spacing is far smaller). */
export const MARK_STEP = 0.0625;
