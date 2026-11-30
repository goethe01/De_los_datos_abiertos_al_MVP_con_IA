/**
 * Configuración de las fuentes. Todo lo que pueda cambiar está aquí.
 * Fichas verificadas el 30 de noviembre de 2026.
 */

/** Tiempo de vida de la caché: 10 minutos, como pide la guía del reto. */
export const CACHE_SEGUNDOS = 600;

export const MEDATA_BASE_URL = process.env.MEDATA_BASE_URL ?? "https://medata.app.medellin.gov.co";
export const MEDATA_TIMEOUT_MS = Number(process.env.MEDATA_TIMEOUT_MS ?? 8000);
export const SOLO_RESPALDO = process.env.SOLO_RESPALDO === "1";

/** MEData entrega como máximo 1.000 registros por consulta; paginamos con este tamaño. */
export const TAMANO_PAGINA = 1000;

export type ClaveConjunto = "desercion" | "saber11";

export interface Conjunto {
  clave: ClaveConjunto;
  titulo: string;
  identificador: string;
  /** Id del recurso en el datastore de MEData (DKAN). Sale de la vista previa de la ficha. */
  recurso: string;
  url: string;
  licencia: string;
  licenciaUrl: string;
  periodicidad: string;
  ultimaActualizacion: string;
  publicado: string;
  coberturaReal: string;
  /** Columnas mínimas que debe traer la respuesta para darla por buena. */
  columnasRequeridas: string[];
  filasEsperadasMin: number;
}

export const CONJUNTOS: Record<ClaveConjunto, Conjunto> = {
  desercion: {
    clave: "desercion",
    titulo: "Deserción educativa",
    identificador: "1-011-08-000065",
    recurso: "cab55453-044e-51e1-a28a-84553c777577",
    url: "https://medata.app.medellin.gov.co/dataset/1-011-08-000065",
    licencia: "CC BY 4.0",
    licenciaUrl: "https://creativecommons.org/licenses/by/4.0/deed.es",
    periodicidad: "Anual",
    ultimaActualizacion: "2021-08-10",
    publicado: "2019-06-08",
    coberturaReal: "2017",
    columnasRequeridas: ["codigo_dane", "comuna_establecimiento", "sexo", "desercion_grado_6", "matricula_grado_6"],
    filasEsperadasMin: 1000,
  },
  saber11: {
    clave: "saber11",
    titulo: "Histórico resultados Pruebas Saber 11",
    identificador: "1-011-08-000069",
    recurso: "6c30d73e-d69d-5553-9cae-7388bc35eb82",
    url: "https://medata.app.medellin.gov.co/dataset/1-011-08-000069",
    licencia: "CC BY 4.0",
    licenciaUrl: "https://creativecommons.org/licenses/by/4.0/deed.es",
    periodicidad: "Irregular",
    ultimaActualizacion: "2021-08-10",
    publicado: "2019-06-08",
    coberturaReal: "2014-2 a 2018-2",
    columnasRequeridas: ["codigo_dane", "comuna", "publicados", "puntaje_global"],
    filasEsperadasMin: 1500,
  },
};

export const DESCARGO_ALCALDIA =
  "La Alcaldía de Medellín no será responsable por la utilización, tratamiento, transformación de los datos, ni tampoco, sobre cualquier tipo de responsabilidad legal o económica sobre el uso directo o indirecto que se realice sobre estos datos.";
