/**
 * Cliente de la API de MEData (DKAN). Solo se usa en el servidor.
 * Endpoint: /api/1/datastore/sql/?query=[SELECT * FROM <recurso>][LIMIT n OFFSET m];
 * Es el mismo que usa la vista previa de cada ficha en medata.app.medellin.gov.co.
 */
import "server-only";
import { CACHE_SEGUNDOS, MEDATA_BASE_URL, MEDATA_TIMEOUT_MS, TAMANO_PAGINA, type Conjunto } from "./config";
import type { Crudo } from "./normalizar";

export class ErrorFuente extends Error {
  constructor(mensaje: string, readonly causa?: unknown) {
    super(mensaje);
  }
}

function urlSql(consulta: string) {
  return `${MEDATA_BASE_URL}/api/1/datastore/sql/?query=${encodeURIComponent(consulta)}&show-db-columns`;
}

async function pedir<T>(consulta: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(urlSql(consulta), {
      signal: AbortSignal.timeout(MEDATA_TIMEOUT_MS),
      headers: { Accept: "application/json" },
      // Caché de datos de Next: la misma consulta no vuelve a MEData antes de 10 minutos
      next: { revalidate: CACHE_SEGUNDOS },
    });
  } catch (e) {
    const nombre = (e as Error).name;
    const detalle = nombre === "TimeoutError" ? `más de ${MEDATA_TIMEOUT_MS} ms` : "error de red";
    throw new ErrorFuente(`MEData no respondió (${detalle})`, e);
  }
  if (!res.ok) throw new ErrorFuente(`MEData respondió ${res.status}`);
  try {
    return (await res.json()) as T;
  } catch (e) {
    throw new ErrorFuente("MEData devolvió algo que no es JSON", e);
  }
}

/** Descarga todos los registros de un conjunto, página por página, y valida la forma. */
export async function descargarConjunto(c: Conjunto): Promise<Crudo[]> {
  const conteo = await pedir<{ expression: string }[]>(`[SELECT COUNT(*) FROM ${c.recurso}];`);
  const total = Number(conteo?.[0]?.expression);
  if (!Number.isFinite(total) || total < c.filasEsperadasMin) {
    throw new ErrorFuente(`${c.titulo}: MEData reporta ${conteo?.[0]?.expression ?? "?"} filas, se esperaban ${c.filasEsperadasMin} o más`);
  }

  const paginas = Math.ceil(total / TAMANO_PAGINA);
  const resultados = await Promise.all(
    Array.from({ length: paginas }, (_, i) =>
      pedir<Crudo[]>(`[SELECT * FROM ${c.recurso}][LIMIT ${TAMANO_PAGINA} OFFSET ${i * TAMANO_PAGINA}];`),
    ),
  );
  const filas = resultados.flat();

  if (filas.length !== total) {
    throw new ErrorFuente(`${c.titulo}: llegaron ${filas.length} de ${total} filas`);
  }
  // Paginar sin ORDER BY podría repetir filas si MEData cambiara el orden entre páginas
  if ("record_number" in (filas[0] ?? {}) && new Set(filas.map((f) => f.record_number)).size !== total) {
    throw new ErrorFuente(`${c.titulo}: hay registros repetidos entre páginas`);
  }
  const faltan = c.columnasRequeridas.filter((col) => !(col in (filas[0] ?? {})));
  if (faltan.length) throw new ErrorFuente(`${c.titulo}: faltan columnas ${faltan.join(", ")}`);
  return filas;
}
