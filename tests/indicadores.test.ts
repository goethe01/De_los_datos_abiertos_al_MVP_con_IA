import { describe, expect, it } from "vitest";
import { desercionPor, establecimientos, hallazgos, saberTendencia } from "@/lib/indicadores";
import { datosDeRespaldo } from "./ayuda";

const datos = datosDeRespaldo();

describe("hallazgos del Paso 2 (PASO1_Y_PASO2.md)", () => {
  const h = Object.fromEntries(hallazgos(datos).map((x) => [x.id, x]));

  it("6.º es el grado crítico (4,67 %) y le sigue 7.º (3,28 %)", () => {
    expect(h.grado_critico.cifras).toMatchObject({ grado: "6", tasa_pct: 4.67, siguiente: "7", tasa_siguiente_pct: 3.28 });
  });
  it("La Candelaria: 5,82 % total, 2,49 % sin CLEI", () => {
    expect(h.espejismo_clei.cifras).toMatchObject({ comuna_cod: 10, tasa_total_pct: 5.82, tasa_regular_pct: 2.49 });
  });
  it("Villa Hermosa, Popular y Doce de Octubre encabezan sin CLEI", () => {
    expect((h.top_regular.cifras as { comunas: { comuna_cod: number }[] }).comunas.map((c) => c.comuna_cod)).toEqual([8, 1, 6]);
  });
  it("hombres 3,55 % y mujeres 2,81 %", () => {
    expect(h.sexo.cifras).toEqual({ hombres_pct: 3.55, mujeres_pct: 2.81 });
  });
  it("por sector: contratada 5,6 %, oficial 3,3 %, no oficial 1,5 %", () => {
    const s = Object.fromEntries(desercionPor(datos, "sector").map((x) => [x.clave, x.tasa_desercion_pct]));
    expect(s["cobertura contratada"]).toBeCloseTo(5.6, 1);
    expect(s["oficial"]).toBeCloseTo(3.3, 1);
    expect(s["no oficial"]).toBeCloseTo(1.5, 1);
  });
});

describe("privacidad", () => {
  it("ningún conteo de 1 a 4 sale en desagregaciones ni en establecimientos", () => {
    const filas = [
      ...desercionPor(datos, "grado", { comuna: 50 }),
      ...desercionPor(datos, "sexo", { comuna: 90 }),
      ...desercionPor(datos, "sector", { comuna: 14 }),
      ...[1, 10, 50, 90].flatMap((c) => establecimientos(datos, c)),
    ];
    for (const f of filas) {
      if (f.desertores !== null) expect(f.desertores === 0 || f.desertores >= 5).toBe(true);
      if (f.suprimido) expect(f.tasa_desercion_pct).toBeNull();
    }
    expect(filas.some((f) => f.suprimido)).toBe(true);
  });

  it("los totales por grado de la ciudad suman lo mismo que el total", () => {
    const g = desercionPor(datos, "grado");
    expect(g.reduce((a, x) => a + x.matricula, 0)).toBe(454703);
  });
});

describe("Saber 11", () => {
  it("la tendencia de la ciudad cubre calendario A 2014-2 a 2018-2", () => {
    const t = saberTendencia(datos);
    expect(t.map((x) => x.periodo)).toEqual(["2014-2", "2015-2", "2016-2", "2017-2", "2018-2"]);
    for (const x of t) {
      expect(x.puntaje_global).toBeGreaterThan(200);
      expect(x.puntaje_global).toBeLessThan(350);
    }
  });
  it("el promedio 2017-2 por comuna coincide con comuna_resumen (Laureles ≈ 313)", () => {
    const t = saberTendencia(datos, { comuna: 11 }).find((x) => x.periodo === "2017-2")!;
    expect(Math.round(t.puntaje_global!)).toBe(313);
  });
});
