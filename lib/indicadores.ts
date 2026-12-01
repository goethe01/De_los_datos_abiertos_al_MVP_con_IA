/**
 * Indicadores que consume el Frontend. Funciones puras: reciben los registros
 * normalizados y devuelven cifras. Los nombres de campo siguen el diccionario
 * de PASO1_Y_PASO2.md (snake_case) para que Front, README y Python hablen igual.
 */
import {
  CODIGOS_COMUNA,
  COMUNAS,
  ETIQUETA_NIVEL,
  GRADOS,
  MIN_MATRICULA_TASA,
  NIVELES,
  tipoUnidad,
  type Nivel,
} from "./catalogo";
import { esSuprimido, pearson, promedioPonderado, proteger, redondear, spearman, tasa } from "./estadisticas";
import type { RegDesercion, RegSaber } from "./normalizar";

export interface Datos {
  desercion: RegDesercion[];
  saber: RegSaber[];
}

/** Año de deserción y periodo de Saber 11 que se comparan (calendario A 2017). */
export const ANIO_CRUCE = 2017;

const r2 = (x: number | null) => redondear(x, 2);
const suma = <T>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0);

// ------------------------------------------------------------------ comunas

export interface FilaComuna {
  comuna_cod: number;
  comuna_nombre: string;
  tipo: "comuna" | "corregimiento";
  desertores: number;
  matricula: number;
  desertores_adultos_clei: number;
  matricula_adultos_clei: number;
  tasa_desercion_total_pct: number | null;
  tasa_desercion_regular_pct: number | null;
  tasa_desercion_clei_pct: number | null;
  pct_matricula_clei: number | null;
  saber_global: number | null;
  saber_estudiantes: number;
}

/** Saber 11 calendario A del año de cruce, promedio ponderado por estudiantes publicados. */
function saberCruce(saber: RegSaber[], comuna?: number) {
  const filas = saber.filter(
    (s) => s.anio === ANIO_CRUCE && s.semestre === 2 && (comuna === undefined || s.comuna === comuna),
  );
  return promedioPonderado(filas.map((s) => ({ valor: s.global, peso: s.publicados })));
}

/** Una fila por comuna/corregimiento. Reproduce comuna_resumen.json. */
export function resumenComunas(datos: Datos): FilaComuna[] {
  const codigos = [...new Set(datos.desercion.map((d) => d.comuna))].sort((a, b) => a - b);
  return codigos.map((cod) => {
    const filas = datos.desercion.filter((d) => d.comuna === cod);
    const des = suma(filas, (d) => d.desertores);
    const mat = suma(filas, (d) => d.matricula);
    const desClei = suma(filas, (d) => d.niveles.adultos_clei.desertores);
    const matClei = suma(filas, (d) => d.niveles.adultos_clei.matricula);
    const saber = saberCruce(datos.saber, cod);
    return {
      comuna_cod: cod,
      comuna_nombre: COMUNAS[cod],
      tipo: tipoUnidad(cod),
      desertores: des,
      matricula: mat,
      desertores_adultos_clei: desClei,
      matricula_adultos_clei: matClei,
      tasa_desercion_total_pct: r2(tasa(des, mat)),
      tasa_desercion_regular_pct: r2(tasa(des - desClei, mat - matClei)),
      tasa_desercion_clei_pct: r2(tasa(desClei, matClei)),
      pct_matricula_clei: r2(tasa(matClei, mat)),
      saber_global: r2(saber.promedio),
      saber_estudiantes: saber.peso,
    };
  });
}

// ------------------------------------------------------------------ desagregaciones

export type Agrupacion = "grado" | "nivel" | "sexo" | "sector" | "comuna";

export interface FiltrosDesercion {
  comuna?: number;
  sexo?: "hombres" | "mujeres";
  sector?: string;
  /** Si es false, se excluye la educación de adultos (CLEI). */
  incluirClei?: boolean;
}

export interface FilaDesagregada {
  clave: string;
  etiqueta: string;
  nivel?: Nivel;
  matricula: number;
  /** null si el conteo real está entre 1 y 4 (privacidad). */
  desertores: number | null;
  tasa_desercion_pct: number | null;
  suprimido: boolean;
}

export function filtrarDesercion(datos: Datos, f: FiltrosDesercion): RegDesercion[] {
  return datos.desercion.filter(
    (d) =>
      (f.comuna === undefined || d.comuna === f.comuna) &&
      (f.sexo === undefined || d.sexo === f.sexo) &&
      (f.sector === undefined || d.sector === f.sector),
  );
}

function fila(clave: string, etiqueta: string, des: number, mat: number, nivel?: Nivel): FilaDesagregada {
  const suprimido = esSuprimido(des);
  return {
    clave,
    etiqueta,
    ...(nivel ? { nivel } : {}),
    matricula: mat,
    desertores: proteger(des),
    tasa_desercion_pct: suprimido ? null : r2(tasa(des, mat)),
    suprimido,
  };
}

/** Desertores, matrícula y tasa agrupados por grado, nivel, sexo, sector o comuna. */
export function desercionPor(datos: Datos, por: Agrupacion, f: FiltrosDesercion = {}): FilaDesagregada[] {
  const filas = filtrarDesercion(datos, f);
  const sinClei = f.incluirClei === false;
  const desDe = (d: RegDesercion) => d.desertores - (sinClei ? d.niveles.adultos_clei.desertores : 0);
  const matDe = (d: RegDesercion) => d.matricula - (sinClei ? d.niveles.adultos_clei.matricula : 0);

  if (por === "grado") {
    return GRADOS.filter((g) => !(sinClei && g.nivel === "adultos_clei")).map((g) =>
      fila(
        g.clave,
        g.etiqueta,
        suma(filas, (d) => d.grados[g.clave].desertores),
        suma(filas, (d) => d.grados[g.clave].matricula),
        g.nivel,
      ),
    );
  }
  if (por === "nivel") {
    return NIVELES.filter((n) => !(sinClei && n === "adultos_clei")).map((n) =>
      fila(n, ETIQUETA_NIVEL[n], suma(filas, (d) => d.niveles[n].desertores), suma(filas, (d) => d.niveles[n].matricula), n),
    );
  }
  const claveDe: (d: RegDesercion) => string =
    por === "sexo" ? (d) => d.sexo : por === "sector" ? (d) => d.sector : (d) => String(d.comuna);
  const grupos = new Map<string, RegDesercion[]>();
  for (const d of filas) grupos.set(claveDe(d), [...(grupos.get(claveDe(d)) ?? []), d]);
  return [...grupos.entries()]
    .sort(([a], [b]) => (por === "comuna" ? Number(a) - Number(b) : a.localeCompare(b, "es")))
    .map(([clave, g]) =>
      fila(clave, por === "comuna" ? COMUNAS[Number(clave)] : clave, suma(g, desDe), suma(g, matDe)),
    );
}

// ------------------------------------------------------------------ ciudad

export function resumenCiudad(datos: Datos) {
  const d = datos.desercion;
  const des = suma(d, (x) => x.desertores);
  const mat = suma(d, (x) => x.matricula);
  const desClei = suma(d, (x) => x.niveles.adultos_clei.desertores);
  const matClei = suma(d, (x) => x.niveles.adultos_clei.matricula);
  const saber = saberCruce(datos.saber);
  return {
    anio_desercion: ANIO_CRUCE,
    establecimientos: new Set(d.map((x) => x.codigoDane)).size,
    desertores: des,
    matricula: mat,
    tasa_desercion_total_pct: r2(tasa(des, mat)),
    tasa_desercion_regular_pct: r2(tasa(des - desClei, mat - matClei)),
    tasa_desercion_clei_pct: r2(tasa(desClei, matClei)),
    saber_global_2017: r2(saber.promedio),
    saber_estudiantes_2017: saber.peso,
  };
}

// ------------------------------------------------------------------ Saber 11

export interface FiltrosSaber {
  comuna?: number;
  calendario?: "A" | "todos";
  prestacion?: string;
}

/** Promedios ponderados por periodo (año-semestre). */
export function saberTendencia(datos: Datos, f: FiltrosSaber = {}) {
  const calendario = f.calendario ?? "A";
  const filas = datos.saber.filter(
    (s) =>
      (f.comuna === undefined || s.comuna === f.comuna) &&
      (calendario === "todos" || s.calendario === "A") &&
      (f.prestacion === undefined || s.prestacion === f.prestacion),
  );
  const periodos = [...new Set(filas.map((s) => s.anio * 10 + s.semestre))].sort((a, b) => a - b);
  return periodos.map((p) => {
    const g = filas.filter((s) => s.anio * 10 + s.semestre === p);
    const area = (campo: "global" | "lectura" | "matematicas" | "sociales" | "naturales" | "ingles") =>
      r2(promedioPonderado(g.map((s) => ({ valor: s[campo], peso: s.publicados }))).promedio);
    return {
      periodo: `${Math.floor(p / 10)}-${p % 10}`,
      anio: Math.floor(p / 10),
      semestre: p % 10,
      establecimientos: new Set(g.map((s) => s.codigoDane)).size,
      estudiantes: promedioPonderado(g.map((s) => ({ valor: s.global, peso: s.publicados }))).peso,
      puntaje_global: area("global"),
      puntaje_lectura: area("lectura"),
      puntaje_matematicas: area("matematicas"),
      puntaje_sociales: area("sociales"),
      puntaje_naturales: area("naturales"),
      puntaje_ingles: area("ingles"),
    };
  });
}

// ------------------------------------------------------------------ correlación

/** Registros (filas colegio-periodo) de Saber 11 2017-2 con puntaje, por comuna. */
function registrosSaberCruce(saber: RegSaber[]) {
  const conteo = new Map<number, number>();
  for (const s of saber) {
    if (s.anio === ANIO_CRUCE && s.semestre === 2 && s.global !== null && s.publicados > 0) {
      conteo.set(s.comuna, (conteo.get(s.comuna) ?? 0) + 1);
    }
  }
  return conteo;
}

/** Puesto de cada valor (1 = el más alto). Empates comparten puesto. */
function puestos(valores: number[]): number[] {
  return valores.map((v) => 1 + valores.filter((w) => w > v).length);
}

/** Recta de mínimos cuadrados y = pendiente·x + intercepto. */
export function regresionLineal(x: number[], y: number[]) {
  const n = x.length;
  if (n < 2) return null;
  const mx = x.reduce((a, b) => a + b, 0) / n;
  const my = y.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
  }
  if (!sxx) return null;
  const pendiente = sxy / sxx;
  return { pendiente, intercepto: my - pendiente * mx };
}

export function correlacion(datos: Datos) {
  const comunas = resumenComunas(datos).filter(
    (c) => c.saber_global !== null && c.tasa_desercion_regular_pct !== null,
  );
  const x = comunas.map((c) => c.tasa_desercion_regular_pct as number);
  const xt = comunas.map((c) => c.tasa_desercion_total_pct as number);
  const y = comunas.map((c) => c.saber_global as number);
  const registros = registrosSaberCruce(datos.saber);
  const puestoDesercion = puestos(x);
  const puestoSaber = puestos(y);
  const recta = regresionLineal(x, y);
  const minX = Math.min(...x);
  const maxX = Math.max(...x);
  const pearsonR = r2(pearson(x, y));
  const spearmanR = r2(spearman(x, y));
  // Pandas calcula la correlación con los valores ya redondeados de comuna_resumen
  return {
    periodo_desercion: String(ANIO_CRUCE),
    periodo_saber11: `${ANIO_CRUCE}-2`,
    unidades: comunas.length,
    pearson_desercion_regular_vs_saber: pearsonR,
    spearman_desercion_regular_vs_saber: spearmanR,
    pearson_desercion_total_vs_saber: r2(pearson(xt, y)),
    linea_tendencia: recta && {
      pendiente: redondear(recta.pendiente, 4),
      intercepto: redondear(recta.intercepto, 4),
      // Dos puntos listos para dibujar la recta en el rango observado
      desde: { x: minX, y: r2(recta.pendiente * minX + recta.intercepto) },
      hasta: { x: maxX, y: r2(recta.pendiente * maxX + recta.intercepto) },
    },
    puntos: comunas.map((c, i) => ({
      comuna_cod: c.comuna_cod,
      comuna_nombre: c.comuna_nombre,
      tipo: c.tipo,
      tasa_desercion_regular_pct: c.tasa_desercion_regular_pct,
      saber_global: c.saber_global,
      saber_estudiantes: c.saber_estudiantes,
      saber_registros: registros.get(c.comuna_cod) ?? 0,
      puesto_desercion: puestoDesercion[i],
      puesto_saber: puestoSaber[i],
    })),
    como_interpretar: [
      "Cada punto es una comuna o corregimiento. El eje horizontal es la tasa de deserción regular (sin adultos CLEI) de 2017 y el vertical el puntaje global promedio de Saber 11 en 2017-2.",
      `Pearson (${fmtNum(pearsonR)}) mide qué tan cerca están los puntos de una línea recta; Spearman (${fmtNum(spearmanR)}) mide si el orden de las comunas en una variable se parece al orden en la otra. Ambos van de -1 a 1; un valor negativo indica que donde hay más deserción suele haber menor puntaje.`,
      "Es una asociación estadística entre territorios, no entre estudiantes: no demuestra que la deserción cause menores puntajes ni al revés.",
      "Los corregimientos tienen pocos estudiantes en Saber 11; revisen saber_estudiantes antes de sacar conclusiones sobre ellos.",
    ],
    advertencia:
      "Correlación entre unidades geográficas (comunas y corregimientos), no entre estudiantes. No prueba causalidad. Deserción 2017 frente a Saber 11 calendario A 2017-2.",
  };
}

const fmtNum = (x: number | null) =>
  x === null ? "s. d." : x.toLocaleString("es-CO", { maximumFractionDigits: 2 });

// ------------------------------------------------------------------ establecimientos

/** Establecimientos de una comuna, con ambos sexos sumados y conteos pequeños ocultos. */
export function establecimientos(datos: Datos, comuna: number) {
  const porColegio = new Map<number, RegDesercion[]>();
  for (const d of datos.desercion.filter((x) => x.comuna === comuna)) {
    porColegio.set(d.codigoDane, [...(porColegio.get(d.codigoDane) ?? []), d]);
  }
  const saber17 = new Map(
    datos.saber
      .filter((s) => s.anio === ANIO_CRUCE && s.semestre === 2)
      .map((s) => [s.codigoDane, s] as const),
  );
  return [...porColegio.entries()]
    .map(([codigo, filas]) => {
      const des = suma(filas, (d) => d.desertores);
      const mat = suma(filas, (d) => d.matricula);
      const suprimido = esSuprimido(des);
      const s = saber17.get(codigo);
      return {
        codigo_dane: codigo,
        establecimiento: filas[0].establecimiento,
        sector: filas[0].sector,
        matricula: mat,
        desertores: proteger(des),
        tasa_desercion_pct: !suprimido && mat >= MIN_MATRICULA_TASA ? r2(tasa(des, mat)) : null,
        suprimido,
        saber_global_2017: s?.global ?? null,
        saber_publicados_2017: s?.publicados ?? null,
        saber_pocos_presentes: s?.pocosPresentes ?? null,
      };
    })
    .sort((a, b) => a.establecimiento.localeCompare(b.establecimiento, "es"));
}

// ------------------------------------------------------------------ tipo de deserción y filtros de pantalla

/** "total" incluye adultos (CLEI); "regular" los excluye. Es el filtro "Tipo de deserción" de la interfaz. */
export type TipoDesercion = "total" | "regular";
export const TIPOS_DESERCION = ["total", "regular"] as const;
export const SECTORES = ["oficial", "no oficial", "cobertura contratada", "regimen especial"] as const;

/** Por debajo de esta matrícula la tasa se marca como muestra pequeña (puede variar mucho por pocos casos). */
export const MATRICULA_MUESTRA_PEQUENA = 500;

export interface FiltrosPantalla {
  tipo: TipoDesercion;
  sector?: string;
  comuna?: number;
  sexo?: "hombres" | "mujeres";
}

const fmtPct = (x: number | null) => (x === null ? "s. d." : `${x.toLocaleString("es-CO", { maximumFractionDigits: 2 })} %`);

// ------------------------------------------------------------------ RF-02 análisis por grado

/**
 * Pantalla "Análisis por grado": tarjetas, barras, tabla y hallazgos salen de la misma
 * lista de grados, así gráfico y tabla nunca se contradicen (RNF-04).
 */
export function analisisGrados(datos: Datos, f: FiltrosPantalla) {
  const incluirClei = f.tipo === "total";
  const grados = desercionPor(datos, "grado", { ...f, incluirClei }).map((g) => ({
    ...g,
    nivel_etiqueta: ETIQUETA_NIVEL[g.nivel as Nivel],
    sin_datos: g.matricula === 0,
    muestra_pequena: g.matricula > 0 && g.matricula < MATRICULA_MUESTRA_PEQUENA,
  }));
  const conTasa = grados.filter((g) => g.tasa_desercion_pct !== null && !g.sin_datos);
  const destacado = conTasa.reduce<(typeof grados)[number] | null>(
    (max, g) => (max === null || (g.tasa_desercion_pct as number) > (max.tasa_desercion_pct as number) ? g : max),
    null,
  );
  // El mayor entre grados con muestra suficiente, por si el destacado es una muestra pequeña
  const destacadoMuestraSuficiente = conTasa
    .filter((g) => !g.muestra_pequena)
    .reduce<(typeof grados)[number] | null>(
      (max, g) => (max === null || (g.tasa_desercion_pct as number) > (max.tasa_desercion_pct as number) ? g : max),
      null,
    );
  const niveles = desercionPor(datos, "nivel", { ...f, incluirClei });
  const nivel = (n: string) => niveles.find((x) => x.clave === n);

  const hallazgosGrado: string[] = [];
  if (destacado) {
    hallazgosGrado.push(
      `${destacado.etiqueta} tiene la tasa de deserción más alta del conjunto consultado: ${fmtPct(destacado.tasa_desercion_pct)} (${destacado.desertores ?? "menos de 5"} de ${destacado.matricula.toLocaleString("es-CO")} matriculados).`,
    );
    if (destacado.muestra_pequena && destacadoMuestraSuficiente && destacadoMuestraSuficiente !== destacado) {
      hallazgosGrado.push(
        `Ojo: ${destacado.etiqueta} tiene menos de ${MATRICULA_MUESTRA_PEQUENA} matriculados. Entre los grados con más estudiantes, el más alto es ${destacadoMuestraSuficiente.etiqueta} (${fmtPct(destacadoMuestraSuficiente.tasa_desercion_pct)}).`,
      );
    }
  }
  const [pri, sec, med] = ["primaria", "secundaria", "media"].map(nivel);
  if (pri && sec && med) {
    hallazgosGrado.push(
      `Por nivel: primaria ${fmtPct(pri.tasa_desercion_pct)}, secundaria ${fmtPct(sec.tasa_desercion_pct)} y media ${fmtPct(med.tasa_desercion_pct)}.`,
    );
  }
  const g5 = grados.find((g) => g.clave === "5");
  const g6 = grados.find((g) => g.clave === "6");
  if (g5?.tasa_desercion_pct != null && g6?.tasa_desercion_pct != null && g6.tasa_desercion_pct > g5.tasa_desercion_pct) {
    hallazgosGrado.push(
      `El paso de primaria a secundaria marca un salto: de ${fmtPct(g5.tasa_desercion_pct)} en 5.º a ${fmtPct(g6.tasa_desercion_pct)} en 6.º.`,
    );
  }

  return {
    filtros: { tipo: f.tipo, sector: f.sector ?? null, comuna: f.comuna ?? null, sexo: f.sexo ?? null },
    tarjetas: {
      grado_mayor_desercion: destacado && {
        clave: destacado.clave,
        etiqueta: destacado.etiqueta,
        nivel: destacado.nivel,
        muestra_pequena: destacado.muestra_pequena,
      },
      tasa_mas_alta_pct: destacado?.tasa_desercion_pct ?? null,
      // Grados con matrícula en el filtro (incluye los de conteo oculto por privacidad)
      grados_analizados: grados.filter((g) => !g.sin_datos).length,
    },
    grado_mayor_muestra_suficiente: destacadoMuestraSuficiente && {
      clave: destacadoMuestraSuficiente.clave,
      etiqueta: destacadoMuestraSuficiente.etiqueta,
      tasa_desercion_pct: destacadoMuestraSuficiente.tasa_desercion_pct,
    },
    grados,
    por_nivel: niveles,
    hallazgos: hallazgosGrado,
    sin_resultados: grados.every((g) => g.sin_datos),
  };
}

// ------------------------------------------------------------------ RF-01 explorador geográfico

/**
 * Pantalla "Deserción educativa": siempre devuelve las 21 unidades, aunque un filtro
 * las deje sin datos (sin_datos: true), para que el mapa pueda pintarlas como "sin información".
 */
export function explorarTerritorios(datos: Datos, f: FiltrosPantalla) {
  const filas = filtrarDesercion(datos, { sector: f.sector, sexo: f.sexo });
  const calcular = (regs: RegDesercion[]) => {
    const des = suma(regs, (d) => d.desertores);
    const mat = suma(regs, (d) => d.matricula);
    const desClei = suma(regs, (d) => d.niveles.adultos_clei.desertores);
    const matClei = suma(regs, (d) => d.niveles.adultos_clei.matricula);
    return { desTotal: des, matTotal: mat, desReg: des - desClei, matReg: mat - matClei };
  };
  const tasaProtegida = (d: number, m: number) => (esSuprimido(d) ? null : r2(tasa(d, m)));

  const territorios = CODIGOS_COMUNA.map((cod) => {
    const c = calcular(filas.filter((d) => d.comuna === cod));
    const des = f.tipo === "total" ? c.desTotal : c.desReg;
    const mat = f.tipo === "total" ? c.matTotal : c.matReg;
    return {
      comuna_cod: cod,
      comuna_nombre: COMUNAS[cod],
      tipo_territorio: tipoUnidad(cod),
      tipo_desercion: f.tipo,
      desertores: proteger(des),
      matricula: mat,
      tasa_desercion_pct: tasaProtegida(des, mat),
      tasa_desercion_total_pct: tasaProtegida(c.desTotal, c.matTotal),
      tasa_desercion_regular_pct: tasaProtegida(c.desReg, c.matReg),
      suprimido: esSuprimido(des),
      sin_datos: mat === 0,
      muestra_pequena: mat > 0 && mat < MATRICULA_MUESTRA_PEQUENA,
    };
  });

  const ciudad = calcular(filas);
  const desCiudad = f.tipo === "total" ? ciudad.desTotal : ciudad.desReg;
  const matCiudad = f.tipo === "total" ? ciudad.matTotal : ciudad.matReg;
  const candidatos = territorios.filter((t) => t.tasa_desercion_pct !== null && !t.sin_datos);
  const mayor = candidatos.reduce<(typeof territorios)[number] | null>(
    (m, t) => (m === null || (t.tasa_desercion_pct as number) > (m.tasa_desercion_pct as number) ? t : m),
    null,
  );
  const seleccionado = f.comuna === undefined ? null : territorios.find((t) => t.comuna_cod === f.comuna) ?? null;

  return {
    filtros: { tipo: f.tipo, sector: f.sector ?? null, sexo: f.sexo ?? null, comuna: f.comuna ?? null },
    tarjetas: {
      tasa_general_pct: tasaProtegida(desCiudad, matCiudad),
      desertores: proteger(desCiudad),
      matricula: matCiudad,
      territorio_mayor_tasa: mayor && {
        comuna_cod: mayor.comuna_cod,
        comuna_nombre: mayor.comuna_nombre,
        tasa_desercion_pct: mayor.tasa_desercion_pct,
        muestra_pequena: mayor.muestra_pequena,
      },
    },
    seleccionado,
    territorios,
    sin_resultados: candidatos.length === 0,
  };
}

// ------------------------------------------------------------------ hallazgos

/**
 * Hallazgos redactados a partir de las cifras calculadas arriba. El texto se arma
 * con plantillas: ningún modelo de IA escribe números.
 */
export function hallazgos(datos: Datos) {
  const fmt = (x: number | null) => (x === null ? "s. d." : x.toLocaleString("es-CO", { maximumFractionDigits: 2 }));
  const grados = desercionPor(datos, "grado", { incluirClei: false }).filter(
    (g) => g.matricula >= 1000 && g.tasa_desercion_pct !== null,
  );
  const ordenGrados = [...grados].sort((a, b) => (b.tasa_desercion_pct ?? 0) - (a.tasa_desercion_pct ?? 0));
  const [critico, segundo] = ordenGrados;

  const comunas = resumenComunas(datos).filter((c) => c.tipo === "comuna");
  const porTotal = [...comunas].sort((a, b) => (b.tasa_desercion_total_pct ?? 0) - (a.tasa_desercion_total_pct ?? 0));
  const porRegular = [...comunas].sort(
    (a, b) => (b.tasa_desercion_regular_pct ?? 0) - (a.tasa_desercion_regular_pct ?? 0),
  );
  const mayorTotal = porTotal[0];
  const sexo = desercionPor(datos, "sexo");
  const hombres = sexo.find((s) => s.clave === "hombres");
  const mujeres = sexo.find((s) => s.clave === "mujeres");
  const corr = correlacion(datos);

  return [
    {
      id: "grado_critico",
      texto: `El grado ${critico.etiqueta} es el punto crítico: ${fmt(critico.tasa_desercion_pct)} % de deserción, frente a ${fmt(segundo.tasa_desercion_pct)} % en ${segundo.etiqueta}, el siguiente más alto.`,
      cifras: { grado: critico.clave, tasa_pct: critico.tasa_desercion_pct, siguiente: segundo.clave, tasa_siguiente_pct: segundo.tasa_desercion_pct },
    },
    {
      id: "espejismo_clei",
      texto: `${mayorTotal.comuna_nombre} tiene la tasa total más alta (${fmt(mayorTotal.tasa_desercion_total_pct)} %), pero ${fmt(mayorTotal.pct_matricula_clei)} % de su matrícula es de adultos CLEI. Sin CLEI su tasa es ${fmt(mayorTotal.tasa_desercion_regular_pct)} %.`,
      cifras: {
        comuna_cod: mayorTotal.comuna_cod,
        tasa_total_pct: mayorTotal.tasa_desercion_total_pct,
        tasa_regular_pct: mayorTotal.tasa_desercion_regular_pct,
        pct_matricula_clei: mayorTotal.pct_matricula_clei,
      },
    },
    {
      id: "top_regular",
      texto: `Sin adultos CLEI, las comunas con más deserción son ${porRegular
        .slice(0, 3)
        .map((c) => `${c.comuna_nombre} (${fmt(c.tasa_desercion_regular_pct)} %)`)
        .join(", ")}.`,
      cifras: { comunas: porRegular.slice(0, 3).map((c) => ({ comuna_cod: c.comuna_cod, tasa_regular_pct: c.tasa_desercion_regular_pct })) },
    },
    {
      id: "correlacion_saber",
      texto: `En las ${corr.unidades} comunas y corregimientos, a mayor deserción regular, menor puntaje en Saber 11 (Pearson ${fmt(corr.pearson_desercion_regular_vs_saber)}, Spearman ${fmt(corr.spearman_desercion_regular_vs_saber)}). Es una correlación entre territorios, no prueba causalidad.`,
      cifras: { pearson: corr.pearson_desercion_regular_vs_saber, spearman: corr.spearman_desercion_regular_vs_saber, unidades: corr.unidades },
    },
    {
      id: "sexo",
      texto: `Los hombres desertan más: ${fmt(hombres?.tasa_desercion_pct ?? null)} % frente a ${fmt(mujeres?.tasa_desercion_pct ?? null)} % en mujeres.`,
      cifras: { hombres_pct: hombres?.tasa_desercion_pct ?? null, mujeres_pct: mujeres?.tasa_desercion_pct ?? null },
    },
  ];
}
