/**
 * Indicadores que consume el Frontend. Funciones puras: reciben los registros
 * normalizados y devuelven cifras. Los nombres de campo siguen el diccionario
 * de PASO1_Y_PASO2.md (snake_case) para que Front, README y Python hablen igual.
 */
import {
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

export function correlacion(datos: Datos) {
  const comunas = resumenComunas(datos).filter(
    (c) => c.saber_global !== null && c.tasa_desercion_regular_pct !== null,
  );
  const x = comunas.map((c) => c.tasa_desercion_regular_pct as number);
  const xt = comunas.map((c) => c.tasa_desercion_total_pct as number);
  const y = comunas.map((c) => c.saber_global as number);
  // Pandas calcula la correlación con los valores ya redondeados de comuna_resumen
  return {
    unidades: comunas.length,
    pearson_desercion_regular_vs_saber: r2(pearson(x, y)),
    spearman_desercion_regular_vs_saber: r2(spearman(x, y)),
    pearson_desercion_total_vs_saber: r2(pearson(xt, y)),
    puntos: comunas.map((c) => ({
      comuna_cod: c.comuna_cod,
      comuna_nombre: c.comuna_nombre,
      tipo: c.tipo,
      tasa_desercion_regular_pct: c.tasa_desercion_regular_pct,
      saber_global: c.saber_global,
      saber_estudiantes: c.saber_estudiantes,
    })),
    advertencia:
      "Correlación entre unidades geográficas (comunas y corregimientos), no entre estudiantes. No prueba causalidad. Deserción 2017 frente a Saber 11 calendario A 2017-2.",
  };
}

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
