import { Config } from "@remotion/cli/config";

// Motor Tel RTR V1 — render vertical 1080×1920 em qualidade de entrega:
// quadros em PNG (JPEG borra o contorno preto do desenho) e x264 quase sem perda.
Config.setVideoImageFormat("png");
Config.setCrf(16);
Config.setX264Preset("slow");
Config.setOverwriteOutput(true);
Config.setPublicDir("public");
// Contorno do Chrome headless: REMOTION_BROWSER aponta para um Chromium já instalado (CI, nuvem).
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
