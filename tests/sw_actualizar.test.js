"use strict";
// dev.141 · B-SWUPD2: «Actualizar» no hacía nada con la conexión de Firestore abierta a través del service worker.
const fs = require("fs"), path = require("path"), vm = require("vm");
async function run() {
  let passed = 0, failed = 0; const A = (c, m) => { if (c) passed++; else { failed++; console.log("  FAIL: " + m); } };
  const L = {}, self = { addEventListener: (k, f) => { L[k] = f; }, skipWaiting() {}, clients: { claim() {} } };
  const cache = { add: async () => {}, put: async () => {} }, caches = { open: async () => cache, match: async () => null, keys: async () => [], delete: async () => true };
  const res = { status: 200, clone: () => res };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8"), { self, caches, URL, console, fetch: async () => res });
  const pasa = url => { let r = false; L.fetch({ request: { method: "GET", url, mode: "cors", destination: "" }, respondWith() { r = true; } }); return r; };
  A(!pasa("https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel?zx=1"), "la base de datos no pasa por el service worker");
  A(!pasa("https://identitytoolkit.googleapis.com/v1/accounts"), "la sesión tampoco");
  A(pasa("https://fonts.googleapis.com/css2?family=x"), "las letras sí se guardan para usar sin conexión");
  A(pasa("https://marionadal.github.io/kortline-v3/icon-192.png"), "los archivos de la app sí se guardan");
  return { passed, failed };
}
module.exports = { run };
if (require.main === module) run().then(r => { console.log(r); process.exit(r.failed ? 1 : 0); });
