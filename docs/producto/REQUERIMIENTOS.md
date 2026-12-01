# REQUERIMIENTOS DEL PRODUCTO
## EDUFOCO Medellín

**Proyecto:** De los datos abiertos al MVP con IA  
**Institución:** Universidad Nacional de Colombia — Sede Medellín  
**Producto:** EDUFOCO Medellín  
**Versión:** 1.0  
**Estado:** Documento inicial para desarrollo del MVP

---

# 1. Descripción general

EDUFOCO Medellín es una plataforma web interactiva orientada a la visualización y exploración de información relacionada con la deserción educativa en Medellín.

El sistema integra información sobre deserción escolar de 2017 y resultados de las pruebas Saber 11 del periodo 2017-2, permitiendo explorar indicadores por territorio y grado educativo, así como observar posibles relaciones estadísticas entre la deserción y el desempeño académico.

La plataforma presenta la información mediante mapas, gráficos, tarjetas estadísticas, tablas y filtros interactivos.

# 2. Objetivo del producto

Desarrollar una plataforma web que facilite la consulta, visualización e interpretación de los indicadores de deserción educativa de Medellín durante 2017, permitiendo explorar su distribución territorial y por grado, además de analizar su relación con los resultados de Saber 11 de 2017-2.

# 3. Usuarios objetivo

### 3.1. Administradores y responsables del sector educativo
Personas interesadas en identificar territorios y niveles educativos que presentan mayores indicadores de deserción.

### 3.2. Investigadores y analistas
Usuarios que necesitan consultar, comparar e interpretar información educativa mediante indicadores estadísticos y visualizaciones.

### 3.3. Estudiantes y ciudadanos
Personas interesadas en conocer el comportamiento de la deserción educativa en Medellín mediante una interfaz comprensible y accesible.

# 4. Estructura general de la plataforma

La aplicación debe contar con una navegación principal que permita acceder a las siguientes secciones:

1. **Inicio:** presentación del proyecto y resumen de indicadores.
2. **Deserción educativa:** exploración geográfica de la deserción.
3. **Análisis por grado:** comparación de indicadores entre grados educativos.
4. **Relación con Saber 11:** exploración de la asociación estadística entre deserción y resultados académicos.
5. **Acerca del proyecto:** descripción, fuentes de información, metodología y limitaciones.

Las tres funcionalidades principales del MVP son las secciones 2, 3 y 4.

# 5. Requerimientos funcionales

## RF-01. Exploración geográfica de la deserción

**Descripción:** El sistema debe permitir consultar y visualizar los indicadores de deserción educativa según la comuna o corregimiento de Medellín.

**Elementos de interfaz:**
- Mapa coroplético de Medellín.
- Tarjetas de indicadores generales.
- Filtro de comuna o corregimiento.
- Filtro por tipo de deserción.
- Filtro por sector educativo, cuando los datos lo permitan.
- Tarjeta de información del territorio seleccionado.

**Comportamiento esperado:**

1. El usuario ingresa a la sección Deserción educativa.
2. El sistema presenta el mapa con los territorios disponibles.
3. El usuario puede seleccionar una comuna o corregimiento directamente en el mapa o mediante el filtro correspondiente.
4. El sistema actualiza la información del territorio seleccionado.
5. La tarjeta lateral presenta los indicadores disponibles para ese territorio.
6. El usuario puede cambiar el tipo de deserción y consultar los resultados correspondientes.
7. El botón Restablecer devuelve los filtros a sus valores iniciales.

**Información requerida:**
- Nombre del territorio.
- Tipo de territorio (comuna o corregimiento).
- Tasa de deserción.
- Número de estudiantes desertores.
- Matrícula total, cuando esté disponible.
- Tipo de deserción.
- Sector educativo, cuando esté disponible.

**Criterios de aceptación:**
- El mapa representa las unidades geográficas disponibles en los datos.
- Los territorios pueden seleccionarse.
- La tarjeta lateral cambia según el territorio seleccionado.
- Los filtros modifican los indicadores mostrados.
- Los valores coinciden con los datos procesados.
- Los territorios sin información disponible se identifican claramente.

## RF-02. Análisis de deserción por grado

**Descripción:** El sistema debe permitir comparar los indicadores de deserción entre los diferentes grados educativos.

**Elementos de interfaz:**
- Tarjeta con el grado de mayor deserción.
- Tarjeta con la tasa de deserción más alta.
- Tarjeta con el número de grados analizados.
- Gráfico de barras por grado.
- Filtro por sector educativo, cuando esté disponible.
- Filtro por tipo de deserción.
- Sección de hallazgos principales.
- Tabla con el detalle de los indicadores por grado.

**Comportamiento esperado:**

1. El usuario ingresa a la sección Análisis por grado.
2. El sistema presenta los indicadores generales y el gráfico de barras.
3. Cada barra representa un grado educativo.
4. El usuario puede modificar los filtros disponibles.
5. El gráfico, las tarjetas, los hallazgos y la tabla deben actualizarse de acuerdo con los filtros seleccionados.
6. El sistema destaca el grado con la mayor tasa dentro de los resultados consultados.
7. El botón Restablecer devuelve los filtros a sus valores iniciales.

**Información requerida:**
- Grado educativo.
- Nivel educativo.
- Tasa de deserción.
- Número de estudiantes desertores, cuando esté disponible.
- Matrícula total, cuando esté disponible.
- Sector educativo, cuando esté disponible.
- Tipo de deserción.

**Criterios de aceptación:**
- El gráfico representa los grados disponibles.
- Los valores de la tabla coinciden con los del gráfico.
- El grado destacado corresponde al mayor indicador del conjunto filtrado.
- Los filtros actualizan todas las visualizaciones relacionadas.
- La información faltante se representa de forma explícita y no mediante valores inventados.

## RF-03. Análisis de la relación entre deserción y Saber 11

**Descripción:** El sistema debe permitir explorar la relación estadística entre las tasas de deserción regular por territorio y los resultados promedio de Saber 11.

**Elementos de interfaz:**
- Indicador de correlación de Pearson.
- Indicador de correlación de Spearman.
- Número de unidades geográficas analizadas.
- Gráfico de dispersión.
- Línea de tendencia.
- Selector de área geográfica.
- Tarjeta con información del territorio seleccionado.
- Sección explicativa sobre la interpretación del gráfico.
- Identificación de los periodos analizados.

**Comportamiento esperado:**

1. El usuario ingresa a la sección Relación con Saber 11.
2. El sistema muestra los periodos de comparación: deserción 2017 y Saber 11 2017-2.
3. Se presentan los coeficientes estadísticos calculados sobre las unidades geográficas disponibles.
4. El gráfico representa cada unidad geográfica mediante un punto.
5. El eje horizontal representa la tasa de deserción regular.
6. El eje vertical representa el puntaje global promedio de Saber 11.
7. El usuario puede seleccionar un punto para consultar la información de su territorio.
8. El sistema presenta los indicadores correspondientes al territorio seleccionado.

**Información requerida:**
- Nombre de la unidad geográfica.
- Tasa de deserción regular.
- Puntaje global promedio de Saber 11.
- Número de registros de Saber 11.
- Coeficiente de Pearson.
- Coeficiente de Spearman.
- Número de unidades geográficas analizadas.

**Criterios de aceptación:**
- Cada punto representa una unidad geográfica.
- Los ejes muestran las variables correspondientes.
- Los coeficientes se calculan utilizando los datos verificados.
- La selección de un punto muestra los indicadores de su territorio.
- Los periodos de comparación están visibles.
- Se aclara que el análisis utiliza datos agregados geográficamente.
- La interfaz indica que la correlación no demuestra causalidad.

## RF-04. Navegación entre secciones

**Descripción:** El sistema debe permitir desplazarse entre las diferentes secciones de la plataforma mediante un menú de navegación consistente.

**Criterios de aceptación:**
- Todas las secciones principales son accesibles desde el menú.
- La sección activa se identifica visualmente.
- La navegación conserva la identidad visual del sistema.
- Los elementos de navegación funcionan correctamente.

## RF-05. Información metodológica y fuentes

**Descripción:** El sistema debe ofrecer una sección donde los usuarios puedan consultar el propósito del proyecto, las fuentes utilizadas y las limitaciones del análisis.

**Contenido esperado:**
- Descripción del proyecto.
- Objetivo general.
- Fuentes de información.
- Periodos analizados.
- Explicación de los indicadores.
- Consideraciones metodológicas.
- Limitaciones de los datos.

## RF-06. Restablecimiento de filtros

**Descripción:** Las secciones que incluyan filtros deben disponer de una opción para recuperar los valores iniciales de consulta.

**Criterios de aceptación:**
- El botón Restablecer devuelve los filtros a sus valores predeterminados.
- Las tarjetas, gráficos, tablas y mapas recuperan los resultados correspondientes.
- No deben permanecer selecciones anteriores que generen inconsistencias.

# 6. Requerimientos no funcionales

### RNF-01. Usabilidad
La plataforma debe contar con una interfaz intuitiva, organizada y comprensible para usuarios con diferentes niveles de conocimiento técnico.

### RNF-02. Diseño visual
La aplicación debe respetar el sistema de diseño definido para EDUFOCO Medellín, incluyendo colores, tipografías, botones, tarjetas y componentes.

### RNF-03. Diseño adaptable
La interfaz debe poder visualizarse correctamente en computadores y tabletas, adaptando sus componentes al tamaño de pantalla.

### RNF-04. Consistencia de información
Los valores presentados en tarjetas, gráficos y tablas deben corresponder a los mismos datos y criterios de cálculo.

### RNF-05. Transparencia
Los indicadores deben identificar claramente su periodo, unidad de medida y fuente de información cuando corresponda.

### RNF-06. Integridad metodológica
La plataforma no debe presentar asociaciones estadísticas como relaciones causales ni atribuir información agregada a estudiantes individuales.

### RNF-07. Mantenibilidad
La estructura del sistema debe permitir actualizar los datos y modificar las visualizaciones sin reconstruir toda la aplicación.

# 7. Reglas de negocio y consideraciones sobre los datos

1. La información de deserción utilizada en el análisis corresponde a 2017.
2. La comparación principal con Saber 11 corresponde al periodo 2017-2.
3. La relación entre deserción y Saber 11 se calcula utilizando unidades geográficas agregadas.
4. La correlación no representa causalidad.
5. Los valores de las visualizaciones deben proceder de los conjuntos de datos procesados.
6. Los valores ilustrativos del prototipo de Stitch no deben utilizarse como resultados definitivos.
7. La deserción total y la deserción regular deben mantenerse diferenciadas.
8. Los resultados deben considerar la disponibilidad de información y el tamaño de las muestras por territorio.
9. Los datos faltantes no deben reemplazarse por valores inventados.

# 8. Alcance y exclusiones del MVP

**Incluido:**
- Visualización geográfica de la deserción.
- Comparación de deserción por grado.
- Exploración de la relación entre deserción y Saber 11.
- Filtros interactivos.
- Tarjetas estadísticas.
- Gráficos y tablas.
- Información metodológica y fuentes.

**No incluido en el MVP:**
- Chatbot o asistente conversacional.
- Predicción de deserción individual.
- Identificación de estudiantes en riesgo.
- Recomendaciones automatizadas de intervención.
- Análisis causal.
- Integración con sistemas institucionales externos.

La inteligencia artificial se utilizará como apoyo durante el desarrollo del producto. Un asistente de consultas fundamentado en los datos podrá considerarse como una ampliación futura.

# 9. Criterio general de aceptación del MVP

El MVP se considerará funcional cuando un usuario pueda:

1. Ingresar a la plataforma y navegar entre las secciones.
2. Consultar los indicadores de deserción por territorio.
3. Comparar las tasas de deserción por grado.
4. Explorar la relación estadística entre deserción y Saber 11.
5. Utilizar los filtros y consultar información actualizada.
6. Comprender los periodos, fuentes y limitaciones de los datos.

La implementación deberá presentar información verificable y mantener coherencia entre los datos, los cálculos y las visualizaciones.