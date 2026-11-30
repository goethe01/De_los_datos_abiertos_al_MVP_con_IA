# Paso 1 y Paso 2 · Deserción escolar y Saber 11 en Medellín

## Paso 1 · Encontrar el dato

**Pregunta (una frase):**
¿En qué comunas de Medellín se pierden más estudiantes del colegio, en qué grado ocurre, y se relaciona con los resultados en Saber 11?

**Fuentes**

| Conjunto | Archivo | Cobertura real en el archivo | Fecha de corte |
|---|---|---|---|
| Deserción educativa | `desercion_educativa.csv` | Solo **2017**. 567 establecimientos, 1.134 filas (1 por establecimiento y sexo) | Completar con la fecha de descarga |
| Histórico resultados Saber 11 | `historico_resultados_pruebas_saber_11.csv` | **2014-2 a 2018-2**. 360 establecimientos, 1.660 filas | Completar con la fecha de descarga |

**Por completar en la ficha de MEData (no pude consultarla desde aquí):**
- [ ] Licencia de cada conjunto. La guía dice que la mayoría de MEData es CC BY-SA 4.0; confírmenlo en cada ficha.
- [ ] Periodicidad declarada y fecha de última actualización.
- [ ] URL exacta de cada conjunto (para el README).

**Advertencia importante:** los dos archivos están **desactualizados** (el más reciente es 2018). Eso no es un problema para la pregunta, pero deben decirlo en el README y en el video: la app muestra el panorama 2017-2018, no el de hoy. Además, es un hallazgo en sí mismo (conecta con el tema "datos sobre los datos").

**Por qué sí sirven:** los dos comparten `codigo_dane` y comuna, así que se pueden cruzar por comuna (21 unidades) y, con límites, por establecimiento.

---

## Paso 2 · Entender y limpiar

### Cómo correrlo
```bash
pip install pandas numpy
python limpiar_datos.py <carpeta_con_los_csv> <carpeta_de_salida>
```
Genera `desercion_limpio.csv`, `saber11_limpio.csv`, `comuna_resumen.csv/.json` y `perfil_calidad.json`. El script tiene verificaciones (`assert`) que fallan si algo no cuadra.

### Qué encontré en el perfil

**Deserción 2017**
- Sin nulos ni duplicados. Mismo número de filas para hombres y mujeres (567 cada uno).
- 14.457 desertores sobre 454.703 matriculados: **3,18 %** en total.
- Las columnas `grado_12` y `grado_13` son casi todo ceros (68 y 52 matriculados en total).
- Los códigos de comuna incluyen 50, 60, 70, 80 y 90: son **corregimientos**, no comunas.
- No hay datos personales; cada fila es un conteo por establecimiento y sexo.

**Saber 11**
- `comuna` trae un espacio inicial (`" popular"`) y está escrita en texto; la deserción usa códigos numéricos. Hay que mapearlas.
- `año_semestre` mezcla año y semestre (`20172`). Los semestres 1 y 3 son muy pocos registros (calendario B u otros); el 2 es el calendario A.
- 4 filas sin `puntaje_global`, 63 sin `matriculados`, 88 con menos de 10 presentes.
- Las columnas `punt_*_med`, `punt_*_sector` y `punt_*_comu` son promedios de referencia **repetidos en cada fila**; en 20143 vienen en 0 (dato faltante, no un cero real).
- `ponderado_global` = `publicados` × `puntaje_global` (lo verifiqué en las 1.656 filas con puntaje). Sirve para calcular promedios ponderados correctos.

**Cruce**
- 337 establecimientos están en ambos archivos; 230 solo en deserción y 23 solo en Saber 11. Por eso el cruce principal es **por comuna**, no por colegio.

### Reglas de limpieza (decídanlas ustedes, el script solo las aplica)

| # | Regla | Por qué |
|---|---|---|
| 1 | Nombres y sectores a minúscula y sin acentos | Evitar duplicados por escritura |
| 2 | Comuna de Saber 11 convertida a código con un diccionario fijo | Poder cruzar con deserción |
| 3 | Deserción y matrícula agrupadas en 5 niveles: preescolar, primaria, secundaria, media y adultos (CLEI) | 28 columnas por grado son ilegibles en una app |
| 4 | Se verifica que los niveles sumen lo mismo que las columnas originales | Detectar errores de agrupación |
| 5 | Tasa **regular** (sin CLEI) además de la tasa total | Ver más abajo: el CLEI distorsiona |
| 6 | Saber 11 por comuna = promedio **ponderado** por estudiantes publicados, solo calendario A 2017 | Un colegio de 900 y uno de 3 estudiantes no pesan igual |
| 7 | Ceros en columnas de referencia pasan a vacío | No son puntajes reales |
| 8 | Conteos de deserción de 1 a 4 se ocultan en `desercion_limpio.csv` | Privacidad por diseño (como en PULSO) |
| 9 | Colegios con menos de 10 presentes marcados con `pocos_presentes` | ICFES no los reporta por poco peso estadístico |

Nota sobre la regla 8: los totales por comuna se calculan **antes** de ocultar, así que son exactos; en el archivo por establecimiento los niveles no siempre suman el total porque se ocultan celdas pequeñas.

### Diccionario de columnas

**`desercion_limpio.csv`**

| Columna | Tipo | Significado |
|---|---|---|
| `anio` | entero | Año (siempre 2017) |
| `codigo_dane` | entero | Código DANE del establecimiento (12 dígitos) |
| `establecimiento_educativo` | texto | Nombre normalizado |
| `sector` | texto | oficial, no oficial, cobertura contratada, régimen especial |
| `comuna_cod`, `comuna_nombre` | entero, texto | Comuna (1-16) o corregimiento (50-90) |
| `sexo` | texto | hombres o mujeres |
| `matricula_<nivel>` | entero | Estudiantes matriculados en ese nivel |
| `desertores_<nivel>` | decimal | Desertores en ese nivel; vacío si era 1 a 4 |
| `matricula_total`, `desertores_total` | entero, decimal | Totales de la fila |
| `tasa_desercion_pct` | decimal | Desertores / matrícula × 100; vacío si matrícula < 30 o total oculto |

**`saber11_limpio.csv`**

| Columna | Tipo | Significado |
|---|---|---|
| `codigo_dane`, `establecimiento` | entero, texto | Identificación |
| `anio`, `semestre`, `calendario` | entero, entero, texto | Derivados de `año_semestre`; semestre 2 = calendario A |
| `comuna_cod`, `comuna_nombre` | entero, texto | Comuna normalizada |
| `prestacion_servicio` | texto | oficial, privado o contratación |
| `matriculados`, `registros`, `presentes`, `publicados` | numérico | Estudiantes en cada etapa de la prueba |
| `pocos_presentes` | booleano | Verdadero si presentaron menos de 10 |
| `puntaje_global` | decimal | Escala 0-500 |
| `puntaje_lectura`, `_matematicas`, `_sociales`, `_naturales`, `_ingles` | decimal | Escala 0-100 por área |

**`comuna_resumen.csv / .json`** (lo que consume la app)

| Columna | Significado |
|---|---|
| `comuna_cod`, `comuna_nombre`, `tipo` | Identificación; `tipo` = comuna o corregimiento |
| `desertores`, `matricula` | Totales 2017 |
| `tasa_desercion_total_pct` | Con adultos CLEI |
| `tasa_desercion_regular_pct` | Sin adultos CLEI (preescolar a 11.º) |
| `tasa_desercion_clei_pct`, `pct_matricula_clei` | Tasa en CLEI y qué parte de la matrícula es CLEI |
| `saber_global`, `saber_estudiantes` | Promedio ponderado 2017-2 y estudiantes que lo sustentan |

---

## Hallazgos para el Paso 3 (todos salen del dato)

1. **El grado 6.º es el punto crítico:** 4,67 % de deserción, casi el doble que cualquier otro grado regular (el siguiente es 7.º con 3,28 %). Coincide con el paso de primaria a bachillerato.
2. **La Candelaria parece la comuna con más deserción (5,82 %), pero es un espejismo:** el 55 % de su matrícula es de adultos CLEI (los CLEI tienen 10,5 % de deserción frente a 2,45 % en la educación regular). Sin CLEI, su tasa es 2,49 %. Este es el tipo de cifra que "nadie conocía" y que justifica mostrar ambas tasas.
3. **Sin CLEI, las comunas con más deserción son Villa Hermosa (3,75 %), Popular (3,33 %) y Doce de Octubre (3,32 %).** Las más bajas: Santa Elena, El Poblado y Laureles-Estadio.
4. **Relación con Saber 11:** a mayor deserción regular, menor puntaje global (correlación −0,74 de Pearson y −0,63 de Spearman sobre 21 unidades). Laureles-Estadio tiene el mejor puntaje (≈313) y Villa Hermosa de los más bajos (≈251).
5. **Hombres desertan más:** 3,55 % frente a 2,81 % en mujeres.
6. **Por sector:** cobertura contratada 5,6 %, oficial 3,3 %, no oficial 1,5 %.

### Límites que deben declarar en el README
- Es una correlación entre **21 unidades geográficas**, no entre estudiantes. No prueba causalidad ni dice que un estudiante que deserta tendría peores resultados.
- Deserción es solo 2017; Saber 11 se compara con 2017-2 (calendario A). Los otros años se pueden mostrar como tendencia, pero no hay deserción de esos años.
- Los corregimientos tienen pocos estudiantes en Saber 11 (Santa Elena: 57; Palmitas: 58). Muestren `saber_estudiantes` o las cifras se ven más firmes de lo que son.
- Los datos son de 2017-2018.

## Checklist del Paso 2
- [x] Diccionario de columnas
- [x] Script que se puede volver a correr (`limpiar_datos.py`)
- [x] Sin datos personales
- [ ] Alguien del equipo lee el script y puede explicarlo (pídanle al agente que lo explique línea por línea)
- [ ] Completar licencia, periodicidad y fecha de corte en el README
