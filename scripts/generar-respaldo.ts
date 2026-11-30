/**
 * Genera la copia de respaldo en JSON a partir de los CSV descargados de MEData.
 *
 *   npm run respaldo -- <carpeta_con_los_csv> [fecha_de_descarga AAAA-MM-DD]
 *
 * Guarda los registros con los mismos nombres de columna que devuelve la API
 * (la API llama "ao" a "año"), así el backend procesa igual el dato en vivo y el respaldo.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { CONJUNTOS, type ClaveConjunto } from "../lib/config";

const carpeta = process.argv[2] ?? ".";
const fechaCorte = process.argv[3] ?? null;

const ARCHIVOS: Record<ClaveConjunto, string> = {
  desercion: "desercion_educativa.csv",
  saber11: "historico_resultados_pruebas_saber_11.csv",
};

/** Lector de CSV con comillas (RFC 4180). */
function leerCsv(texto: string): string[][] {
  const filas: string[][] = [];
  let campo = "", fila: string[] = [], comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ",") { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo); campo = "";
      if (fila.some((x) => x !== "")) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  if (campo !== "" || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}

const salida = path.join(__dirname, "..", "data", "respaldo");
mkdirSync(salida, { recursive: true });

for (const [clave, archivo] of Object.entries(ARCHIVOS) as [ClaveConjunto, string][]) {
  const texto = readFileSync(path.join(carpeta, archivo), "utf8").replace(/^﻿/, "");
  const [encabezado, ...filas] = leerCsv(texto);
  const columnas = encabezado.map((c) => c.trim().toLowerCase().replace("año", "ao"));
  const malas = filas.filter((f) => f.length !== columnas.length);
  if (malas.length) throw new Error(`${archivo}: ${malas.length} filas con número de columnas distinto`);

  const c = CONJUNTOS[clave];
  const respaldo = {
    meta: {
      conjunto: c.titulo,
      identificador: c.identificador,
      url: c.url,
      licencia: c.licencia,
      fecha_corte: fechaCorte,
      generado: new Date().toISOString(),
      filas: filas.length,
    },
    columnas,
    filas,
  };
  const destino = path.join(salida, `${clave}.json`);
  writeFileSync(destino, JSON.stringify(respaldo));
  console.log(`${destino}: ${filas.length} filas, ${columnas.length} columnas`);
}
