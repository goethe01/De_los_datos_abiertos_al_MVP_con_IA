# ESPECIFICACIÓN DE DATOS
## EDUFOCO Medellín

**Proyecto:** De los datos abiertos al MVP con IA  
**Institución:** Universidad Nacional de Colombia — Sede Medellín  
**Producto:** EDUFOCO Medellín  
**Versión:** 1.0  
**Estado:** Especificación preliminar pendiente de validación de los archivos originales.

---

# 1. Propósito del documento

Este documento define la información que necesita EDUFOCO Medellín para alimentar sus visualizaciones, indicadores y filtros.

Su objetivo es establecer los datos requeridos por cada funcionalidad, las operaciones necesarias para procesarlos y la información que deberá estar disponible para el frontend.

Los nombres de campos utilizados en este documento son nombres conceptuales. El integrante encargado de los datos deberá relacionarlos con los nombres reales de las columnas de los archivos originales.

# 2. Fuentes de información

El producto utilizará dos conjuntos de datos principales.

## 2.1. Datos de deserción educativa

**Periodo:** 2017.

Información reportada por el integrante encargado de los datos:
- 1.134 registros.
- 567 establecimientos educativos.

Esta fuente constituye la base para analizar la distribución de la deserción educativa por territorio, grado y sector.

## 2.2. Datos de resultados Saber 11

**Periodos disponibles reportados:** 2014-2 a 2018-2.

Información reportada:
- 1.660 registros.
- 360 establecimientos educativos.

Para la comparación principal del MVP se utilizará el periodo 2017-2.

## 2.3. Información territorial

La propuesta de Stitch contempla 21 unidades geográficas:
- 16 comunas urbanas.
- 5 corregimientos.

La información territorial deberá permitir asociar los indicadores educativos con la unidad geográfica correspondiente.

**Pendiente de validación:** confirmar que los datos procesados y la cartografía utilizan identificadores territoriales compatibles.

# 3. Información requerida por funcionalidad

## 3.1. Explorador geográfico de deserción

Esta funcionalidad necesita información que permita representar los indicadores de deserción por comuna o corregimiento.

### Campos conceptuales requeridos

| Campo | Descripción | Prioridad |
|---|---|---|
| id_territorio | Identificador de la unidad geográfica | Alta |
| nombre_territorio | Nombre de la comuna o corregimiento | Alta |
| tipo_territorio | Comuna o corregimiento | Alta |
| tipo_desercion | Total o regular | Alta |
| tasa_desercion | Porcentaje de deserción | Alta |
| estudiantes_desertores | Cantidad de estudiantes desertores | Alta |
| matricula_total | Matrícula utilizada como denominador | Alta |
| sector_educativo | Sector al que pertenece el establecimiento | Condicional |

### Información que debe mostrar la interfaz

- Tasa general de deserción.
- Total de estudiantes desertores.
- Territorio con mayor tasa de deserción.
- Tasa de deserción del territorio seleccionado.
- Cantidad de estudiantes desertores por territorio.
- Matrícula total, cuando esté disponible.

### Procesamiento requerido

Los indicadores territoriales deberán calcularse a partir de los registros correspondientes a cada territorio.

Cuando se calcule una tasa agregada, deberá utilizarse el numerador y denominador adecuados, en lugar de promediar tasas individuales sin justificación metodológica.

La fórmula general de una tasa de deserción es:

Tasa de deserción = (Estudiantes desertores / Matrícula de referencia) × 100

La definición exacta del numerador y del denominador deberá corresponder a la metodología de la fuente original.

## 3.2. Análisis de deserción por grado

Esta funcionalidad necesita información que permita comparar los indicadores entre grados educativos.

### Campos conceptuales requeridos

| Campo | Descripción | Prioridad |
|---|---|---|
| id_grado | Identificador del grado | Alta |
| nombre_grado | Nombre del grado educativo | Alta |
| nivel_educativo | Nivel al que pertenece el grado | Alta |
| tipo_desercion | Total o regular | Alta |
| tasa_desercion | Porcentaje de deserción | Alta |
| estudiantes_desertores | Cantidad de estudiantes desertores | Alta |
| matricula_total | Matrícula de referencia | Alta |
| sector_educativo | Sector educativo | Condicional |

### Información que debe mostrar la interfaz

- Grado con mayor tasa de deserción.
- Tasa de deserción más alta.
- Número de grados analizados.
- Tasa de deserción de cada grado.
- Número de estudiantes desertores por grado.
- Matrícula total por grado, cuando esté disponible.

### Procesamiento requerido

Los registros deberán agruparse por grado educativo y por los filtros seleccionados.

El sistema deberá identificar el grado con la mayor tasa de deserción dentro del conjunto consultado.

La tabla y el gráfico deberán utilizar los mismos resultados procesados para evitar diferencias entre las cifras presentadas.

## 3.3. Relación entre deserción y Saber 11

Esta funcionalidad necesita información agregada por unidad geográfica que permita comparar las tasas de deserción regular con los resultados promedio de Saber 11.

### Campos conceptuales requeridos

| Campo | Descripción | Prioridad |
|---|---|---|
| id_territorio | Identificador territorial | Alta |
| nombre_territorio | Nombre de la comuna o corregimiento | Alta |
| tasa_desercion_regular | Tasa de deserción regular | Alta |
| puntaje_global_promedio | Puntaje global promedio Saber 11 | Alta |
| registros_saber11 | Cantidad de registros utilizados | Alta |

### Indicadores estadísticos requeridos

- Correlación de Pearson.
- Correlación de Spearman.
- Número de unidades geográficas utilizadas.
- Valores territoriales para el gráfico de dispersión.

### Procesamiento requerido

1. Seleccionar los registros de deserción correspondientes a 2017.
2. Seleccionar los resultados Saber 11 del periodo 2017-2.
3. Agrupar o relacionar los resultados mediante una unidad geográfica compatible.
4. Calcular la tasa de deserción regular por territorio.
5. Calcular el puntaje global promedio de Saber 11 por territorio.
6. Construir una tabla consolidada con ambas variables.
7. Calcular los coeficientes de Pearson y Spearman utilizando las unidades geográficas válidas.
8. Entregar los resultados para construir el gráfico de dispersión.

**Consideración metodológica:** la correlación debe calcularse utilizando las mismas unidades geográficas válidas para ambas variables. Los territorios sin información suficiente no deben recibir valores inventados.

# 4. Datos consolidados necesarios

Para facilitar el trabajo del backend y frontend, se recomienda disponer de tres conjuntos de datos procesados.

## 4.1. Resumen territorial

Archivo sugerido: `comuna_resumen.csv`

Debe contener, como mínimo, los indicadores territoriales disponibles y sus identificadores.

Campos conceptuales:
- id_territorio
- nombre_territorio
- tipo_territorio
- tipo_desercion
- tasa_desercion
- estudiantes_desertores
- matricula_total

## 4.2. Resumen por grado

Archivo sugerido: `grado_resumen.csv`

Campos conceptuales:
- id_grado
- nombre_grado
- nivel_educativo
- tipo_desercion
- tasa_desercion
- estudiantes_desertores
- matricula_total
- sector_educativo, si está disponible.

## 4.3. Comparación territorial con Saber 11

Archivo sugerido: `saber11_desercion.csv`

Campos conceptuales:
- id_territorio
- nombre_territorio
- tasa_desercion_regular
- puntaje_global_promedio
- registros_saber11

Estos nombres son propuestas de organización. El equipo puede utilizar otros formatos o nombres siempre que se conserve la información necesaria.

# 5. Reglas de procesamiento y validación

El procesamiento de los datos deberá cumplir las siguientes condiciones:

1. Conservar la procedencia de los registros y los periodos de referencia.
2. Diferenciar la deserción total de la deserción regular.
3. Evitar duplicar registros durante las agrupaciones.
4. Verificar que las tasas calculadas correspondan a sus numeradores y denominadores.
5. Utilizar identificadores territoriales consistentes entre las fuentes.
6. No calcular correlaciones con datos faltantes o unidades incompatibles.
7. Informar el tamaño de muestra utilizado en los cálculos estadísticos.
8. Evitar presentar promedios simples cuando corresponda utilizar promedios ponderados.
9. Mantener separados los datos originales y los datos procesados.
10. Documentar las transformaciones realizadas.

# 6. Información que debe recibir el frontend

El frontend no debería tener que reconstruir los cálculos estadísticos a partir de los registros originales.

El backend deberá proporcionar los indicadores y resultados procesados mediante una estructura organizada.

Como propuesta inicial, se contemplan los siguientes servicios:

| Servicio sugerido | Información |
|---|---|
| GET /api/resumen | Indicadores generales de la plataforma. |
| GET /api/comunas | Indicadores de deserción por territorio. |
| GET /api/grados | Indicadores de deserción por grado. |
| GET /api/saber11 | Comparación territorial y coeficientes estadísticos. |

Los nombres y parámetros definitivos de los servicios deberán acordarse con el integrante de backend.

# 7. Validación de resultados

Antes de conectar los datos con la interfaz, se deberán verificar los siguientes resultados reportados por el integrante encargado de los datos:

- Deserción regular más alta por territorio: Villa Hermosa, 3,75 %.
- Deserción regular más alta por grado: grado 6, 4,67 %.
- Deserción total reportada en La Candelaria: 5,82 %.
- Correlación de Pearson: -0,74.
- Correlación de Spearman: -0,63.
- Unidades geográficas: 21.

Estos valores son referencias de validación reportadas por el equipo, no valores que deban introducirse manualmente en la aplicación.

El integrante encargado de los datos deberá confirmar que los resultados corresponden a las mismas definiciones, filtros y periodos utilizados en la implementación.

# 8. Pendientes de validación

Antes de considerar terminada la integración, el equipo deberá confirmar:

- Los nombres reales de las columnas de cada fuente.
- La definición exacta de las tasas de deserción.
- La disponibilidad de matrícula y número de desertores por grado y territorio.
- La disponibilidad de filtros por sector educativo.
- La correspondencia entre los identificadores territoriales.
- La disponibilidad de cartografía compatible con las 21 unidades geográficas.
- El método de cálculo de los promedios de Saber 11.
- El tratamiento de territorios sin información.
- Los archivos finales que consumirá el backend.

# 9. Resultado esperado

Disponer de una estructura de datos procesada, documentada y verificable que permita alimentar las tres funcionalidades principales de EDUFOCO Medellín.

La información deberá conservar su trazabilidad, respetar los periodos de referencia y garantizar que los resultados mostrados en las visualizaciones correspondan a los cálculos realizados sobre las fuentes originales.