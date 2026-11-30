/**
 * Punto único de acceso a los datos para todos los endpoints.
 *
 * 1. Intenta MEData en vivo (con caché de 10 minutos).
 * 2. Si MEData no responde, responde mal o el dato no pasa las validaciones,
 *    usa la copia de respaldo en JSON (data/respaldo). La app nunca se cae.
 * 3. Cada respuesta informa de dónde salió cada conjunto.
 */
import "server-only";
import respaldoDesercion from "@/data/respaldo/desercion.json";
import respaldoSaber from "@/data/respaldo/saber11.json";
import { conCache } from "./cache";
import { CACHE_SEGUNDOS, CONJUNTOS, SOLO_RESPALDO, type ClaveConjunto } from "./config";
import type { Datos } from "./indicadores";
import { descargarConjunto } from "./medata";
import { normalizarDesercion, normalizarSaber, type Crudo } from "./normalizar";

export interface Respaldo {
  meta: { fecha_corte: string | null; generado: string; filas: number };
  columnas: string[];
  filas: (string | null)[][];
}

export interface EstadoFuente {
  conjunto: ClaveConjunto;
  origen: "medata" | "respaldo";
  filas: number;
  consultado_en: string;
  /** Por qué se usó el respaldo, si aplica. */
  motivo?: string;
  fecha_corte_respaldo?: string | null;
}

export interface DatosConFuente {
  datos: Datos;
  fuentes: EstadoFuente[];
}

export function filasDeRespaldo(r: Respaldo): Crudo[] {
  return r.filas.map((f) => Object.fromEntries(r.columnas.map((c, i) => [c, f[i]])));
}

const RESPALDOS: Record<ClaveConjunto, Respaldo> = {
  desercion: respaldoDesercion as Respaldo,
  saber11: respaldoSaber as Respaldo,
};

const NORMALIZAR = { desercion: normalizarDesercion, saber11: normalizarSaber } as const;

async function cargarConjunto<K extends ClaveConjunto>(clave: K) {
  const normalizar = NORMALIZAR[clave] as (r: Crudo) => ReturnType<(typeof NORMALIZAR)[K]>;
  const consultado_en = new Date().toISOString();
  let motivo = "SOLO_RESPALDO=1";
  if (!SOLO_RESPALDO) {
    try {
      const crudos = await descargarConjunto(CONJUNTOS[clave]);
      const registros = crudos.map(normalizar); // lanza ErrorDatos si algo no cuadra
      return { registros, estado: { conjunto: clave, origen: "medata", filas: registros.length, consultado_en } as EstadoFuente };
    } catch (e) {
      motivo = (e as Error).message;
      console.warn(`[datos] ${clave}: se usa el respaldo. Motivo: ${motivo}`);
    }
  }
  const r = RESPALDOS[clave];
  const registros = filasDeRespaldo(r).map(normalizar);
  return {
    registros,
    estado: {
      conjunto: clave,
      origen: "respaldo",
      filas: registros.length,
      consultado_en,
      motivo,
      fecha_corte_respaldo: r.meta.fecha_corte,
    } as EstadoFuente,
  };
}

/** Datos listos para calcular. Se guardan 10 minutos en memoria. */
export function obtenerDatos(): Promise<DatosConFuente> {
  return conCache("datos", CACHE_SEGUNDOS, async () => {
    const [des, sab] = await Promise.all([cargarConjunto("desercion"), cargarConjunto("saber11")]);
    return {
      datos: { desercion: des.registros, saber: sab.registros } as Datos,
      fuentes: [des.estado, sab.estado],
    };
  });
}
