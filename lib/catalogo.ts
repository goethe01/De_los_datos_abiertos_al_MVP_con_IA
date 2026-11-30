/** Catálogos fijos. Copiados de limpiar_datos.py para que Python y TypeScript den lo mismo. */

/** Código oficial -> nombre. 1-16 comunas; 50, 60, 70, 80, 90 corregimientos. */
export const COMUNAS: Record<number, string> = {
  1: "Popular", 2: "Santa Cruz", 3: "Manrique", 4: "Aranjuez", 5: "Castilla",
  6: "Doce de Octubre", 7: "Robledo", 8: "Villa Hermosa", 9: "Buenos Aires",
  10: "La Candelaria", 11: "Laureles-Estadio", 12: "La América", 13: "San Javier",
  14: "El Poblado", 15: "Guayabal", 16: "Belén",
  50: "San Sebastián de Palmitas", 60: "San Cristóbal", 70: "Altavista",
  80: "San Antonio de Prado", 90: "Santa Elena",
};

export const CODIGOS_COMUNA = Object.keys(COMUNAS).map(Number);

/** Nombre como viene en Saber 11 (sin acentos, minúscula) -> código. */
export const NOMBRE_A_CODIGO: Record<string, number> = {
  "popular": 1, "santa cruz": 2, "manrique": 3, "aranjuez": 4, "castilla": 5,
  "doce de octubre": 6, "robledo": 7, "villa hermosa": 8, "buenos aires": 9,
  "la candelaria": 10, "laureles estadio": 11, "la america": 12, "san javier": 13,
  "poblado": 14, "guayabal": 15, "belen": 16, "palmitas": 50, "san cristobal": 60,
  "altavista": 70, "san antonio de prado": 80, "santa elena": 90,
};

export const tipoUnidad = (codigo: number) => (codigo <= 16 ? "comuna" : "corregimiento") as
  | "comuna"
  | "corregimiento";

/**
 * Grados en el orden en que se muestran. `des` y `mat` son el sufijo de la columna
 * en MEData (desercion_<des>, matricula_<mat>).
 */
export const GRADOS = [
  { clave: "prejardin", etiqueta: "Prejardín", nivel: "preescolar", des: "grado_prejardin", mat: "grado_pj" },
  { clave: "jardin", etiqueta: "Jardín", nivel: "preescolar", des: "grado_jardin", mat: "grado_jd" },
  { clave: "transicion", etiqueta: "Transición", nivel: "preescolar", des: "grado_transicion", mat: "grado_transicion" },
  { clave: "1", etiqueta: "1.º", nivel: "primaria", des: "grado_1", mat: "grado_1" },
  { clave: "2", etiqueta: "2.º", nivel: "primaria", des: "grado_2", mat: "grado_2" },
  { clave: "3", etiqueta: "3.º", nivel: "primaria", des: "grado_3", mat: "grado_3" },
  { clave: "4", etiqueta: "4.º", nivel: "primaria", des: "grado_4", mat: "grado_4" },
  { clave: "5", etiqueta: "5.º", nivel: "primaria", des: "grado_5", mat: "grado_5" },
  { clave: "escuela_nueva", etiqueta: "Escuela Nueva", nivel: "primaria", des: "escuela_nueva", mat: "escuela_nueva" },
  { clave: "6", etiqueta: "6.º", nivel: "secundaria", des: "grado_6", mat: "grado_6" },
  { clave: "7", etiqueta: "7.º", nivel: "secundaria", des: "grado_7", mat: "grado_7" },
  { clave: "8", etiqueta: "8.º", nivel: "secundaria", des: "grado_8", mat: "grado_8" },
  { clave: "9", etiqueta: "9.º", nivel: "secundaria", des: "grado_9", mat: "grado_9" },
  { clave: "10", etiqueta: "10.º", nivel: "media", des: "grado_10", mat: "grado_10" },
  { clave: "11", etiqueta: "11.º", nivel: "media", des: "grado_11", mat: "grado_11" },
  { clave: "12", etiqueta: "12.º", nivel: "media", des: "grado_12", mat: "grado_12" },
  { clave: "13", etiqueta: "13.º", nivel: "media", des: "grado_13", mat: "grado_13" },
  { clave: "clei1", etiqueta: "CLEI 1", nivel: "adultos_clei", des: "grado_clei1", mat: "grado_clei1" },
  { clave: "clei2", etiqueta: "CLEI 2", nivel: "adultos_clei", des: "grado_clei2", mat: "grado_clei2" },
  { clave: "clei3", etiqueta: "CLEI 3", nivel: "adultos_clei", des: "grado_clei3", mat: "grado_clei3" },
  { clave: "clei4", etiqueta: "CLEI 4", nivel: "adultos_clei", des: "grado_clei4", mat: "grado_clei4" },
  { clave: "clei5", etiqueta: "CLEI 5", nivel: "adultos_clei", des: "grado_clei5", mat: "grado_clei5" },
  { clave: "clei6", etiqueta: "CLEI 6", nivel: "adultos_clei", des: "grado_clei6", mat: "grado_clei6" },
] as const;

export type ClaveGrado = (typeof GRADOS)[number]["clave"];

export const NIVELES = ["preescolar", "primaria", "secundaria", "media", "adultos_clei"] as const;
export type Nivel = (typeof NIVELES)[number];

export const ETIQUETA_NIVEL: Record<Nivel, string> = {
  preescolar: "Preescolar",
  primaria: "Primaria",
  secundaria: "Secundaria",
  media: "Media",
  adultos_clei: "Adultos (CLEI)",
};

/** Privacidad: conteos de 1 a 4 se ocultan en desagregaciones finas (regla 8 del Paso 2). */
export const UMBRAL_SUPRESION = 5;
/** Tasa por establecimiento solo con 30 o más matriculados (regla de limpiar_datos.py). */
export const MIN_MATRICULA_TASA = 30;
/** ICFES no reporta colegios con menos de 10 presentes. */
export const MIN_PRESENTES = 10;
