/**
 * Prueba la conexión simulando a MEData: en vivo, caída y respuesta incompleta.
 * Las respuestas falsas tienen la misma forma que la API real (todo texto, "ao_semestre",
 * tildes dañadas), verificada en medata.app.medellin.gov.co el 30/11/2026.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crudosDesercion, crudosSaber } from "./ayuda";

const RECURSO_DES = "cab55453-044e-51e1-a28a-84553c777577";

function respuestaApi(consulta: string, opciones: { recortar?: boolean } = {}) {
  const filas = consulta.includes(RECURSO_DES) ? crudosDesercion() : crudosSaber();
  // La API real devuelve "instituciÃ³n" en vez de "institución"
  const api = filas.map((f, i) => ({
    record_number: String(i + 1),
    ...Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === "string" ? Buffer.from(v, "utf8").toString("latin1") : v])),
  }));
  if (consulta.includes("COUNT(*)")) return [{ expression: String(api.length) }];
  const m = consulta.match(/LIMIT (\d+) OFFSET (\d+)/)!;
  const pagina = api.slice(Number(m[2]), Number(m[2]) + Number(m[1]));
  return opciones.recortar ? pagina.slice(0, 10) : pagina;
}

function falsoFetch(modo: "ok" | "caida" | "incompleta" | "repetida") {
  return vi.fn(async (url: string) => {
    if (modo === "caida") throw new DOMException("timeout", "TimeoutError");
    const consulta = decodeURIComponent(new URL(url).searchParams.get("query")!);
    let filas = respuestaApi(consulta, { recortar: modo === "incompleta" });
    // Simula que MEData devuelve la misma página dos veces
    if (modo === "repetida" && consulta.includes("OFFSET 1000")) filas = respuestaApi(consulta.replace("OFFSET 1000", "OFFSET 0")).slice(0, filas.length);
    return new Response(JSON.stringify(filas), { status: 200 });
  });
}

async function cargar() {
  vi.resetModules();
  const { obtenerDatos } = await import("@/lib/datos");
  const { resumenCiudad } = await import("@/lib/indicadores");
  const d = await obtenerDatos();
  return { ...d, ciudad: resumenCiudad(d.datos) };
}

describe("conexión con MEData y respaldo", () => {
  beforeEach(() => vi.spyOn(console, "warn").mockImplementation(() => {}));
  afterEach(() => vi.unstubAllGlobals());

  it("en vivo: usa MEData, pagina, arregla tildes y da las mismas cifras", async () => {
    const f = falsoFetch("ok");
    vi.stubGlobal("fetch", f);
    const { fuentes, ciudad, datos } = await cargar();
    expect(fuentes.map((x) => x.origen)).toEqual(["medata", "medata"]);
    expect(ciudad.desertores).toBe(14457);
    expect(ciudad.tasa_desercion_regular_pct).toBe(2.45);
    // 1 conteo + 2 páginas (deserción) y 1 conteo + 2 páginas (Saber 11)
    expect(f).toHaveBeenCalledTimes(6);
    expect(datos.desercion.some((d) => d.establecimiento.includes("Ã"))).toBe(false);
  });

  it("MEData caída: usa el respaldo y la app sigue respondiendo", async () => {
    vi.stubGlobal("fetch", falsoFetch("caida"));
    const { fuentes, ciudad } = await cargar();
    expect(fuentes.map((x) => x.origen)).toEqual(["respaldo", "respaldo"]);
    expect(fuentes[0].motivo).toMatch(/no respondió \(más de \d+ ms\)/);
    expect(fuentes[0].fecha_corte_respaldo).toBe("2026-11-26");
    expect(ciudad.desertores).toBe(14457);
  });

  it("respuesta incompleta: no se acepta y se usa el respaldo", async () => {
    vi.stubGlobal("fetch", falsoFetch("incompleta"));
    const { fuentes } = await cargar();
    expect(fuentes[0].origen).toBe("respaldo");
    expect(fuentes[0].motivo).toMatch(/llegaron \d+ de 1134/);
  });

  it("páginas con registros repetidos: no se acepta y se usa el respaldo", async () => {
    vi.stubGlobal("fetch", falsoFetch("repetida"));
    const { fuentes } = await cargar();
    expect(fuentes[0].origen).toBe("respaldo");
    expect(fuentes[0].motivo).toMatch(/repetidos/);
  });

  it("caché: la segunda consulta no vuelve a llamar a MEData", async () => {
    const f = falsoFetch("ok");
    vi.stubGlobal("fetch", f);
    vi.resetModules();
    const { obtenerDatos } = await import("@/lib/datos");
    await Promise.all([obtenerDatos(), obtenerDatos(), obtenerDatos()]);
    await obtenerDatos();
    expect(f).toHaveBeenCalledTimes(6);
  });
});
