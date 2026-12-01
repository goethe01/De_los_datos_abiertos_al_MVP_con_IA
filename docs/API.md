# API del backend de EDUFOCO Medellín · guía para Frontend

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

## Qué endpoint usa cada pantalla

| Pantalla (FLUJO_DE_USUARIO.md) | Endpoint | Nombre sugerido en ESPECIFICACIÓN DE DATOS |
|---|---|---|
| Inicio | `/api/resumen` | `/api/resumen` |
| Deserción educativa (RF-01) | `/api/territorios` | `/api/comunas` |
| Análisis por grado (RF-02) | `/api/grados` | `/api/grados` |
| Relación con Saber 11 (RF-03) | `/api/correlacion` | `/api/saber11` |
| Acerca del proyecto (RF-05) | `/api/fuentes` | — |

Los nombres de la especificación eran sugerencias para acordar con backend. `/api/comunas` y `/api/saber11` siguen existiendo con el contenido descrito más abajo (resumen por comuna y evolución de puntajes por año), así que usen la columna «Endpoint».

**Botón «Restablecer» (RF-06):** basta con volver a llamar el endpoint sin parámetros. Los valores por defecto son `tipo=regular`, sin sector, sin sexo y sin territorio seleccionado.

**Estados de la interfaz:** *carga* mientras llega la respuesta; *error* si el estado HTTP no es 200 (mostrar `error.mensaje`); *sin resultados* si `datos.sin_resultados` es `true`; *datos de respaldo* si algún `meta.fuentes[].origen` es `respaldo`.

## Endpoints

| Endpoint | Para qué pantalla | Parámetros |
|---|---|---|
| `/api/territorios` | Deserción educativa: mapa, tarjetas y territorio seleccionado | `tipo=regular\|total`, `sector`, `sexo`, `comuna` (seleccionado) |
| `/api/grados` | Análisis por grado: tarjetas, barras, tabla y hallazgos | `tipo=regular\|total`, `sector`, `comuna`, `sexo` |
| `/api/resumen` | Portada: cifras de la ciudad y hallazgos | — |
| `/api/comunas` | Mapa y ranking | `tipo=comuna\|corregimiento\|todos`, `orden=<campo>`, `dir=asc\|desc`, `limite=1..21` |
| `/api/comunas/:codigo` | Detalle de una comuna | — |
| `/api/comunas/:codigo/establecimientos` | Tabla de colegios de la comuna | — |
| `/api/desercion` | Gráficos libres | `por=grado\|nivel\|sexo\|sector\|comuna` (obligatorio), `comuna`, `sexo=hombres\|mujeres`, `sector`, `tipo=total\|regular` |
| `/api/saber11` | Línea de tiempo de puntajes | `comuna`, `calendario=a\|todos`, `prestacion=oficial\|privado\|contratacion` |
| `/api/correlacion` | Gráfico de dispersión deserción vs. Saber 11 | — |
| `/api/fuentes` | Pie de página «Fuentes y licencias» | — |
| `/api/salud` | Diagnóstico (no lo usa la interfaz) | — |

Códigos de comuna: 1 Popular, 2 Santa Cruz, 3 Manrique, 4 Aranjuez, 5 Castilla, 6 Doce de Octubre, 7 Robledo, 8 Villa Hermosa, 9 Buenos Aires, 10 La Candelaria, 11 Laureles-Estadio, 12 La América, 13 San Javier, 14 El Poblado, 15 Guayabal, 16 Belén. Corregimientos: 50 San Sebastián de Palmitas, 60 San Cristóbal, 70 Altavista, 80 San Antonio de Prado, 90 Santa Elena.

### Filtros comunes

- `tipo`: `regular` (por defecto) excluye la educación de adultos (CLEI); `total` la incluye. Es el filtro «Tipo de deserción».
- `sector`: `oficial`, `no oficial`, `cobertura contratada` o `regimen especial` (sin tilde). Escríbanlo con espacio codificado: `sector=no%20oficial`.
- Valores no válidos devuelven 400 con un mensaje que lista las opciones.

### `/api/territorios` — Deserción educativa

```json
{
  "filtros": { "tipo": "regular", "sector": null, "sexo": null, "comuna": 10 },
  "tarjetas": {
    "tasa_general_pct": 2.45, "desertores": 10126, "matricula": 413335,
    "territorio_mayor_tasa": { "comuna_cod": 8, "comuna_nombre": "Villa Hermosa", "tasa_desercion_pct": 3.75, "muestra_pequena": false }
  },
  "seleccionado": {
    "comuna_cod": 10, "comuna_nombre": "La Candelaria", "tipo_territorio": "comuna", "tipo_desercion": "regular",
    "desertores": 413, "matricula": 16604, "tasa_desercion_pct": 2.49,
    "tasa_desercion_total_pct": 5.82, "tasa_desercion_regular_pct": 2.49,
    "suprimido": false, "sin_datos": false, "muestra_pequena": false
  },
  "territorios": [ "… las 21 unidades, con la misma forma que «seleccionado» …" ],
  "sin_resultados": false
}
```

- `territorios` trae **siempre las 21 unidades**. Si el filtro deja una sin matrícula, viene con `sin_datos: true` y tasa `null`: píntenla en gris con la leyenda «Sin información».
- `tasa_desercion_pct` es la del tipo elegido; además vienen `tasa_desercion_total_pct` y `tasa_desercion_regular_pct` para la comparación total vs. regular.
- `comuna` solo llena `seleccionado`; no cambia el mapa ni las tarjetas.
- `muestra_pequena: true` (menos de 500 matriculados) → muestren un aviso junto a la cifra.
- La tasa general es desertores ÷ matrícula de la ciudad, no el promedio de las 21 tasas.

### `/api/grados` — Análisis por grado

```json
{
  "filtros": { "tipo": "regular", "sector": null, "comuna": null, "sexo": null },
  "tarjetas": {
    "grado_mayor_desercion": { "clave": "6", "etiqueta": "6.º", "nivel": "secundaria", "muestra_pequena": false },
    "tasa_mas_alta_pct": 4.67,
    "grados_analizados": 17
  },
  "grado_mayor_muestra_suficiente": { "clave": "6", "etiqueta": "6.º", "tasa_desercion_pct": 4.67 },
  "grados": [
    { "clave": "6", "etiqueta": "6.º", "nivel": "secundaria", "nivel_etiqueta": "Secundaria", "matricula": 44071, "desertores": 2057,
      "tasa_desercion_pct": 4.67, "suprimido": false, "sin_datos": false, "muestra_pequena": false }
  ],
  "por_nivel": [{ "clave": "primaria", "etiqueta": "Primaria", "tasa_desercion_pct": 1.93, "…": "" }],
  "hallazgos": [
    "6.º tiene la tasa de deserción más alta del conjunto consultado: 4,67 % (2057 de 44.071 matriculados).",
    "Por nivel: primaria 1,93 %, secundaria 3,4 % y media 1,8 %.",
    "El paso de primaria a secundaria marca un salto: de 1,7 % en 5.º a 4,67 % en 6.º."
  ],
  "sin_resultados": false
}
```

- Usen `grados` para **el gráfico y la tabla a la vez**: así nunca muestran cifras distintas (RNF-04).
- `tipo=regular` devuelve 17 grados (prejardín a 13.º); `tipo=total` agrega CLEI 1 a 6 (23 grados).
- `sin_datos: true` = el grado no tiene matrícula con ese filtro (por ejemplo 12.º y 13.º en colegios no oficiales). Muéstrenlo como «Sin información», no como 0 %.
- El grado destacado es el mayor del conjunto filtrado, como pide RF-02. Si tiene `muestra_pequena: true`, muestren el aviso y usen `grado_mayor_muestra_suficiente` como dato de contexto. Ejemplo real: con `sector=cobertura contratada` el mayor es prejardín (10,81 %, solo 111 matriculados); entre grados con muestra suficiente, 6.º (2,84 %).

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

### `/api/correlacion` — Relación con Saber 11

```json
{
  "periodo_desercion": "2017",
  "periodo_saber11": "2017-2",
  "unidades": 21,
  "pearson_desercion_regular_vs_saber": -0.74,
  "spearman_desercion_regular_vs_saber": -0.63,
  "pearson_desercion_total_vs_saber": -0.49,
  "linea_tendencia": {
    "pendiente": -15.0538, "intercepto": 303.3346,
    "desde": { "x": 0.38, "y": 297.61 }, "hasta": { "x": 3.75, "y": 246.88 }
  },
  "puntos": [{
    "comuna_cod": 8, "comuna_nombre": "Villa Hermosa", "tipo": "comuna",
    "tasa_desercion_regular_pct": 3.75, "saber_global": 250.77,
    "saber_estudiantes": 1028, "saber_registros": 17,
    "puesto_desercion": 1, "puesto_saber": 19
  }],
  "como_interpretar": ["Cada punto es una comuna o corregimiento…", "Pearson (-0,74) mide…", "…", "…"],
  "advertencia": "Correlación entre unidades geográficas (comunas y corregimientos), no entre estudiantes. No prueba causalidad…"
}
```

- Para la **línea de tendencia**, dibujen un segmento de `desde` a `hasta`; ya viene calculada.
- `saber_estudiantes` = estudiantes con resultado publicado que sustentan el promedio; `saber_registros` = colegios (filas de Saber 11) usados. Muestren ambos al seleccionar un punto.
- `puesto_desercion` y `puesto_saber` dan la posición relativa (1 = la más alta de las 21).
- `como_interpretar` es el texto de la sección «¿Cómo interpretar este gráfico?». Muestren `advertencia` cerca del gráfico.

### `/api/fuentes` — Acerca del proyecto

Trae `datos` (fichas de los dos conjuntos con URL, licencia y fechas), `periodos`, `indicadores` (cómo se calcula cada uno), `limitaciones`, `descargo` y `atribucion`. Con eso se arma la sección completa sin escribir cifras a mano.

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
