/** Toda cena que for renderizada precisa estar aqui: é esta lista que o verificador lê. */
import type { Cena } from "../engine/cena";
import { confia } from "./confia";
import { confia2 } from "./confia2";
import { espirro2 } from "./espirro2";
import { tecnicas } from "./tecnicas";
import { formato } from "./formato";
export const CENAS: Cena[] = [formato, confia, confia2, espirro2, tecnicas];
