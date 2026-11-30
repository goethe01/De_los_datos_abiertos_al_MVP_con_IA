import respaldoDesercion from "@/data/respaldo/desercion.json";
import respaldoSaber from "@/data/respaldo/saber11.json";
import type { Datos } from "@/lib/indicadores";
import { normalizarDesercion, normalizarSaber, type Crudo } from "@/lib/normalizar";

type R = { columnas: string[]; filas: (string | null)[][] };
export const crudos = (r: R): Crudo[] => r.filas.map((f) => Object.fromEntries(r.columnas.map((c, i) => [c, f[i]])));
export const crudosDesercion = () => crudos(respaldoDesercion as R);
export const crudosSaber = () => crudos(respaldoSaber as R);

export function datosDeRespaldo(): Datos {
  return {
    desercion: crudosDesercion().map(normalizarDesercion),
    saber: crudosSaber().map(normalizarSaber),
  };
}
