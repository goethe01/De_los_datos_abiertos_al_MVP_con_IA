/** Funciones estadísticas puras y verificables. Ninguna cifra de la app sale de otro lugar. */
import { UMBRAL_SUPRESION } from "./catalogo";

/** Redondeo a 2 decimales (igual que pandas .round(2) en los casos del dato). */
export function redondear(x: number | null, decimales = 2): number | null {
  if (x === null || !Number.isFinite(x)) return null;
  const f = 10 ** decimales;
  return Math.round((x + Number.EPSILON * Math.sign(x)) * f) / f;
}

/** Porcentaje a/b x 100; null si el denominador es 0. */
export function tasa(numerador: number, denominador: number): number | null {
  if (!denominador) return null;
  return (numerador / denominador) * 100;
}

/** Promedio ponderado; ignora pares con valor null. Devuelve también el peso total. */
export function promedioPonderado(pares: { valor: number | null; peso: number }[]) {
  let suma = 0;
  let pesos = 0;
  for (const { valor, peso } of pares) {
    if (valor === null || !peso) continue;
    suma += valor * peso;
    pesos += peso;
  }
  return { promedio: pesos ? suma / pesos : null, peso: pesos };
}

export function pearson(x: number[], y: number[]): number | null {
  const n = x.length;
  if (n !== y.length || n < 3) return null;
  const mx = x.reduce((a, b) => a + b, 0) / n;
  const my = y.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
    syy += (y[i] - my) ** 2;
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
}

/** Rangos promedio para empates (como pandas rank(method="average")). */
export function rangos(v: number[]): number[] {
  const orden = v.map((valor, i) => ({ valor, i })).sort((a, b) => a.valor - b.valor);
  const r = new Array<number>(v.length);
  for (let k = 0; k < orden.length; ) {
    let j = k;
    while (j + 1 < orden.length && orden[j + 1].valor === orden[k].valor) j++;
    const promedio = (k + j) / 2 + 1;
    for (let t = k; t <= j; t++) r[orden[t].i] = promedio;
    k = j + 1;
  }
  return r;
}

export function spearman(x: number[], y: number[]): number | null {
  return pearson(rangos(x), rangos(y));
}

/** Privacidad: oculta conteos de 1 a 4. El 0 sí se muestra. */
export function proteger(conteo: number): number | null {
  return conteo >= 1 && conteo < UMBRAL_SUPRESION ? null : conteo;
}

export const esSuprimido = (conteo: number) => conteo >= 1 && conteo < UMBRAL_SUPRESION;
