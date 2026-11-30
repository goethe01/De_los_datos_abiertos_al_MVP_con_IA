/** Formato común de las respuestas y validación de parámetros. */
import "server-only";
import { NextResponse } from "next/server";
import { CODIGOS_COMUNA, COMUNAS } from "./catalogo";
import { CACHE_SEGUNDOS, CONJUNTOS } from "./config";
import { obtenerDatos, type DatosConFuente } from "./datos";

export class ErrorParametro extends Error {
  constructor(mensaje: string, readonly estado = 400) {
    super(mensaje);
  }
}

const atribucion = Object.values(CONJUNTOS).map((c) => ({
  conjunto: c.titulo,
  url: c.url,
  licencia: c.licencia,
}));

/**
 * Envuelve un endpoint: obtiene los datos, arma { datos, meta } y pone Cache-Control
 * para que la CDN de Vercel guarde la respuesta 10 minutos.
 */
export function endpoint(calcular: (d: DatosConFuente, params: URLSearchParams) => unknown | Promise<unknown>) {
  return async (req: Request) => {
    try {
      const params = new URL(req.url).searchParams;
      const d = await obtenerDatos();
      const datos = await calcular(d, params);
      const respaldo = d.fuentes.some((f) => f.origen === "respaldo");
      return NextResponse.json(
        { datos, meta: { fuentes: d.fuentes, atribucion, generado_en: new Date().toISOString() } },
        {
          headers: {
            "Cache-Control": `public, s-maxage=${CACHE_SEGUNDOS}, stale-while-revalidate=86400`,
            "X-Fuente-Datos": respaldo ? "respaldo" : "medata",
          },
        },
      );
    } catch (e) {
      if (e instanceof ErrorParametro) {
        return NextResponse.json({ error: { mensaje: e.message } }, { status: e.estado });
      }
      console.error("[api]", e);
      return NextResponse.json(
        { error: { mensaje: "No se pudieron calcular los datos. Revisen los registros del servidor." } },
        { status: 500 },
      );
    }
  };
}

// ---------------------------------------------------------------- parámetros

export function paramComuna(valor: string | null, obligatorio = false): number | undefined {
  if (valor === null || valor === "") {
    if (obligatorio) throw new ErrorParametro("Falta el parámetro comuna (código 1-16 o 50, 60, 70, 80, 90).");
    return undefined;
  }
  const n = Number(valor);
  if (!CODIGOS_COMUNA.includes(n)) {
    throw new ErrorParametro(
      `Comuna "${valor}" no existe. Códigos válidos: ${CODIGOS_COMUNA.join(", ")}.`,
      obligatorio ? 404 : 400,
    );
  }
  return n;
}

export function paramOpcion<T extends string>(valor: string | null, opciones: readonly T[], nombre: string, defecto?: T): T | undefined {
  if (valor === null || valor === "") return defecto;
  const v = valor.toLowerCase() as T;
  if (!opciones.includes(v)) throw new ErrorParametro(`${nombre} debe ser uno de: ${opciones.join(", ")}.`);
  return v;
}

export function paramEntero(valor: string | null, nombre: string, min: number, max: number): number | undefined {
  if (valor === null || valor === "") return undefined;
  const n = Number(valor);
  if (!Number.isInteger(n) || n < min || n > max) throw new ErrorParametro(`${nombre} debe ser un entero entre ${min} y ${max}.`);
  return n;
}

export const nombreComuna = (c: number) => COMUNAS[c];
