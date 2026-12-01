/**
 * Funcionalidades definidas por el integrante 2 (Partes 2 del proyecto) y en
 * REQUERIMIENTOS.md / ESPECIFICACIÓN DE DATOS.md.
 */
import { describe, expect, it } from "vitest";
import { analisisGrados, correlacion, explorarTerritorios, resumenComunas } from "@/lib/indicadores";
import { datosDeRespaldo } from "./ayuda";

const datos = datosDeRespaldo();

describe("Especificación de datos §7: valores de validación", () => {
  it("deserción regular más alta por territorio: Villa Hermosa, 3,75 %", () => {
    const t = explorarTerritorios(datos, { tipo: "regular" }).tarjetas.territorio_mayor_tasa!;
    expect([t.comuna_nombre, t.tasa_desercion_pct]).toEqual(["Villa Hermosa", 3.75]);
  });
  it("deserción regular más alta por grado: 6.º, 4,67 %", () => {
    const g = analisisGrados(datos, { tipo: "regular" }).tarjetas;
    expect([g.grado_mayor_desercion!.clave, g.tasa_mas_alta_pct]).toEqual(["6", 4.67]);
  });
  it("deserción total en La Candelaria: 5,82 %", () => {
    const r = explorarTerritorios(datos, { tipo: "total", comuna: 10 }).seleccionado!;
    expect(r.tasa_desercion_pct).toBe(5.82);
  });
  it("Pearson -0,74, Spearman -0,63, 21 unidades", () => {
    const c = correlacion(datos);
    expect([c.pearson_desercion_regular_vs_saber, c.spearman_desercion_regular_vs_saber, c.unidades]).toEqual([-0.74, -0.63, 21]);
  });
});

describe("RF-01 explorador geográfico", () => {
  it("devuelve siempre las 21 unidades y marca las que no tienen datos con el filtro", () => {
    const r = explorarTerritorios(datos, { tipo: "regular", sector: "regimen especial" });
    expect(r.territorios).toHaveLength(21);
    expect(r.territorios.filter((t) => t.sin_datos).length).toBeGreaterThan(15);
    for (const t of r.territorios.filter((x) => x.sin_datos)) expect(t.tasa_desercion_pct).toBeNull();
  });
  it("sin filtros, los valores coinciden con comuna_resumen", () => {
    const base = resumenComunas(datos);
    for (const t of explorarTerritorios(datos, { tipo: "total" }).territorios) {
      const b = base.find((x) => x.comuna_cod === t.comuna_cod)!;
      expect([t.desertores, t.matricula, t.tasa_desercion_pct]).toEqual([b.desertores, b.matricula, b.tasa_desercion_total_pct]);
      expect(t.tasa_desercion_regular_pct).toBe(b.tasa_desercion_regular_pct);
    }
  });
  it("la tasa general es la de la ciudad y no un promedio de tasas", () => {
    const r = explorarTerritorios(datos, { tipo: "total" });
    expect(r.tarjetas).toMatchObject({ tasa_general_pct: 3.18, desertores: 14457, matricula: 454703 });
    const promedioSimple = r.territorios.reduce((a, t) => a + (t.tasa_desercion_pct ?? 0), 0) / 21;
    expect(Math.abs(promedioSimple - 3.18)).toBeGreaterThan(0.01);
  });
  it("el filtro por sector cambia las tarjetas y los suma bien", () => {
    const sectores = ["oficial", "no oficial", "cobertura contratada", "regimen especial"];
    const mats = sectores.map((s) => explorarTerritorios(datos, { tipo: "total", sector: s }).tarjetas.matricula);
    expect(mats.reduce((a, b) => a + b, 0)).toBe(454703);
  });
  it("el territorio seleccionado no altera el mapa", () => {
    const a = explorarTerritorios(datos, { tipo: "regular" });
    const b = explorarTerritorios(datos, { tipo: "regular", comuna: 8 });
    expect(b.territorios).toEqual(a.territorios);
    expect(b.seleccionado?.comuna_nombre).toBe("Villa Hermosa");
  });
});

describe("RF-02 análisis por grado", () => {
  it("regular analiza 17 grados (sin CLEI) y total 23", () => {
    expect(analisisGrados(datos, { tipo: "regular" }).grados).toHaveLength(17);
    expect(analisisGrados(datos, { tipo: "total" }).grados).toHaveLength(23);
  });
  it("el destacado es el máximo del conjunto filtrado y coincide con la tabla", () => {
    for (const sector of [undefined, "oficial", "no oficial", "cobertura contratada"]) {
      const r = analisisGrados(datos, { tipo: "regular", sector });
      const max = Math.max(...r.grados.filter((g) => g.tasa_desercion_pct !== null).map((g) => g.tasa_desercion_pct!));
      expect(r.tarjetas.tasa_mas_alta_pct).toBe(max);
      const fila = r.grados.find((g) => g.clave === r.tarjetas.grado_mayor_desercion!.clave)!;
      expect(fila.tasa_desercion_pct).toBe(r.tarjetas.tasa_mas_alta_pct);
    }
  });
  it("cobertura contratada: destaca prejardín pero avisa que la muestra es pequeña", () => {
    const r = analisisGrados(datos, { tipo: "regular", sector: "cobertura contratada" });
    expect(r.tarjetas.grado_mayor_desercion).toMatchObject({ clave: "prejardin", muestra_pequena: true });
    expect(r.grado_mayor_muestra_suficiente?.clave).toBe("6");
    expect(r.hallazgos.some((h) => h.includes("menos de 500"))).toBe(true);
  });
  it("los grados sin matrícula se marcan sin_datos y no cuentan como analizados", () => {
    const r = analisisGrados(datos, { tipo: "regular", sector: "no oficial" });
    const sinDatos = r.grados.filter((g) => g.sin_datos).map((g) => g.clave);
    expect(sinDatos).toEqual(["12", "13"]);
    expect(r.tarjetas.grados_analizados).toBe(15);
    // Escuela Nueva tiene matrícula pero su conteo se oculta: cuenta como analizado, no como destacado
    const en = r.grados.find((g) => g.clave === "escuela_nueva")!;
    expect([en.sin_datos, en.suprimido, en.tasa_desercion_pct]).toEqual([false, true, null]);
  });
  it("hallazgos incluyen el salto de 5.º a 6.º en la ciudad", () => {
    expect(analisisGrados(datos, { tipo: "regular" }).hallazgos.join(" ")).toMatch(/5\.º a .*6\.º/);
  });
});

describe("RF-03 relación con Saber 11", () => {
  const c = correlacion(datos);
  it("periodos visibles", () => {
    expect([c.periodo_desercion, c.periodo_saber11]).toEqual(["2017", "2017-2"]);
  });
  it("línea de tendencia con pendiente negativa, coherente con Pearson", () => {
    expect(c.linea_tendencia!.pendiente).toBeLessThan(0);
    expect(c.linea_tendencia!.desde.y!).toBeGreaterThan(c.linea_tendencia!.hasta.y!);
  });
  it("cada punto trae registros de Saber 11 y posición relativa", () => {
    const vh = c.puntos.find((p) => p.comuna_cod === 8)!;
    expect(vh.puesto_desercion).toBe(1);
    const laureles = c.puntos.find((p) => p.comuna_cod === 11)!;
    expect(laureles.puesto_saber).toBe(1);
    const totalRegistros = c.puntos.reduce((a, p) => a + p.saber_registros, 0);
    expect(totalRegistros).toBeGreaterThan(300);
    for (const p of c.puntos) expect(p.saber_registros).toBeGreaterThan(0);
  });
});
