/** Toda cena que for renderizada precisa estar aqui: é esta lista que o verificador lê. */
import type { Cena } from "../engine/cena";
import { confia } from "./confia";
import { formato } from "./formato";
export const CENAS: Cena[] = [formato, confia];
