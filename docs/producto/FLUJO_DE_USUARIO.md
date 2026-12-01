# FLUJO DE USUARIO
## EDUFOCO Medellín

**Proyecto:** De los datos abiertos al MVP con IA  
**Institución:** Universidad Nacional de Colombia — Sede Medellín  
**Producto:** EDUFOCO Medellín  
**Versión:** 1.0  
**Estado:** Propuesta para implementación del MVP

---

# 1. Propósito

Este documento describe los recorridos que puede realizar un usuario dentro de EDUFOCO Medellín y las interacciones disponibles en cada sección de la plataforma.

Su objetivo es orientar el desarrollo de la interfaz y garantizar que la navegación sea clara, consistente e intuitiva.

# 2. Estructura de navegación

La plataforma contará con un menú principal que permitirá acceder a cinco secciones:

1. Inicio.
2. Deserción educativa.
3. Análisis por grado.
4. Relación con Saber 11.
5. Acerca del proyecto.

Las tres secciones centrales corresponden a las funcionalidades principales del MVP.

El menú deberá permanecer disponible durante la navegación, permitiendo cambiar de sección sin tener que regresar a la página de inicio.

# 3. Flujo general de navegación

El recorrido principal del usuario será:

1. Ingresar a EDUFOCO Medellín.
2. Visualizar la página de inicio y conocer el propósito de la plataforma.
3. Seleccionar una de las tres funcionalidades principales.
4. Consultar los indicadores y visualizaciones disponibles.
5. Aplicar filtros o seleccionar elementos de los gráficos.
6. Examinar los resultados presentados.
7. Cambiar de funcionalidad o consultar la información metodológica.
8. Finalizar la consulta.

# 4. Flujo 1: Exploración geográfica de la deserción

## Objetivo

Permitir que el usuario explore cómo se distribuyó la deserción educativa en Medellín durante 2017, identificando diferencias entre comunas y corregimientos.

## Recorrido del usuario

**Paso 1. Acceso**

El usuario selecciona la opción "Deserción educativa" en el menú lateral.

**Paso 2. Visualización inicial**

El sistema presenta:
- Tasa general de deserción.
- Total de estudiantes desertores.
- Territorio con mayor tasa de deserción.
- Mapa coroplético de Medellín.
- Filtros de consulta.

**Paso 3. Selección de territorio**

El usuario puede seleccionar una comuna o corregimiento directamente en el mapa o utilizar el selector de territorios.

**Paso 4. Consulta de indicadores**

El sistema actualiza la tarjeta lateral con la información del territorio seleccionado:
- Nombre del territorio.
- Tasa de deserción.
- Número de estudiantes desertores.
- Matrícula total, cuando esté disponible.
- Tipo de deserción consultado.

**Paso 5. Aplicación de filtros**

El usuario puede modificar:
- Comuna o corregimiento.
- Tipo de deserción.
- Sector educativo, cuando esté disponible.

El sistema actualiza los indicadores y la información territorial según los filtros aplicados.

**Paso 6. Restablecimiento**

Si el usuario selecciona "Restablecer", el sistema recupera los valores iniciales de consulta.

**Paso 7. Continuación**

El usuario puede seleccionar otra sección desde el menú lateral.

## Resultado esperado

El usuario puede identificar y comparar los indicadores de deserción entre las diferentes unidades geográficas disponibles.

# 5. Flujo 2: Análisis de deserción por grado

## Objetivo

Permitir que el usuario identifique los grados educativos que presentan mayores tasas de deserción y compare sus indicadores.

## Recorrido del usuario

**Paso 1. Acceso**

El usuario selecciona "Análisis por grado" en el menú lateral.

**Paso 2. Visualización inicial**

El sistema presenta:
- Grado con mayor deserción.
- Tasa de deserción más alta.
- Número de grados analizados.
- Gráfico de barras por grado.
- Hallazgos principales.
- Tabla con información detallada.

**Paso 3. Exploración del gráfico**

El usuario observa las barras correspondientes a los grados educativos.

Puede consultar información adicional mediante los elementos interactivos del gráfico, cuando estén implementados.

**Paso 4. Aplicación de filtros**

El usuario puede seleccionar:
- Sector educativo, cuando esté disponible.
- Tipo de deserción.

**Paso 5. Actualización de resultados**

El sistema actualiza de manera coherente:
- Las tarjetas estadísticas.
- El gráfico de barras.
- Los hallazgos principales.
- La tabla de resultados.

El grado destacado debe corresponder al mayor indicador dentro de los resultados filtrados.

**Paso 6. Consulta de la tabla**

El usuario puede examinar los valores de cada grado, incluyendo:
- Nombre del grado.
- Nivel educativo.
- Tasa de deserción.
- Número de estudiantes desertores, cuando esté disponible.
- Matrícula total, cuando esté disponible.

**Paso 7. Restablecimiento**

El usuario selecciona "Restablecer" para recuperar los filtros iniciales.

**Paso 8. Continuación**

El usuario puede acceder a otra funcionalidad mediante el menú lateral.

## Resultado esperado

El usuario puede identificar los grados con mayores indicadores de deserción y comparar los resultados disponibles.

# 6. Flujo 3: Relación entre deserción y Saber 11

## Objetivo

Permitir que el usuario explore la relación estadística entre las tasas de deserción regular y los resultados promedio de Saber 11 por unidad geográfica.

## Recorrido del usuario

**Paso 1. Acceso**

El usuario selecciona "Relación con Saber 11" en el menú lateral.

**Paso 2. Visualización inicial**

El sistema presenta:
- Periodo de deserción: 2017.
- Periodo Saber 11: 2017-2.
- Coeficiente de correlación de Pearson.
- Coeficiente de correlación de Spearman.
- Número de unidades geográficas analizadas.
- Gráfico de dispersión.

**Paso 3. Exploración del gráfico**

El usuario observa los puntos que representan las unidades geográficas.

El eje horizontal representa la tasa de deserción regular y el eje vertical representa el puntaje global promedio de Saber 11.

**Paso 4. Selección de unidad geográfica**

El usuario selecciona un punto del gráfico o utiliza el selector de área geográfica.

**Paso 5. Consulta de información**

El sistema presenta:
- Nombre del territorio.
- Tasa de deserción regular.
- Puntaje global promedio de Saber 11.
- Número de registros Saber 11 utilizados, cuando esté disponible.

**Paso 6. Interpretación**

El usuario consulta la sección "¿Cómo interpretar este gráfico?", donde se explica el significado de los coeficientes y la diferencia entre asociación estadística y causalidad.

**Paso 7. Restablecimiento**

El usuario puede restablecer la selección geográfica y volver a la visualización general.

**Paso 8. Continuación**

El usuario puede regresar a otra sección mediante el menú lateral.

## Resultado esperado

El usuario puede observar la asociación estadística entre ambas variables y consultar los valores correspondientes a cada unidad geográfica.

# 7. Flujo 4: Consulta de información del proyecto

## Objetivo

Permitir que los usuarios conozcan el propósito de EDUFOCO Medellín y comprendan el origen y las limitaciones de la información utilizada.

## Recorrido del usuario

1. El usuario selecciona "Acerca del proyecto".
2. El sistema presenta una descripción general de la plataforma.
3. El usuario puede consultar el objetivo del proyecto.
4. Se presentan las fuentes de información utilizadas.
5. Se explican los periodos analizados.
6. Se describen las consideraciones metodológicas y las limitaciones del análisis.

## Resultado esperado

El usuario comprende el contexto del proyecto, las fuentes utilizadas y el alcance de los resultados presentados.

# 8. Comportamiento general de los filtros

Los filtros deben mantener un comportamiento consistente en las diferentes secciones.

| Acción del usuario | Respuesta del sistema |
|---|---|
| Seleccionar una opción | Actualizar los resultados relacionados. |
| Cambiar un filtro | Consultar los datos correspondientes a la nueva selección. |
| Seleccionar un territorio | Mostrar los indicadores de ese territorio. |
| Restablecer filtros | Recuperar los valores iniciales. |
| No encontrar información | Mostrar un mensaje indicando que no hay datos disponibles. |

Los filtros deben evitar combinaciones que generen resultados incorrectos o inconsistentes.

# 9. Estados de la interfaz

La aplicación debe contemplar los siguientes estados:

**Estado de carga:** se muestra mientras se recuperan o procesan los datos necesarios para una visualización.

**Estado sin resultados:** aparece cuando los filtros seleccionados no tienen registros disponibles.

**Estado de error:** informa al usuario cuando ocurre un problema al consultar la información.

**Estado normal:** presenta las visualizaciones y los indicadores disponibles.

**Estado de selección:** identifica visualmente el territorio, grado o punto seleccionado por el usuario.

# 10. Consideraciones de experiencia de usuario

- Mantener el menú principal visible durante la navegación.
- Identificar claramente la sección activa.
- Utilizar etiquetas comprensibles en los filtros.
- Mostrar las unidades de medida de los indicadores.
- Diferenciar visualmente los datos ilustrativos de los datos verificados.
- Evitar que una selección de filtro modifique información que no le corresponde.
- Mantener una presentación consistente en las tres funcionalidades.
- Facilitar el acceso a las fuentes y explicaciones metodológicas.

# 11. Resultado esperado

EDUFOCO Medellín debe ofrecer una experiencia de navegación clara que permita explorar los indicadores educativos mediante tres funcionalidades principales.

El usuario debe poder pasar de una consulta general a una exploración específica, comprender los resultados presentados y reconocer las limitaciones de la información utilizada.
