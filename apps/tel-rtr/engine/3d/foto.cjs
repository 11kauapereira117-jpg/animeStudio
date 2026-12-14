// Tira a foto de uma página 3D (servida localmente) com o Chromium do Playwright: node foto.cjs pagina.html saida.png
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const [pagina, saida] = process.argv.slice(2);
const dir = __dirname;
const srv = http.createServer((q, s) => { const f = path.join(dir, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { "Content-Type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".html") ? "text/html" : "application/octet-stream" }); s.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("console", (m) => console.log("pág:", m.text())); p.on("pageerror", (e) => console.log("erro:", e.message));
  await p.goto(`http://localhost:${srv.address().port}/${pagina}`);
  await p.waitForFunction("window.PRONTO === true", null, { timeout: 120000 });
  const t0 = Date.now();
  await p.locator("canvas").screenshot({ path: saida });
  console.log("foto ok", Date.now() - t0, "ms");
  await b.close(); srv.close();
});
