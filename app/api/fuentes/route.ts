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
    periodos: {
      desercion: "2017",
      saber11_disponible: "2014-2 a 2018-2",
      saber11_comparacion: "2017-2 (calendario A)",
    },
    indicadores: [
      { nombre: "Tasa de deserción", formula: "desertores / matriculados × 100", nota: "Se suman desertores y matriculados del grupo y luego se divide; no se promedian tasas." },
      { nombre: "Deserción total", formula: "incluye todos los grados, también adultos (CLEI)" },
      { nombre: "Deserción regular", formula: "excluye la educación de adultos (CLEI 1 a 6)", nota: "Es la que se compara con Saber 11." },
      { nombre: "Puntaje global Saber 11 por territorio", formula: "promedio ponderado por estudiantes con resultados publicados", nota: "Un colegio grande pesa más que uno pequeño." },
      { nombre: "Correlación", formula: "Pearson y Spearman entre las 21 comunas y corregimientos" },
    ],
    limitaciones: [
      "Los datos de deserción son solo de 2017 y los de Saber 11 llegan hasta 2018-2.",
      "La relación con Saber 11 se calcula entre territorios, no entre estudiantes, y no demuestra causalidad.",
      "Los corregimientos tienen pocos estudiantes en Saber 11 (Santa Elena y Palmitas, menos de 60), por eso sus promedios son menos estables.",
      "Los conteos de 1 a 4 desertores se ocultan para proteger la privacidad.",
      "Las tasas con menos de 500 matriculados se marcan como muestra pequeña.",
      "La plataforma no hace predicciones ni identifica estudiantes.",
    ],
    atribucion:
      "Datos de la Alcaldía de Medellín (MEData), licencia CC BY 4.0. Limpiados y agregados por comuna por el equipo de EDUFOCO Medellín.",
  });
}
