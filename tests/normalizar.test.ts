import { describe, expect, it } from "vitest";
import { arreglarCodificacion, normalizarSaber, sinAcentos } from "@/lib/normalizar";
import { rangos, proteger, pearson, spearman } from "@/lib/estadisticas";
import { crudosSaber } from "./ayuda";

describe("normalización", () => {
  it("arregla las tildes dañadas que devuelve la API de MEData", () => {
    expect(arreglarCodificacion("instituciÃ³n educativa pequeÃ±a maria")).toBe("institución educativa pequeña maria");
    expect(arreglarCodificacion("belén")).toBe("belén");
    expect(sinAcentos("instituciÃ³n educativa pequeÃ±a maria")).toBe("institucion educativa pequena maria");
  });

  it("acepta la columna como la llama la API (ao_semestre) y como la llama el CSV (año_semestre)", () => {
    const fila = crudosSaber()[0];
    const { ao_semestre, ...resto } = fila;
    const comoCsv = { ...resto, "año_semestre": ao_semestre };
    expect(normalizarSaber(comoCsv)).toEqual(normalizarSaber(fila));
  });

  it("el nombre de comuna con espacio inicial (' popular') se mapea a 1", () => {
    expect(normalizarSaber(crudosSaber()[0]).comuna).toBe(1);
  });
});

describe("estadísticas", () => {
  it("rangos con empates como pandas", () => {
    expect(rangos([10, 20, 20, 30])).toEqual([1, 2.5, 2.5, 4]);
  });
  it("Pearson y Spearman", () => {
    expect(pearson([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(spearman([1, 2, 3, 4], [10, 9, 8, 1])).toBeCloseTo(-1);
  });
  it("proteger oculta 1-4 y deja 0 y 5+", () => {
    expect([0, 1, 4, 5].map(proteger)).toEqual([0, null, null, 5]);
  });
});
