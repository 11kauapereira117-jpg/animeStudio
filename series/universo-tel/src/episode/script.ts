/**
 * The episode script format (episodes/<id>/roteiro.json) and its validator.
 *
 * Every time in the script is a TimeRef (timing.ts) on the NARRATION's clock: seconds, "1:02.5",
 * a subtitle "c12" / "c12.end", a word of a subtitle "c12:3", a word of the episode "w40", a scene
 * "s03" / "s03.end", any of them ± seconds. Inside a scene, "+1.2" is 1.2 s after the scene starts.
 * The narration file is the master clock: the picture is built to it, never the other way round.
 *
 * Minimal example (see episodes/_exemplo/roteiro.json for every option):
 *
 *   { "episode": "ep01", "title": "…", "narration": "narracao.mp3", "subtitles": "narracao.srt",
 *     "scenes": [
 *       { "id": "s01", "start": "start", "end": "c3.end", "set": "praca",
 *         "actors": { "tel": { "x": 300, "facing": "right", "holding": "phone", "idle": "texting" } },
 *         "beats": [ { "at": "c2", "actor": "tel", "do": "react", "name": "susto" },
 *                    { "at": "c2:4", "do": "sfx", "sound": "pop" } ],
 *         "camera": [ { "at": "+0", "move": "cut", "target": "tel.head", "zoom": 2.4 },
 *                     { "at": "c2", "move": "scare", "target": "tel.head", "zoom": 3.2 } ] } ] }
 */
import type { CastId } from "../looks";
import type { ZoomKind } from "../cine/camera";
import type { TimeRef } from "./timing";
import type { Bus } from "./audio";
import type { CaptionStyle, Zone } from "./captions";

export type Vec = [number, number];

export interface ActorSetup {
  /** false: the automatic pacing never frames this actor (a figure inside a thought bubble). */
  cam?: boolean;
  /** Which cast member (default: the actor id itself when it is a cast id). */
  character?: CastId;
  /** Feet x in scene px (the frame is 1080 wide at zoom 1; sets span −700…2400). */
  x: number;
  /** Feet y (default: the set's floor). */
  y?: number;
  z?: number;
  facing?: "left" | "right";
  /** Kit view at the start ("q64" three-quarter, "front", "profile", "back"). */
  view?: string;
  /** Kit emotion name or blend at the start. */
  emotion?: string | Record<string, number>;
  /** A prop in hand from the start ("phone", "book", "mug"). */
  holding?: "phone" | "book" | "mug";
  /** The looping base clip (default "idle"); "texting" etc. play on top of idle. */
  idle?: string;
  /** Size relative to the series scale (1 = Tel's standard height of 560 scene px). */
  scale?: number;
  /** Starts invisible (comes in with an "appear" beat). */
  hidden?: boolean;
  /** Breathing and sway between beats (default true for people; false = stock still). */
  life?: boolean;
  /**
   * Carried in another actor's arms (V4.2: a cat in Júlia's arms): placed at the carrier's belly,
   * follows every walk/place of the carrier, and the carrier holds both arms under it ("carry").
   * dx: forward of the carrier (default 34), dy: height above the carrier's feet (default 250), both
   * in scene px at the carrier's scale 1.
   */
  carriedBy?: { actor: string; dx?: number; dy?: number };
  /** Seated behind a table (V4.2): lowered so the table top meets the belly; legs hidden by the cloth. */
  seated?: boolean;
}

/** A scene object (objects.ts): a ring, a bouquet, a box… placed, held, moved, dropped. */
export interface ObjectSetup {
  kind: import("../objects").ObjectKind;
  x?: number;
  y?: number;
  z?: number;
  scale?: number;
  rotation?: number;
  /** Text on it (a calendar's month, a counter's number). */
  label?: string;
  /** In this actor's hand from the start (anchor "hand", or `anchor`). */
  heldBy?: string;
  anchor?: string;
  hidden?: boolean;
}

/** One beat: something that happens at a time. `actor` is required for actor beats. */
export type Beat = { at: TimeRef; actor?: string } & (
  | { do: "walk"; to: number; dur?: number; until?: TimeRef; clip?: string }
  | { do: "place"; x: number; y?: number }
  | { do: "face"; dir: "left" | "right" }
  | { do: "view"; view: string }
  | { do: "emotion"; value: string | Record<string, number>; dur?: number }
  | { do: "look"; target: string | Vec | null }
  | { do: "clip"; clip: string; dur?: number; until?: TimeRef; loop?: boolean; layer?: number }
  | { do: "react"; name: string }
  | { do: "grab"; prop: string }
  | { do: "release"; prop?: string }
  | { do: "fx"; fx: string; frames?: number; offset?: Vec; scale?: number }
  | { do: "sfx"; sound: string; volume?: number; bus?: Bus }
  | { do: "talk"; until?: TimeRef; text?: string }
  | { do: "grade"; grade: string; until: TimeRef; opacity?: number }
  | { do: "freeze"; frames: number }
  /** The sneeze: `at` is the SNAP ("-TCHIM"); the wind-up starts 0.6 s before. `vanish`: poof away. */
  | { do: "sneeze"; vanish?: boolean; sound?: boolean }
  /** Poof away / poof in (the sneeze teleport); `appear` at a new place: give `x`. */
  | { do: "vanish"; sound?: boolean }
  | { do: "appear"; x?: number; sound?: boolean }
  /** Fade the actor's opacity to `opacity` over `dur` s (a time traveller fading out, a ghost). */
  | { do: "fade"; opacity: number; dur?: number }
  /** Move an object by keyed tracks: to a point (optionally on an arc), turn, scale, fade. */
  | { do: "obj"; object: string; to?: Vec; dur?: number; rotation?: number; scale?: number; opacity?: number; ease?: string; arc?: number }
  /** Let go of a held object with a velocity (it falls with the physics), or kick a loose one. */
  | { do: "drop"; object: string; velocity?: Vec }
);

/** Camera beats. A target is "tel" / "tel.head" / "tel.hand" (an anchor), "tel@footF" (a bone),
 *  "prop:phone", a point [x, y], or { "mix": [targets], "weights": [..] }. */
export type CamTarget = string | Vec | { mix: CamTarget[]; weights?: number[] };
export type CameraBeat = { at: TimeRef } & (
  | { move: ZoomKind; target: CamTarget; zoom: number; offset?: Vec; screen?: Vec; lag?: number; level?: number; frames?: number }
  | { pulse: number; frames?: number }
  | { shake: number; frames?: number }
  | { tilt: number; frames?: number }
);

export interface SceneScript {
  id: string;
  start: TimeRef;
  end: TimeRef;
  /** A set from the registry (build.ts SETS), with its options. */
  set: string;
  setOptions?: Record<string, unknown>;
  actors: Record<string, ActorSetup>;
  objects?: Record<string, ObjectSetup>;
  beats?: Beat[];
  camera?: CameraBeat[];
  /** Captions in this scene: zone preference, or false to hide them. */
  captions?: Zone | false;
  /** Automatic pacing (cine/pacing.ts) for this scene: false = off; overrides the episode's. */
  pacing?: false | { maxShot?: number; minShot?: number; grammar?: "cine" };
  /** Free notes for the director (ignored by the build). */
  note?: string;
}

export interface TrackSpec { file: string; from?: TimeRef; to?: TimeRef; volume?: number; duck?: number; fadeIn?: number; fadeOut?: number; loop?: boolean; trimStart?: number }

export interface EpisodeScript {
  episode: string;
  title?: string;
  fps?: number;
  /** Files relative to the episode folder. */
  narration: string;
  subtitles: string;
  /** Optional word timings (Whisper-style JSON), better than the estimate from the SRT. */
  words?: string;
  music?: TrackSpec[];
  ambience?: TrackSpec[];
  captions?: { enabled?: boolean; prefer?: Zone; zones?: { from: TimeRef; to: TimeRef; zone: Zone }[]; /** Overrides of the caption style (size, minSize, maxWords, pop…), e.g. one fixed size. */ style?: Partial<CaptionStyle> };
  /** Automatic pacing (cine/pacing.ts): fill camera holds longer than maxShot s (EP02: 1.2). */
  pacing?: { maxShot?: number; minShot?: number; grammar?: "cine" };
  /** V5 body acting: stronger idle life and automatic gestures for everyone (episode/autoact.ts). */
  acting?: "v5";
  /** Bus gains override (narration, music, ambience, sfx, edit). */
  mix?: Partial<Record<Bus, number>>;
  scenes: SceneScript[];
}

export const BEAT_KINDS = ["walk", "place", "face", "view", "emotion", "look", "clip", "react", "grab", "release", "fx", "sfx", "talk", "grade", "freeze", "sneeze", "vanish", "appear", "obj", "drop", "fade"] as const;

/** Problems found in a script, with where. Errors stop the build; warnings do not. */
export interface Issue { level: "error" | "warning"; where: string; msg: string }
