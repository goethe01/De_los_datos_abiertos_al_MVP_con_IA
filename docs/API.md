# API del backend · guía para Frontend

Todos los endpoints son `GET`, responden JSON y se llaman desde la misma app (`/api/...`). No necesitan llaves.

## Forma de las respuestas

```json
{
  "datos": "… lo que pide el endpoint …",
  "meta": {
    "fuentes": [
      { "conjunto": "desercion", "origen": "medata", "filas": 1134, "consultado_en": "2026-11-30T21:27:22Z" },
      { "conjunto": "saber11", "origen": "respaldo", "filas": 1660, "motivo": "MEData no respondió (error de red)", "fecha_corte_respaldo": "2026-11-26" }
    ],
    "atribucion": [{ "conjunto": "Deserción educativa", "url": "https://medata.app.medellin.gov.co/dataset/1-011-08-000065", "licencia": "CC BY 4.0" }],
    "generado_en": "2026-11-30T21:27:22Z"
  }
}
```

- `meta.fuentes[].origen` dice si el dato salió de MEData en vivo (`medata`) o de la copia de respaldo (`respaldo`). **Sugerencia para Front:** si alguno es `respaldo`, muestren un aviso discreto: «Mostrando copia de respaldo del 26/11/2026».
- Errores: `{ "error": { "mensaje": "…" } }` con estado 400 (parámetro inválido), 404 (comuna inexistente) o 500.
- Los porcentajes ya vienen calculados y redondeados a 2 decimales (`3.33` = 3,33 %). Front no debe recalcular cifras.
- `null` en `desertores` significa **dato oculto por privacidad** (el conteo real está entre 1 y 4); en ese caso `suprimido: true` y la tasa también es `null`. Muéstrenlo como «< 5» o «—».

## Endpoints

| Endpoint | Para qué pantalla | Parámetros |
|---|---|---|
| `/api/resumen` | Portada: cifras de la ciudad y hallazgos | — |
| `/api/comunas` | Mapa y ranking | `tipo=comuna\|corregimiento\|todos`, `orden=<campo>`, `dir=asc\|desc`, `limite=1..21` |
| `/api/comunas/:codigo` | Detalle de una comuna | — |
| `/api/comunas/:codigo/establecimientos` | Tabla de colegios de la comuna | — |
| `/api/desercion` | Gráficos de barras | `por=grado\|nivel\|sexo\|sector\|comuna` (obligatorio), `comuna`, `sexo=hombres\|mujeres`, `sector`, `clei=si\|no` |
| `/api/saber11` | Línea de tiempo de puntajes | `comuna`, `calendario=a\|todos`, `prestacion=oficial\|privado\|contratacion` |
| `/api/correlacion` | Gráfico de dispersión deserción vs. Saber 11 | — |
| `/api/fuentes` | Pie de página «Fuentes y licencias» | — |
| `/api/salud` | Diagnóstico (no lo usa la interfaz) | — |

Códigos de comuna: 1 Popular, 2 Santa Cruz, 3 Manrique, 4 Aranjuez, 5 Castilla, 6 Doce de Octubre, 7 Robledo, 8 Villa Hermosa, 9 Buenos Aires, 10 La Candelaria, 11 Laureles-Estadio, 12 La América, 13 San Javier, 14 El Poblado, 15 Guayabal, 16 Belén. Corregimientos: 50 San Sebastián de Palmitas, 60 San Cristóbal, 70 Altavista, 80 San Antonio de Prado, 90 Santa Elena.

### `/api/resumen`

```json
{
  "ciudad": {
    "anio_desercion": 2017, "establecimientos": 567, "desertores": 14457, "matricula": 454703,
    "tasa_desercion_total_pct": 3.18, "tasa_desercion_regular_pct": 2.45, "tasa_desercion_clei_pct": 10.47,
    "saber_global_2017": 271.98, "saber_estudiantes_2017": 21996
  },
  "hallazgos": [
    { "id": "grado_critico", "texto": "El grado 6.º es el punto crítico: 4,67 % de deserción, frente a 3,28 % en 7.º, el siguiente más alto.", "cifras": { "grado": "6", "tasa_pct": 4.67 } },
    { "id": "espejismo_clei", "texto": "La Candelaria tiene la tasa total más alta (5,82 %), pero 54,97 % de su matrícula es de adultos CLEI. Sin CLEI su tasa es 2,49 %.", "cifras": {} },
    { "id": "top_regular", "texto": "…" }, { "id": "correlacion_saber", "texto": "…" }, { "id": "sexo", "texto": "…" }
  ]
}
```

Los textos de `hallazgos` se arman con plantillas a partir de las cifras calculadas; ningún modelo de IA escribe números.

### `/api/comunas`

Una fila por comuna (mismos campos que `comuna_resumen.json` del Paso 2):

```json
{
  "comuna_cod": 1, "comuna_nombre": "Popular", "tipo": "comuna",
  "desertores": 1024, "matricula": 27832, "desertores_adultos_clei": 160, "matricula_adultos_clei": 1870,
  "tasa_desercion_total_pct": 3.68, "tasa_desercion_regular_pct": 3.33, "tasa_desercion_clei_pct": 8.56,
  "pct_matricula_clei": 6.72, "saber_global": 255.35, "saber_estudiantes": 1060
}
```

Para el mapa usen `tasa_desercion_regular_pct` como color principal (la total engaña en La Candelaria por los adultos CLEI). `saber_estudiantes` dice cuántos estudiantes sustentan el promedio: en corregimientos es poco (Santa Elena 57), conviene mostrarlo.

Ejemplo de ranking: `/api/comunas?tipo=comuna&orden=tasa_desercion_regular_pct&limite=5`.

### `/api/comunas/:codigo`

```json
{
  "resumen": { "…fila de /api/comunas…": "" },
  "por_grado":  [{ "clave": "6", "etiqueta": "6.º", "nivel": "secundaria", "matricula": 0, "desertores": 0, "tasa_desercion_pct": 0, "suprimido": false }],
  "por_nivel":  [{ "clave": "primaria", "etiqueta": "Primaria", "…": "" }],
  "por_sexo":   [{ "clave": "hombres", "…": "" }],
  "por_sector": [{ "clave": "oficial", "…": "" }],
  "saber11":        [{ "periodo": "2017-2", "estudiantes": 1865, "puntaje_global": 275.73, "puntaje_lectura": 58.42, "…": "" }],
  "saber11_ciudad": [{ "periodo": "2017-2", "puntaje_global": 271.98, "…": "" }]
}
```

`saber11_ciudad` sirve para dibujar la línea de referencia de Medellín junto a la de la comuna.

### `/api/comunas/:codigo/establecimientos`

```json
{
  "codigo_dane": 305001020094, "establecimiento": "col emaus", "sector": "cobertura contratada",
  "matricula": 1226, "desertores": 0, "tasa_desercion_pct": 0, "suprimido": false,
  "saber_global_2017": 272, "saber_publicados_2017": 101, "saber_pocos_presentes": false
}
```

`tasa_desercion_pct` es `null` si el colegio tiene menos de 30 matriculados o si el conteo está oculto. `saber_*` es `null` si el colegio no aparece en Saber 11 de 2017-2.

### `/api/desercion`

Filas `{ clave, etiqueta, nivel?, matricula, desertores, tasa_desercion_pct, suprimido }`.

- Deserción por grado sin adultos (el hallazgo de 6.º): `/api/desercion?por=grado&clei=no`
- Por grado en una comuna y sexo: `/api/desercion?por=grado&comuna=8&sexo=hombres`
- Por sector: `/api/desercion?por=sector` (valores: `oficial`, `no oficial`, `cobertura contratada`, `regimen especial`)

### `/api/saber11`

Filas por periodo `{ periodo, anio, semestre, establecimientos, estudiantes, puntaje_global, puntaje_lectura, puntaje_matematicas, puntaje_sociales, puntaje_naturales, puntaje_ingles }`. Promedios ponderados por estudiantes publicados. Por defecto solo calendario A (semestre 2): 2014-2 a 2018-2.

### `/api/correlacion`

```json
{
  "unidades": 21,
  "pearson_desercion_regular_vs_saber": -0.74,
  "spearman_desercion_regular_vs_saber": -0.63,
  "pearson_desercion_total_vs_saber": -0.49,
  "puntos": [{ "comuna_cod": 1, "comuna_nombre": "Popular", "tipo": "comuna", "tasa_desercion_regular_pct": 3.33, "saber_global": 255.35, "saber_estudiantes": 1060 }],
  "advertencia": "Correlación entre unidades geográficas (comunas y corregimientos), no entre estudiantes. No prueba causalidad…"
}
```

Muestren `advertencia` cerca del gráfico.

## Cómo consumirlo desde Front

En un componente de servidor pueden llamar directamente a las funciones (sin HTTP):

```tsx
import { obtenerDatos } from "@/lib/datos";
import { resumenComunas } from "@/lib/indicadores";

export default async function Mapa() {
  const { datos, fuentes } = await obtenerDatos();
  const comunas = resumenComunas(datos);
  // …
}
```

En un componente de cliente (`"use client"`), usen `fetch`:

```tsx
const r = await fetch("/api/desercion?por=grado&clei=no");
const { datos, meta } = await r.json();
```

Los tipos de cada respuesta están exportados en `lib/indicadores.ts` (`FilaComuna`, `FilaDesagregada`, …): `import type { FilaComuna } from "@/lib/indicadores"`.
