#!/usr/bin/env python3
"""
Paso 2 · Entender y limpiar
Deserción escolar (2017) + Saber 11 (2014-2018) · Medellín

Uso:
    python limpiar_datos.py [carpeta_entrada] [carpeta_salida]

Entradas (CSV de MEData):
    desercion_educativa.csv
    historico_resultados_pruebas_saber_11.csv

Salidas:
    desercion_limpio.csv      establecimiento x sexo, por nivel educativo
    saber11_limpio.csv        establecimiento x semestre, con comuna normalizada
    comuna_resumen.csv/.json  una fila por comuna/corregimiento (lo que consume la app)
    perfil_calidad.json       cifras de control para el README
"""
import json
import sys
import unicodedata
from pathlib import Path

import numpy as np
import pandas as pd

ENTRADA = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/mnt/user-data/uploads")
SALIDA = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("/mnt/user-data/outputs")
SALIDA.mkdir(parents=True, exist_ok=True)

# Código oficial -> nombre. 1-16 comunas; 50, 60, 70, 80, 90 corregimientos.
COMUNAS = {
    1: "Popular", 2: "Santa Cruz", 3: "Manrique", 4: "Aranjuez", 5: "Castilla",
    6: "Doce de Octubre", 7: "Robledo", 8: "Villa Hermosa", 9: "Buenos Aires",
    10: "La Candelaria", 11: "Laureles-Estadio", 12: "La América", 13: "San Javier",
    14: "El Poblado", 15: "Guayabal", 16: "Belén",
    50: "San Sebastián de Palmitas", 60: "San Cristóbal", 70: "Altavista",
    80: "San Antonio de Prado", 90: "Santa Elena",
}
# Nombre (como viene en Saber 11, sin acentos y en minúscula) -> código
NOMBRE_A_CODIGO = {
    "popular": 1, "santa cruz": 2, "manrique": 3, "aranjuez": 4, "castilla": 5,
    "doce de octubre": 6, "robledo": 7, "villa hermosa": 8, "buenos aires": 9,
    "la candelaria": 10, "laureles estadio": 11, "la america": 12, "san javier": 13,
    "poblado": 14, "guayabal": 15, "belen": 16, "palmitas": 50, "san cristobal": 60,
    "altavista": 70, "san antonio de prado": 80, "santa elena": 90,
}
# Niveles educativos -> columnas (sufijo después de desercion_/matricula_)
NIVELES = {
    "preescolar": ["prejardin", "jardin", "transicion"],
    "primaria": ["grado_1", "grado_2", "grado_3", "grado_4", "grado_5", "escuela_nueva"],
    "secundaria": ["grado_6", "grado_7", "grado_8", "grado_9"],
    "media": ["grado_10", "grado_11", "grado_12", "grado_13"],
    "adultos_clei": [f"clei{i}" for i in range(1, 7)],
}
UMBRAL_SUPRESION = 5      # conteos de 1 a 4 se ocultan en archivos por establecimiento
MIN_PRESENTES = 10        # ICFES no reporta colegios con menos de 10 presentes


def sin_acentos(texto):
    if pd.isna(texto):
        return texto
    t = unicodedata.normalize("NFKD", str(texto))
    return "".join(c for c in t if not unicodedata.combining(c)).strip().lower()


# ---------------------------------------------------------------- DESERCIÓN
def limpiar_desercion():
    d = pd.read_csv(ENTRADA / "desercion_educativa.csv")
    d.columns = [c.strip().lower() for c in d.columns]
    d["establecimiento_educativo"] = d["establecimiento_educativo"].map(sin_acentos)
    d["sector"] = d["sector"].map(sin_acentos)
    d["sexo"] = d["sexo"].map(sin_acentos)
    d["codigo_dane"] = d["codigo_dane"].astype("int64")
    d = d.rename(columns={"comuna_establecimiento": "comuna_cod", "año": "anio"})
    d["comuna_nombre"] = d["comuna_cod"].map(COMUNAS)

    columnas_des = [c for c in d.columns if c.startswith("desercion_")]
    columnas_mat = [c for c in d.columns if c.startswith("matricula_")]
    # 'pj' y 'jd' son abreviaturas de prejardín y jardín en matrícula
    alias_mat = {"prejardin": "pj", "jardin": "jd"}

    for nivel, grados in NIVELES.items():
        des_cols, mat_cols = [], []
        for g in grados:
            c_des = f"desercion_grado_{g}" if f"desercion_grado_{g}" in d.columns else f"desercion_{g}"
            g_mat = alias_mat.get(g, g)
            c_mat = f"matricula_grado_{g_mat}" if f"matricula_grado_{g_mat}" in d.columns else f"matricula_{g_mat}"
            if c_des in d.columns:
                des_cols.append(c_des)
            if c_mat in d.columns:
                mat_cols.append(c_mat)
        d[f"desertores_{nivel}"] = d[des_cols].sum(axis=1)
        d[f"matricula_{nivel}"] = d[mat_cols].sum(axis=1)

    niv = list(NIVELES)
    d["desertores_total"] = d[[f"desertores_{n}" for n in niv]].sum(axis=1)
    d["matricula_total"] = d[[f"matricula_{n}" for n in niv]].sum(axis=1)

    # Control: los niveles deben sumar lo mismo que las columnas originales
    assert d["desertores_total"].sum() == d[columnas_des].sum().sum(), "desertores no cuadran"
    assert d["matricula_total"].sum() == d[columnas_mat].sum().sum(), "matricula no cuadra"
    # Control: nunca más desertores que matriculados en un grado
    for g_d in columnas_des:
        g_m = g_d.replace("desercion_", "matricula_")
        g_m = g_m.replace("prejardin", "pj").replace("jardin", "jd") if g_m not in d.columns else g_m
        if g_m in d.columns:
            assert (d[g_d] <= d[g_m]).all(), f"{g_d} > matrícula"

    # Resumen por comuna con cifras reales (antes de suprimir)
    d["des_regular"] = d["desertores_total"] - d["desertores_adultos_clei"]
    d["mat_regular"] = d["matricula_total"] - d["matricula_adultos_clei"]

    # Archivo público por establecimiento: oculta conteos de 1 a 4
    pub = d[["anio", "codigo_dane", "establecimiento_educativo", "sector", "comuna_cod",
             "comuna_nombre", "sexo"]].copy()
    for n in niv:
        pub[f"matricula_{n}"] = d[f"matricula_{n}"]
        x = d[f"desertores_{n}"].astype("float")
        pub[f"desertores_{n}"] = x.where(~x.between(1, UMBRAL_SUPRESION - 1))
    pub["matricula_total"] = d["matricula_total"]
    x = d["desertores_total"].astype("float")
    pub["desertores_total"] = x.where(~x.between(1, UMBRAL_SUPRESION - 1))
    pub["tasa_desercion_pct"] = np.where(
        d["matricula_total"] >= 30,
        (d["desertores_total"] / d["matricula_total"] * 100).round(2), np.nan)
    pub.loc[pub["desertores_total"].isna() & (d["desertores_total"] > 0), "tasa_desercion_pct"] = np.nan
    pub.to_csv(SALIDA / "desercion_limpio.csv", index=False, encoding="utf-8")
    return d


# ---------------------------------------------------------------- SABER 11
def limpiar_saber():
    s = pd.read_csv(ENTRADA / "historico_resultados_pruebas_saber_11.csv")
    s.columns = [c.strip().lower() for c in s.columns]
    s["establecimiento"] = s["establecimiento"].map(sin_acentos)
    s["comuna_nombre_orig"] = s["comuna"].map(sin_acentos)  # quita el espacio inicial de " popular"
    s["comuna_cod"] = s["comuna_nombre_orig"].map(NOMBRE_A_CODIGO)
    assert s["comuna_cod"].notna().all(), "hay comunas sin código"
    s["comuna_nombre"] = s["comuna_cod"].map(COMUNAS)
    s["prestacion_servicio"] = s["prestacion_servicio"].map(sin_acentos)

    s["anio"] = s["año_semestre"] // 10
    s["semestre"] = s["año_semestre"] % 10
    # Calendario A presenta la prueba en el 2.º semestre; el 1.º es calendario B / extemporáneos
    s["calendario"] = np.where(s["semestre"] == 2, "A", "B/otros")

    # Columnas de referencia que vienen repetidas en cada fila: ceros = dato faltante
    ref = [c for c in s.columns if c.startswith(("punt_global_med", "punt_lectura_med",
           "punt_matematicas_med", "punt_sociales_med", "punt_naturales_med", "punt_ingles_med"))]
    s[ref] = s[ref].replace(0, np.nan)

    s["pocos_presentes"] = s["presentes"] < MIN_PRESENTES
    # Control: ponderado_global = publicados x puntaje_global (verificado en el perfil)
    ok = (s["publicados"] * s["puntaje_global"] - s["ponderado_global"]).abs().max()
    assert ok < 1e-6, "ponderado_global no es publicados x puntaje_global"

    cols_salida = ["codigo_dane", "establecimiento", "anio", "semestre", "calendario",
                   "comuna_cod", "comuna_nombre", "prestacion_servicio", "matriculados",
                   "registros", "presentes", "publicados", "pocos_presentes",
                   "puntaje_global", "puntaje_lectura", "puntaje_matematicas",
                   "puntaje_sociales", "puntaje_naturales", "puntaje_ingles"]
    s[cols_salida].to_csv(SALIDA / "saber11_limpio.csv", index=False, encoding="utf-8")
    return s


# ---------------------------------------------------------------- RESUMEN
def promedio_ponderado(t):
    t = t.dropna(subset=["puntaje_global"])
    if t["publicados"].sum() == 0:
        return pd.Series({"saber_global": np.nan, "saber_estudiantes": 0})
    return pd.Series({
        "saber_global": (t["publicados"] * t["puntaje_global"]).sum() / t["publicados"].sum(),
        "saber_estudiantes": int(t["publicados"].sum()),
    })


def resumen_comuna(d, s):
    g = d.groupby("comuna_cod")[["desertores_total", "matricula_total", "des_regular",
                                 "mat_regular", "desertores_adultos_clei",
                                 "matricula_adultos_clei"]].sum()
    g["tasa_desercion_total_pct"] = g["desertores_total"] / g["matricula_total"] * 100
    g["tasa_desercion_regular_pct"] = g["des_regular"] / g["mat_regular"] * 100
    g["tasa_desercion_clei_pct"] = (g["desertores_adultos_clei"] /
                                    g["matricula_adultos_clei"].replace(0, np.nan) * 100)
    g["pct_matricula_clei"] = g["matricula_adultos_clei"] / g["matricula_total"] * 100

    # Saber 11: solo calendario A, año 2017, para coincidir con el año de deserción
    s17 = s[(s["anio"] == 2017) & (s["semestre"] == 2)]
    sc = s17.groupby("comuna_cod").apply(promedio_ponderado, include_groups=False)
    out = g.join(sc, how="left").reset_index()
    out.insert(1, "comuna_nombre", out["comuna_cod"].map(COMUNAS))
    out["tipo"] = np.where(out["comuna_cod"] <= 16, "comuna", "corregimiento")
    out = out.round(2)
    out = out.rename(columns={"desertores_total": "desertores", "matricula_total": "matricula"})
    out = out.drop(columns=["des_regular", "mat_regular"])

    out.to_csv(SALIDA / "comuna_resumen.csv", index=False, encoding="utf-8")
    out.to_json(SALIDA / "comuna_resumen.json", orient="records", force_ascii=False, indent=2)
    return out


def perfil(d, s, r):
    llaves_d, llaves_s = set(d["codigo_dane"]), set(s["codigo_dane"])
    s17 = s[(s["anio"] == 2017) & (s["semestre"] == 2)]
    conjunto = r.dropna(subset=["saber_global"])
    p = {
        "desercion": {
            "filas": int(len(d)), "anio": 2017,
            "establecimientos": int(d["codigo_dane"].nunique()),
            "desertores": int(d["desertores_total"].sum()),
            "matricula": int(d["matricula_total"].sum()),
            "tasa_total_pct": round(d["desertores_total"].sum() / d["matricula_total"].sum() * 100, 2),
            "tasa_regular_pct": round(d["des_regular"].sum() / d["mat_regular"].sum() * 100, 2),
            "tasa_clei_pct": round(d["desertores_adultos_clei"].sum() / d["matricula_adultos_clei"].sum() * 100, 2),
            "establecimientos_sin_matricula": int((d.groupby("codigo_dane")["matricula_total"].sum() == 0).sum()),
        },
        "saber11": {
            "filas": int(len(s)), "periodos": sorted(s["año_semestre"].unique().tolist()),
            "establecimientos": int(s["codigo_dane"].nunique()),
            "filas_sin_puntaje_global": int(s["puntaje_global"].isna().sum()),
            "filas_sin_matriculados": int(s["matriculados"].isna().sum()),
            "filas_menos_de_10_presentes": int(s["pocos_presentes"].sum()),
        },
        "cruce": {
            "establecimientos_en_ambos": len(llaves_d & llaves_s),
            "establecimientos_desercion_sin_saber": len(llaves_d - llaves_s),
            "establecimientos_saber_sin_desercion": len(llaves_s - llaves_d),
            "nota": "El cruce por comuna cubre las 21 unidades; el cruce por establecimiento cubre solo los que están en ambos.",
        },
        "correlacion_comuna_2017": {
            "unidades": int(len(conjunto)),
            "pearson_desercion_regular_vs_saber": round(conjunto["tasa_desercion_regular_pct"].corr(conjunto["saber_global"]), 2),
            "spearman_desercion_regular_vs_saber": round(conjunto["tasa_desercion_regular_pct"].corr(conjunto["saber_global"], method="spearman"), 2),
            "pearson_desercion_total_vs_saber": round(conjunto["tasa_desercion_total_pct"].corr(conjunto["saber_global"]), 2),
        },
    }
    (SALIDA / "perfil_calidad.json").write_text(json.dumps(p, indent=2, ensure_ascii=False), encoding="utf-8")
    return p


if __name__ == "__main__":
    d = limpiar_desercion()
    s = limpiar_saber()
    r = resumen_comuna(d, s)
    p = perfil(d, s, r)
    print(json.dumps(p, indent=2, ensure_ascii=False))
    print("\nArchivos en", SALIDA)
    for f in sorted(SALIDA.glob("*")):
        print(" -", f.name, f"{f.stat().st_size/1024:.0f} KB")
