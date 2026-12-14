// Renderiza uma página 3D com window.frame(t) em PNGs e junta num mp4: node video.cjs pagina.html segundos saida.mp4
const http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const [pagina, seg, saida] = process.argv.slice(2);
const dir = __dirname, tmp = fs.mkdtempSync("/tmp/claude-0/s/169943119242/scratchpad/q3d-");
const srv = http.createServer((q, s) => { const f = path.join(dir, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { "Content-Type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".html") ? "text/html" : "application/octet-stream" }); s.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", (e) => console.log("erro:", e.message));
  await p.goto(`http://localhost:${srv.address().port}/${pagina}`);
  await p.waitForFunction("window.PRONTO === true", null, { timeout: 120000 });
  const n = Math.round(+seg * 30), cv = p.locator("canvas");
  for (let i = 0; i < n; i++) { await p.evaluate((t) => window.frame(t), i / 30); await cv.screenshot({ path: path.join(tmp, `f${String(i).padStart(4, "0")}.png`) }); }
  await b.close(); srv.close();
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(tmp, "f%04d.png"), "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", saida]);
  fs.rmSync(tmp, { recursive: true });
  console.log("vídeo:", saida);
});
