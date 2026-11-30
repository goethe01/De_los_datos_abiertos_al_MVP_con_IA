/**
 * GET /api/desercion — deserción 2017 agrupada.
 *   ?por=grado|nivel|sexo|sector|comuna   (obligatorio)
 *   ?comuna=<código>  ?sexo=hombres|mujeres  ?sector=oficial|no oficial|cobertura contratada|regimen especial
 *   ?clei=si|no       incluir educación de adultos (por defecto si)
 */
import { desercionPor, type Agrupacion } from "@/lib/indicadores";
import { endpoint, ErrorParametro, paramComuna, paramOpcion } from "@/lib/respuesta";

const SECTORES = ["oficial", "no oficial", "cobertura contratada", "regimen especial"] as const;

export const GET = endpoint(({ datos }, p) => {
  const por = paramOpcion(p.get("por"), ["grado", "nivel", "sexo", "sector", "comuna"] as const, "por");
  if (!por) throw new ErrorParametro("Falta el parámetro por (grado, nivel, sexo, sector o comuna).");
  return desercionPor(datos, por as Agrupacion, {
    comuna: paramComuna(p.get("comuna")),
    sexo: paramOpcion(p.get("sexo"), ["hombres", "mujeres"] as const, "sexo"),
    sector: paramOpcion(p.get("sector"), SECTORES, "sector"),
    incluirClei: paramOpcion(p.get("clei"), ["si", "no"] as const, "clei", "si") === "si",
  });
});
