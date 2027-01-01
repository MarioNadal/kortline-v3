"use strict";
// dev.138 · B-PDFLOGO1: el escudo sale en los PDF sin recuadro blanco. Usa
// logos dibujados aquí mismo (ninguno es de un club real).
//   cd tests && node e2e/pdf_logo.e2e.js
const { chromium } = require("playwright");
const path = require("path"), http = require("http"), fs = require("fs");
const ROOT = path.join(__dirname, "..", "..");
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split("?")[0]); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": path.extname(f) === ".html" ? "text/html" : "application/octet-stream" }); r.end(fs.readFileSync(f)); }).listen(0);
  const b = await chromium.launch(); let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("FAIL " + m); } };
  try {
    const p = await (await b.newContext({ serviceWorkers: "block" })).newPage();
    await p.route("**/*", r => r.request().url().startsWith("http://localhost") ? r.continue() : r.abort()); // sin red: nunca llega a Firebase
    await p.goto(`http://localhost:${srv.address().port}/${process.env.KORTLINE_TEST_INDEX || "index.html"}`); await p.waitForTimeout(600);
    const R = await p.evaluate(async () => {
      const mk = (w, h, f, t) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c.toDataURL(t || "image/jpeg", .92); };
      const bg = (x, c) => { x.fillStyle = c; x.fillRect(0, 0, 999, 999); }, disc = (x, c, r) => { x.fillStyle = c; x.beginPath(); x.arc(256, 256, r, 0, 7); x.fill(); };
      const ring = (x, c) => { disc(x, c, 250); disc(x, "#fff", 150); };
      const crop = u => new Promise(r => { openLogoCropModal(u, r); setTimeout(() => document.getElementById("logoCropConfirm").click(), 300); });
      const px = async (u, fx, fy) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0); return [...x.getImageData(Math.min(im.width - 1, Math.round(im.width * fx)), Math.min(im.height - 1, Math.round(im.height * fy)), 1, 1).data]; };
      const go = async src => { S.clubLogo = src; _pdfLogo(); await new Promise(r => setTimeout(r, 300)); const z = _pdfLogo(); return { cut: !!z.cut, plate: !!z.plate, w: z.w, h: z.h, corner: await px(z.url, 0, 0), mid: await px(z.url, .5, .5), same: S.clubLogo === src }; };
      const clear = mk(512, 512, x => ring(x, "#f70"), "image/png"), saved = await crop(clear);
      const o = { white: await go(mk(512, 512, x => { bg(x, "#fff"); ring(x, "#f70"); })), black: await go(mk(512, 512, x => { bg(x, "#000"); ring(x, "#f70"); })), saved: await go(saved), savedCorner: await px(saved, 0, 0), savedEdge: await px(saved, .5, .02),
        dark: await go(mk(512, 512, x => { bg(x, "#fff"); ring(x, "#0b1f44"); })), blank: await go(mk(512, 512, x => bg(x, "#fff"))), tall: await go(mk(300, 600, x => { bg(x, "#fff"); x.fillStyle = "#d22"; x.fillRect(60, 20, 180, 560); })) };
      S.clubLogo = null; o.none = _pdfLogo(); return o;
    });
    for (const k of ["white", "black", "saved"]) ok(R[k].cut && R[k].corner[3] === 0 && !R[k].plate, k + ": sin fondo ni placa");
    ok(R.white.mid[3] === 255 && R.white.mid[0] > 240, "el blanco de dentro del escudo se conserva");
    ok(R.savedCorner[0] > 240, "un logo transparente ya no se guarda con esquinas negras"); ok(R.savedEdge[2] < 120, "al subirlo no se recorta el borde");
    ok(R.dark.plate, "un escudo oscuro lleva placa para que se vea"); ok(!R.blank.cut, "un logo casi todo blanco no desaparece");
    ok(R.tall.h > R.tall.w * 2, "un escudo alargado guarda su forma"); ok(R.none === null, "sin logo no se pinta nada");
    ok(["white", "black", "saved", "dark", "blank", "tall"].every(k => R[k].same), "el logo guardado no se modifica");
  } finally { await b.close(); srv.close(); }
  console.log(`${n - bad} OK / ${bad} fallo(s)`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error("FALLO", e.message); process.exit(1); });
