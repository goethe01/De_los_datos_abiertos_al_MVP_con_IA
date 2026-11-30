/**
 * Revisa una app desplegada: de dónde salen los datos y si los endpoints responden.
 *
 *   npm run verificar-medata                          (usa http://localhost:3000)
 *   npm run verificar-medata -- https://su-app.vercel.app
 */
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const RUTAS = [
  "/api/resumen", "/api/comunas", "/api/comunas/10", "/api/comunas/10/establecimientos",
  "/api/desercion?por=grado", "/api/saber11", "/api/correlacion", "/api/fuentes",
];

async function main() {
  const salud = await fetch(`${base}/api/salud`).then((r) => r.json());
  console.log(`Estado: ${salud.estado} — ${salud.mensaje}`);
  for (const f of salud.fuentes) {
    console.log(`  ${f.conjunto}: ${f.origen} (${f.filas} filas)${f.motivo ? ` · motivo: ${f.motivo}` : ""}`);
  }
  let fallas = 0;
  for (const ruta of RUTAS) {
    const t0 = Date.now();
    const r = await fetch(`${base}${ruta}`);
    const ok = r.ok;
    if (!ok) fallas++;
    console.log(`${ok ? "OK " : "ERR"} ${r.status} ${String(Date.now() - t0).padStart(5)} ms  ${ruta}`);
  }
  process.exit(fallas ? 1 : 0);
}

main().catch((e) => {
  console.error(`No se pudo conectar con ${base}: ${e.message}`);
  process.exit(1);
});
