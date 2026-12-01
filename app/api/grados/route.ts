/**
 * GET /api/grados — pantalla "Análisis por grado" (RF-02).
 *   ?tipo=regular|total   (por defecto regular: sin adultos CLEI)
 *   ?sector=oficial|no oficial|cobertura contratada|regimen especial
 *   ?comuna=<código>  ?sexo=hombres|mujeres   (opcionales)
 * Tarjetas, gráfico, tabla y hallazgos salen de la misma lista.
 */
import { analisisGrados, SECTORES, TIPOS_DESERCION } from "@/lib/indicadores";
import { endpoint, paramComuna, paramOpcion } from "@/lib/respuesta";

export const GET = endpoint(({ datos }, p) =>
  analisisGrados(datos, {
    tipo: paramOpcion(p.get("tipo"), TIPOS_DESERCION, "tipo", "regular")!,
    sector: paramOpcion(p.get("sector"), SECTORES, "sector"),
    comuna: paramComuna(p.get("comuna")),
    sexo: paramOpcion(p.get("sexo"), ["hombres", "mujeres"] as const, "sexo"),
  }),
);
