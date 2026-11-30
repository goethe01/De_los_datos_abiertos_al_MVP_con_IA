/**
 * GET /api/saber11 — puntajes promedio (ponderados por estudiantes) por periodo, 2014-2 a 2018-2.
 *   ?comuna=<código>   ?calendario=a|todos (por defecto a)   ?prestacion=oficial|privado|contratacion
 */
import { saberTendencia } from "@/lib/indicadores";
import { endpoint, paramComuna, paramOpcion } from "@/lib/respuesta";

export const GET = endpoint(({ datos }, p) =>
  saberTendencia(datos, {
    comuna: paramComuna(p.get("comuna")),
    calendario: paramOpcion(p.get("calendario"), ["a", "todos"] as const, "calendario", "a") === "todos" ? "todos" : "A",
    prestacion: paramOpcion(p.get("prestacion"), ["oficial", "privado", "contratacion"] as const, "prestacion"),
  }),
);
