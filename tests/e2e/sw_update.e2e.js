"use strict";
// El botón «Actualizar» en un navegador real, con una conexión larga abierta como la de Firestore.
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const R = path.join(__dirname, "..", ".."), SW = fs.readFileSync(path.join(R, "sw.js"), "utf8"), H = fs.readFileSync(path.join(R, "index.html"), "utf8");
const i0 = H.indexOf('if("serviceWorker" in navigator){'), bloque = H.slice(i0, H.indexOf("</script>", i0));
const filtro = /^.*endsWith\("\.googleapis\.com"\).*$/m;
if (!filtro.test(SW)) throw new Error("no encuentro el filtro en sw.js");
const ANTIGUO = SW.replace(filtro, ""), NUEVO = SW.replace('url.hostname.endsWith(".googleapis.com")', 'url.pathname.includes("/Listen/channel")');
let ok = 0, ko = 0; const A = (c, m) => { c ? ok++ : ko++; console.log((c ? "OK   " : "FAIL ") + m); };
async function caso(nombre, primero) {
  let v = 1;
  const srv = http.createServer((q, r) => {
    const u = q.url.split("?")[0];
    if (u === "/sw.js") { r.setHeader("content-type", "text/javascript"); r.setHeader("cache-control", "no-store"); return r.end((v === 1 ? primero : NUEVO).replace(/kortline-v3[^"]*/, "kortline-v" + v)); }
    if (u.endsWith("/Listen/channel")) { r.writeHead(200, { "content-type": "text/plain" }); r.write("x"); const t = setInterval(() => r.write("x"), 500); q.on("close", () => clearInterval(t)); return; }
    if (u === "/") { r.setHeader("content-type", "text/html"); return r.end(`<body>app<script>window.n=+(sessionStorage.n||0)+1;sessionStorage.n=n;fetch("/fs/Listen/channel?z="+Math.random()).then(async r=>{const d=r.body.getReader();while(!(await d.read()).done);}).catch(()=>{});\n${bloque}</script>`); }
    r.end("ok");
  });
  await new Promise(k => srv.listen(0, k));
  const b = await chromium.launch();
  try {
    const p = await b.newPage(), url = `http://localhost:${srv.address().port}/`;
    await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(500);
    v = 2; await p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await p.waitForSelector("#kl-sw-reload", { timeout: 8000 });
    const n = await p.evaluate(() => window.n);
    await p.click("#kl-sw-reload"); await p.waitForFunction(n => window.n > n, n, { timeout: 8000 }); await p.waitForTimeout(2500);
    const e = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return { n: window.n, aviso: !!document.getElementById("kl-sw-update"), espera: !!r.waiting, caches: await caches.keys() }; });
    A(!e.aviso && !e.espera, nombre + ": entra la versión nueva y el aviso desaparece " + JSON.stringify(e));
    A(e.n === n + 1, nombre + ": recarga una sola vez");
    A(e.caches.length === 1 && e.caches[0] === "kortline-v2", nombre + ": borra las copias de la versión anterior");
  } catch (x) { A(false, nombre + ": " + x.message.split("\n")[0]); }
  await b.close(); srv.closeAllConnections(); srv.close();
}
Promise.all([caso("Móvil con la versión de antes", ANTIGUO), caso("Siguientes versiones", NUEVO)]).then(() => { console.log(`${ok} OK / ${ko} fallo(s)`); process.exit(ko ? 1 : 0); });
