# AGENTS.md · reglas para el agente de IA

Contexto para cualquier agente (Claude Code, Antigravity, Cursor, Copilot, Gemini CLI) que trabaje en este repositorio. Léanlo junto con los documentos de producto en `docs/producto/`: `BRIEF.md`, `REQUERIMIENTOS.md`, `ESPECIFICACION_DE_DATOS.md` y `FLUJO_DE_USUARIO.md`.

## El proyecto

**EDUFOCO Medellín**: MVP web sobre deserción escolar (2017) y resultados Saber 11 (2014-2018) por comuna de Medellín, con datos abiertos de MEData. Next.js (App Router) + TypeScript, desplegado en Vercel.

## Reglas que no se negocian

1. **Ninguna cifra sale de un modelo de IA.** Todo número que vea el usuario sale de una función en `lib/indicadores.ts` o `lib/estadisticas.ts`, con prueba en `tests/`. Si agregan un asistente, el modelo solo elige qué función llamar; la cifra la devuelve la función.
2. **Las cifras deben coincidir con `pipeline/limpiar_datos.py`.** `tests/paridad-python.test.ts` lo verifica. Si cambian una regla de limpieza, cámbienla en los dos lados y regeneren `tests/fixtures/`.
3. **Privacidad (Ley 1581 de 2012).** No se publican datos personales. Conteos de desertores de 1 a 4 se ocultan (`proteger()`) en cualquier desagregación por debajo del total de comuna.
4. **Las APIs externas solo se llaman desde el servidor** (`lib/medata.ts`, marcado con `server-only`). Nunca desde el navegador.
5. **La app no se cae si MEData se cae.** Toda lectura pasa por `obtenerDatos()` en `lib/datos.ts`, que usa el respaldo de `data/respaldo/` si la fuente falla.
6. **Llaves en variables de entorno**, nunca en el código. Las secretas no llevan el prefijo `NEXT_PUBLIC_`.

## Estructura

```
app/api/*/route.ts     Endpoints (delgados: validan parámetros y llaman a lib/)
lib/config.ts          Fuentes, ids de recursos de MEData, tiempo de caché
lib/medata.ts          Cliente de la API de MEData (datastore/sql, paginado, timeout)
lib/cache.ts           Caché en memoria de 10 minutos
lib/datos.ts           MEData o respaldo -> registros normalizados
lib/normalizar.ts      Limpieza de cada registro (equivale a limpiar_datos.py)
lib/indicadores.ts     Todas las cifras que muestra la app
lib/estadisticas.ts    Tasas, promedios ponderados, Pearson, Spearman, supresión
lib/respuesta.ts       Formato { datos, meta }, Cache-Control, validación de parámetros
data/respaldo/         Copia de MEData en JSON (npm run respaldo)
docs/API.md            Contrato de la API para Frontend
tests/                 Vitest
```

## Cómo trabajar

- Antes de escribir código, muestren el plan y esperen aprobación.
- Después de cada cambio: `npm test` y `npm run typecheck`. No hagan commit con pruebas fallando.
- Un endpoint nuevo = función pura en `lib/indicadores.ts` + prueba + ruta en `app/api` + entrada en `docs/API.md`.
- Usen los nombres de campo del diccionario de `pipeline/PASO1_Y_PASO2.md` (snake_case en las respuestas).
