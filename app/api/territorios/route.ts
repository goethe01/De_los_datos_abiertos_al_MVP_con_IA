/**
 * GET /api/territorios — pantalla "Deserción educativa" (RF-01): mapa, tarjetas y territorio seleccionado.
 *   ?tipo=regular|total   (por defecto regular)
 *   ?sector=oficial|no oficial|cobertura contratada|regimen especial
 *   ?sexo=hombres|mujeres
 *   ?comuna=<código>      territorio seleccionado (llena "seleccionado"; no filtra el mapa)
 * Siempre devuelve las 21 unidades; las que quedan sin matrícula con el filtro llevan sin_datos: true.
 */
import { explorarTerritorios, SECTORES, TIPOS_DESERCION } from "@/lib/indicadores";
import { endpoint, paramComuna, paramOpcion } from "@/lib/respuesta";

export const GET = endpoint(({ datos }, p) =>
  explorarTerritorios(datos, {
    tipo: paramOpcion(p.get("tipo"), TIPOS_DESERCION, "tipo", "regular")!,
    sector: paramOpcion(p.get("sector"), SECTORES, "sector"),
    sexo: paramOpcion(p.get("sexo"), ["hombres", "mujeres"] as const, "sexo"),
    comuna: paramComuna(p.get("comuna")),
  }),
);
