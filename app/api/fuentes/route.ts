/** GET /api/fuentes — fichas de los conjuntos para el pie de página y el README. */
import { NextResponse } from "next/server";
import { CONJUNTOS, DESCARGO_ALCALDIA } from "@/lib/config";

export function GET() {
  return NextResponse.json({
    datos: Object.values(CONJUNTOS).map((c) => ({
      titulo: c.titulo,
      identificador: c.identificador,
      url: c.url,
      licencia: c.licencia,
      licencia_url: c.licenciaUrl,
      periodicidad: c.periodicidad,
      ultima_actualizacion: c.ultimaActualizacion,
      publicado: c.publicado,
      cobertura_real: c.coberturaReal,
    })),
    descargo: DESCARGO_ALCALDIA,
    atribucion:
      "Datos de la Alcaldía de Medellín (MEData), licencia CC BY 4.0. Limpiados y agregados por comuna por nuestro equipo.",
  });
}
