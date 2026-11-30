/**
 * GET /api/comunas — una fila por comuna/corregimiento (para el mapa y el ranking).
 *   ?tipo=comuna|corregimiento|todos   (por defecto todos)
 *   ?orden=<campo numérico>            ej. tasa_desercion_regular_pct
 *   ?dir=asc|desc                       (por defecto desc si hay orden)
 *   ?limite=1..21
 */
import { resumenComunas, type FilaComuna } from "@/lib/indicadores";
import { endpoint, ErrorParametro, paramEntero, paramOpcion } from "@/lib/respuesta";

const CAMPOS_ORDEN = [
  "comuna_cod", "desertores", "matricula", "tasa_desercion_total_pct", "tasa_desercion_regular_pct",
  "tasa_desercion_clei_pct", "pct_matricula_clei", "saber_global", "saber_estudiantes",
] as const;

export const GET = endpoint(({ datos }, p) => {
  const tipo = paramOpcion(p.get("tipo"), ["comuna", "corregimiento", "todos"] as const, "tipo", "todos");
  const orden = p.get("orden");
  if (orden && !CAMPOS_ORDEN.includes(orden as (typeof CAMPOS_ORDEN)[number])) {
    throw new ErrorParametro(`orden debe ser uno de: ${CAMPOS_ORDEN.join(", ")}.`);
  }
  const dir = paramOpcion(p.get("dir"), ["asc", "desc"] as const, "dir", "desc");
  const limite = paramEntero(p.get("limite"), "limite", 1, 21);

  let filas = resumenComunas(datos).filter((c) => tipo === "todos" || c.tipo === tipo);
  if (orden) {
    const campo = orden as keyof FilaComuna;
    const signo = dir === "asc" ? 1 : -1;
    // Los vacíos (null) siempre van al final
    filas = [...filas].sort((a, b) => {
      const x = a[campo] as number | null, y = b[campo] as number | null;
      if (x === null) return 1;
      if (y === null) return -1;
      return (x - y) * signo;
    });
  }
  return limite ? filas.slice(0, limite) : filas;
});
