import type React from "react";
import { DioramaDemoScene } from "./DioramaDemoScene";
import { GlowDemoScene } from "./GlowDemoScene";
import { PlimsollHook, PlimsollLaw, PlimsollMarks, PlimsollOld, PlimsollScale, PlimsollToday } from "./PlimsollScenes";
import type { SceneProps } from "./types";

/** Add your own scenes here, then reference the key in script.json as {"component": "YourScene"}. */
export const REGISTRY: Record<string, React.FC<SceneProps>> = {
  DioramaDemo: DioramaDemoScene,
  GlowDemo: GlowDemoScene,
  PlimsollHook,
  PlimsollOld,
  PlimsollScale,
  PlimsollLaw,
  PlimsollMarks,
  PlimsollToday,
};
