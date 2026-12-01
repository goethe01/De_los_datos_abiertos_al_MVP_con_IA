# EDUFOCO Medellín

Plataforma web para explorar la deserción educativa de Medellín en 2017 por comuna, grado y sector, y su relación con los resultados de Saber 11 de 2017-2.

> ¿Cómo se distribuyó la deserción educativa en Medellín durante 2017 según la comuna, el grado y el sector educativo, y qué relación se observa entre las tasas de deserción por comuna y los resultados de Saber 11 de 2017-2?

<!-- Front / Producto: completen aquí la URL pública, capturas y el enlace al video. -->

## Fuentes y licencias

| Conjunto | URL | Licencia | Periodicidad declarada | Última actualización | Cobertura real | Fecha de corte |
|---|---|---|---|---|---|---|
| Deserción educativa | https://medata.app.medellin.gov.co/dataset/1-011-08-000065 | CC BY 4.0 | Anual | 10 de agosto de 2021 | 2017 | 26 de noviembre de 2026 |
| Histórico resultados Pruebas Saber 11 | https://medata.app.medellin.gov.co/dataset/1-011-08-000069 | CC BY 4.0 | Irregular | 10 de agosto de 2021 | 2014-2 a 2018-2 | 26 de noviembre de 2026 |

Las fichas declaran «Cobertura temporal: 31 de diciembre de 2019», pero los datos llegan hasta 2017 (deserción) y 2018-2 (Saber 11). El conjunto de deserción se declara anual y lleva más de 5 años sin actualizarse.

**Atribución:** «Deserción educativa» e «Histórico resultados Pruebas Saber 11», Secretaría de Educación – Alcaldía de Medellín (MEData), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Los datos fueron limpiados y agregados por comuna por nuestro equipo; el procesamiento está en `pipeline/limpiar_datos.py` y en `lib/`.

> La Alcaldía de Medellín no será responsable por la utilización, tratamiento, transformación de los datos, ni tampoco, sobre cualquier tipo de responsabilidad legal o económica sobre el uso directo o indirecto que se realice sobre estos datos.

## Cómo correrlo

```bash
npm install
cp .env.example .env.local   # opcional: MEData no necesita llave
npm run dev                  # http://localhost:3000
npm test                     # 42 pruebas, incluida la paridad con Python
```

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Compila para producción (lo mismo que hace Vercel) |
| `npm run respaldo -- <carpeta_csv> 2026-11-26` | Regenera `data/respaldo/*.json` desde los CSV descargados de MEData |
| `npm run verificar-medata -- https://su-app.vercel.app` | Revisa si la app desplegada usa MEData en vivo o el respaldo, y prueba cada endpoint |

Para desplegar: importen el repositorio en Vercel. No hay variables de entorno obligatorias.

## Backend

**Cómo fluye el dato:**

```
MEData (API datastore/sql) ──► lib/medata.ts ──► lib/normalizar.ts ──► lib/indicadores.ts ──► app/api/* ──► Front
   │ timeout 8 s, validación          │ caché 10 min (lib/cache.ts + CDN de Vercel)
   └── si falla ──► data/respaldo/*.json (copia del 26/11/2026)
```

- **Conexión:** los route handlers consultan MEData desde el servidor (`/api/1/datastore/sql`, el mismo endpoint de la vista previa de cada ficha), paginando de a 1.000 registros.
- **Validación:** se acepta la respuesta solo si llegan todas las filas, sin repetidos, con las columnas esperadas y con los controles de `limpiar_datos.py` (ningún grado con más desertores que matriculados, `ponderado_global = publicados × puntaje_global`).
- **Caché de 10 minutos** en tres capas: memoria del servidor (una sola consulta aunque lleguen muchas peticiones a la vez), caché de datos de Next (`revalidate: 600`) y CDN de Vercel (`Cache-Control: s-maxage=600`).
- **Respaldo en JSON:** si MEData no responde en 8 s, responde con error o el dato no pasa la validación, la app usa `data/respaldo/` y lo informa en `meta.fuentes` y en `/api/salud`.
- **Limpieza en vivo:** la API de MEData devuelve todo como texto, llama `ao` a la columna `año` y trae nombres con tildes dañadas («instituciÃ³n»); `lib/normalizar.ts` lo corrige.
- **Privacidad:** conteos de desertores de 1 a 4 se ocultan en desagregaciones por colegio, grado, sexo o sector dentro de una comuna.
- **Supabase:** no se usa. El MVP no guarda histórico, usuarios ni reportes; todo se calcula desde datos públicos. Si en la versión 2 se agregan reportes ciudadanos, se configura con RLS en todas las tablas.

**Un endpoint por pantalla** (detalle y ejemplos en [`docs/API.md`](docs/API.md)):

| Pantalla | Endpoint | Filtros |
|---|---|---|
| Inicio | `/api/resumen` | — |
| Deserción educativa | `/api/territorios` | tipo (total/regular), sector, sexo, territorio seleccionado |
| Análisis por grado | `/api/grados` | tipo, sector, comuna, sexo |
| Relación con Saber 11 | `/api/correlacion` | — |
| Acerca del proyecto | `/api/fuentes` | — |

**Verificación:** `tests/edufoco.test.ts` comprueba los valores de validación de la especificación de datos (Villa Hermosa 3,75 %, 6.º 4,67 %, La Candelaria 5,82 %, Pearson -0,74, Spearman -0,63, 21 unidades) y los criterios de aceptación de RF-01 a RF-03. `tests/paridad-python.test.ts` comprueba que las 21 comunas, campo por campo, y todas las cifras de `perfil_calidad.json` salen idénticas a las de `limpiar_datos.py`. `tests/fuente.test.ts` simula MEData en vivo, caída, respuesta incompleta y páginas repetidas.

## Cómo usamos la IA

<!-- Completen con lo de todo el equipo. Parte del backend: -->

- El backend se construyó con un agente de IA siguiendo `AGENTS.md`: primero un plan, luego el código, luego pruebas.
- Las cifras de la app no las genera ningún modelo: salen de funciones en `lib/indicadores.ts`, verificadas contra el script de Python del Paso 2 (`pipeline/limpiar_datos.py`).
- La forma real de la API de MEData (columnas, valores vacíos, tildes dañadas, tamaño de página) se verificó consultándola directamente antes de escribir el cliente.

## Límites

- Las tasas con menos de 500 matriculados se marcan como muestra pequeña. Ejemplo: en cobertura contratada, prejardín tiene 10,81 % pero sobre solo 111 matriculados.
- Es una correlación entre 21 unidades geográficas, no entre estudiantes. No prueba causalidad.
- Deserción es solo 2017; se compara con Saber 11 calendario A 2017-2.
- Los corregimientos tienen pocos estudiantes en Saber 11 (Santa Elena: 57; Palmitas: 58).
- Los datos son de 2017-2018.
