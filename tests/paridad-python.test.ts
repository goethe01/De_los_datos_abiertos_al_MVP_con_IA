/**
 * El backend debe dar exactamente las mismas cifras que limpiar_datos.py.
 * Las referencias son los archivos que generó el script de Python (tests/fixtures).
 */
import { describe, expect, it } from "vitest";
import comunaPython from "./fixtures/comuna_resumen.json";
import perfilPython from "./fixtures/perfil_calidad.json";
import { correlacion, resumenCiudad, resumenComunas } from "@/lib/indicadores";
import { datosDeRespaldo } from "./ayuda";

const datos = datosDeRespaldo();

describe("paridad con limpiar_datos.py", () => {
  it("comuna_resumen: las 21 unidades, campo por campo", () => {
    const ts = resumenComunas(datos);
    expect(ts).toHaveLength(comunaPython.length);
    for (const py of comunaPython) {
      const fila = ts.find((c) => c.comuna_cod === py.comuna_cod)!;
      expect(fila, `comuna ${py.comuna_cod}`).toBeDefined();
      for (const [campo, valor] of Object.entries(py)) {
        expect(fila[campo as keyof typeof fila], `${py.comuna_nombre}.${campo}`).toEqual(valor);
      }
    }
  });

  it("perfil de deserción", () => {
    const c = resumenCiudad(datos);
    const p = perfilPython.desercion;
    expect(datos.desercion).toHaveLength(p.filas);
    expect(c.establecimientos).toBe(p.establecimientos);
    expect(c.desertores).toBe(p.desertores);
    expect(c.matricula).toBe(p.matricula);
    expect(c.tasa_desercion_total_pct).toBe(p.tasa_total_pct);
    expect(c.tasa_desercion_regular_pct).toBe(p.tasa_regular_pct);
    expect(c.tasa_desercion_clei_pct).toBe(p.tasa_clei_pct);
  });

  it("perfil de Saber 11", () => {
    const p = perfilPython.saber11;
    const s = datos.saber;
    expect(s).toHaveLength(p.filas);
    expect([...new Set(s.map((x) => x.anio * 10 + x.semestre))].sort()).toEqual(p.periodos);
    expect(new Set(s.map((x) => x.codigoDane)).size).toBe(p.establecimientos);
    expect(s.filter((x) => x.global === null)).toHaveLength(p.filas_sin_puntaje_global);
    expect(s.filter((x) => x.matriculados === null)).toHaveLength(p.filas_sin_matriculados);
    expect(s.filter((x) => x.pocosPresentes)).toHaveLength(p.filas_menos_de_10_presentes);
  });

  it("cruce de establecimientos", () => {
    const d = new Set(datos.desercion.map((x) => x.codigoDane));
    const s = new Set(datos.saber.map((x) => x.codigoDane));
    expect([...d].filter((x) => s.has(x))).toHaveLength(perfilPython.cruce.establecimientos_en_ambos);
    expect([...d].filter((x) => !s.has(x))).toHaveLength(perfilPython.cruce.establecimientos_desercion_sin_saber);
    expect([...s].filter((x) => !d.has(x))).toHaveLength(perfilPython.cruce.establecimientos_saber_sin_desercion);
  });

  it("correlaciones por comuna", () => {
    const c = correlacion(datos);
    const p = perfilPython.correlacion_comuna_2017;
    expect(c.unidades).toBe(p.unidades);
    expect(c.pearson_desercion_regular_vs_saber).toBe(p.pearson_desercion_regular_vs_saber);
    expect(c.spearman_desercion_regular_vs_saber).toBe(p.spearman_desercion_regular_vs_saber);
    expect(c.pearson_desercion_total_vs_saber).toBe(p.pearson_desercion_total_vs_saber);
  });
});
