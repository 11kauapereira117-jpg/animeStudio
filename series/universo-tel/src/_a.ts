import { cartoonAnatomy, styledAnatomy } from "@anime-studio/kit";
const a = styledAnatomy(cartoonAnatomy({ name: "Tel", build: "teen", skin: "#e9b48c", hair: "tuft", hairColor: "#222", top: "tee", topColor: "#fff", bottom: "pants", bottomColor: "#333", shoes: "sneakers", limbs: "normal" } as any), { ink: "#26233a", line: 2.6, shade: false, limbs: "tube", hands: "open", eyes: "round", proportions: "tv" }, {} as any);
console.log(JSON.stringify(a, null, 1));
