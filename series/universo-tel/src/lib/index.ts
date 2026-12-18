/**
 * Universo TEL — the reusable kit for every episode, in one import:
 *
 *   import { Cast, Sets, Acting, Cine, Episode } from "./lib";
 *
 * Cast     the approved D characters (buildCharacter), held props, the series looks
 * Sets     the square (setD2 = approved Stage 3 finish; setD = Stage 2 original)
 * Acting   clip authoring, directed clips (Stage 2 and 3), the stumble, full-body reactions, walk
 * Cine     CameraDirector (zoom kinds), the VFX library, post blur
 * Episode  script format, builder, timing (SRT, words, TimeRef), captions, audio buses, render
 */
export * as Cast from "./cast";
export * as Sets from "./sets";
export * as Acting from "./acting";
export * as Cine from "./cine";
export * as Episode from "./episode";
