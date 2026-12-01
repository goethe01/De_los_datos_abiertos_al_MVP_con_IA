/**
 * Convierte los registros crudos de MEData (todo viene como texto) en registros tipados.
 * Equivale a limpiar_desercion() y limpiar_saber() de limpiar_datos.py.
 */
import { COMUNAS, GRADOS, MIN_PRESENTES, NIVELES, NOMBRE_A_CODIGO, type ClaveGrado, type Nivel } from "./catalogo";

export type Crudo = Record<string, string | number | null | undefined>;

export interface RegDesercion {
  anio: number;
  codigoDane: number;
  establecimiento: string;
  sector: string;
  comuna: number;
  sexo: "hombres" | "mujeres";
  /** Desertores y matrícula por grado */
  grados: Record<ClaveGrado, { desertores: number; matricula: number }>;
  niveles: Record<Nivel, { desertores: number; matricula: number }>;
  desertores: number;
  matricula: number;
}

export interface RegSaber {
  codigoDane: number;
  establecimiento: string;
  anio: number;
  semestre: number;
  calendario: "A" | "B/otros";
  comuna: number;
  prestacion: string;
  matriculados: number | null;
  presentes: number | null;
  publicados: number;
  pocosPresentes: boolean;
  global: number | null;
  lectura: number | null;
  matematicas: number | null;
  sociales: number | null;
  naturales: number | null;
  ingles: number | null;
}

export class ErrorDatos extends Error {}

/**
 * MEData devuelve algunos nombres con doble codificación ("instituciÃ³n").
 * Si el texto tiene esa marca, se reinterpreta como UTF-8.
 */
export function arreglarCodificacion(texto: string): string {
  if (!/[ÃÂ][\u0080-¿]/.test(texto)) return texto;
  try {
    const bytes = Uint8Array.from([...texto].map((c) => c.charCodeAt(0) & 0xff));
    const arreglado = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return arreglado;
  } catch {
    return texto;
  }
}

/** Minúscula, sin acentos y sin espacios sobrantes (sin_acentos() en Python). */
export function sinAcentos(texto: unknown): string {
  return arreglarCodificacion(String(texto ?? ""))
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

/** Número o null. Acepta "12", "12.5", 12, "" y null. */
export function numero(valor: unknown): number | null {
  if (valor === null || valor === undefined) return null;
  const t = String(valor).trim();
  if (t === "" || t.toLowerCase() === "nan" || t.toLowerCase() === "null") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function entero(valor: unknown, campo: string): number {
  const n = numero(valor);

  if (n === null || !Number.isInteger(n) || n < 0) {
    throw new ErrorDatos(
      `Valor inválido en ${campo}: ${String(valor)}`
    );
  }

  return n;
}

/** La API llama "ao" a la columna "año" (quita la ñ); el CSV la llama "año". */
const campoAnio = (r: Crudo, base: string) => r[base.replace("año", "ao")] ?? r[base];

export function normalizarDesercion(r: Crudo): RegDesercion {
  const comuna = entero(r.comuna_establecimiento, "comuna_establecimiento");
  if (!COMUNAS[comuna]) throw new ErrorDatos(`Comuna desconocida en deserción: ${comuna}`);
  const sexo = sinAcentos(r.sexo);
  if (sexo !== "hombres" && sexo !== "mujeres") throw new ErrorDatos(`Sexo inesperado: ${sexo}`);

  const grados = {} as RegDesercion["grados"];
  const niveles = Object.fromEntries(NIVELES.map((n) => [n, { desertores: 0, matricula: 0 }])) as RegDesercion["niveles"];
  let desertores = 0;
  let matricula = 0;

  for (const g of GRADOS) {
    const d = entero(r[`desercion_${g.des}`], `desercion_${g.des}`);
    const m = entero(r[`matricula_${g.mat}`], `matricula_${g.mat}`);
    // Control de limpiar_datos.py: nunca más desertores que matriculados en un grado
    if (d > m) throw new ErrorDatos(`Más desertores que matriculados en ${g.clave} (${String(r.codigo_dane)})`);
    grados[g.clave] = { desertores: d, matricula: m };
    niveles[g.nivel].desertores += d;
    niveles[g.nivel].matricula += m;
    desertores += d;
    matricula += m;
  }

  return {
    anio: entero(campoAnio(r, "año"), "año"),
    codigoDane: entero(r.codigo_dane, "codigo_dane"),
    establecimiento: sinAcentos(r.establecimiento_educativo),
    sector: sinAcentos(r.sector),
    comuna,
    sexo,
    grados,
    niveles,
    desertores,
    matricula,
  };
}

export function normalizarSaber(r: Crudo): RegSaber {
  const nombreComuna = sinAcentos(r.comuna);
  const comuna = NOMBRE_A_CODIGO[nombreComuna];
  if (!comuna) throw new ErrorDatos(`Comuna sin código en Saber 11: "${nombreComuna}"`);
  const periodo = entero(campoAnio(r, "año_semestre"), "año_semestre");
  const semestre = periodo % 10;
  const presentes = numero(r.presentes);
  const publicados = numero(r.publicados) ?? 0;
  const global = numero(r.puntaje_global);

  // Control de limpiar_datos.py: ponderado_global = publicados x puntaje_global
  const ponderado = numero(r.ponderado_global);
  if (global !== null && ponderado !== null && Math.abs(publicados * global - ponderado) > 1e-6) {
    throw new ErrorDatos(`ponderado_global no cuadra en ${String(r.codigo_dane)} ${periodo}`);
  }

  return {
    codigoDane: entero(r.codigo_dane, "codigo_dane"),
    establecimiento: sinAcentos(r.establecimiento),
    anio: Math.floor(periodo / 10),
    semestre,
    // Calendario A presenta la prueba en el 2.º semestre; el resto es calendario B o extemporáneos
    calendario: semestre === 2 ? "A" : "B/otros",
    comuna,
    prestacion: sinAcentos(r.prestacion_servicio),
    matriculados: numero(r.matriculados),
    presentes,
    publicados,
    pocosPresentes: presentes !== null && presentes < MIN_PRESENTES,
    global,
    lectura: numero(r.puntaje_lectura),
    matematicas: numero(r.puntaje_matematicas),
    sociales: numero(r.puntaje_sociales),
    naturales: numero(r.puntaje_naturales),
    ingles: numero(r.puntaje_ingles),
  };
}
