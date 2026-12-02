import type { analisisGrados, explorarTerritorios, correlacion, resumenCiudad, hallazgos } from "@/lib/indicadores";
export type Grados = ReturnType<typeof analisisGrados>;
export type Territorios = ReturnType<typeof explorarTerritorios>;
export type Saber = ReturnType<typeof correlacion>;
export type Resumen = { ciudad: ReturnType<typeof resumenCiudad>, hallazgos: ReturnType<typeof hallazgos> };
export const numero = (n: number | null | undefined) => n == null ? "Sin información" : n.toLocaleString("es-CO", {maximumFractionDigits:2});
export const porcentaje = (n: number | null | undefined) => n == null ? "Sin información" : numero(n)+" %";
export type Fuentes = {datos:{ titulo:string, url:string, licencia:string, licencia_url:string, ultima_actualizacion:string, cobertura_real:string }[], indicadores:{nombre:string,formula:string,nota?:string}[], limitaciones:string[], atribucion:string, descargo:string};

