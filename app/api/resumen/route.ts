/** GET /api/resumen — cifras de la ciudad y hallazgos redactados desde funciones verificables. */
import { hallazgos, resumenCiudad } from "@/lib/indicadores";
import { endpoint } from "@/lib/respuesta";

export const GET = endpoint(({ datos }) => ({
  ciudad: resumenCiudad(datos),
  hallazgos: hallazgos(datos),
}));
