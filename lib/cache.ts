/**
 * Caché en memoria con vencimiento. Guarda el resultado ya procesado para no
 * recalcular en cada petición, y comparte una misma promesa entre peticiones
 * simultáneas (si 20 personas abren la app a la vez, MEData recibe una sola consulta).
 *
 * En Vercel cada instancia tiene su propia memoria; por eso además las respuestas
 * llevan Cache-Control (ver respuesta.ts) y fetch usa revalidate (ver medata.ts).
 */
interface Entrada<T> {
  valor?: T;
  promesa?: Promise<T>;
  vence: number;
}

const almacen = new Map<string, Entrada<unknown>>();

export async function conCache<T>(clave: string, segundos: number, cargar: () => Promise<T>): Promise<T> {
  const ahora = Date.now();
  const e = almacen.get(clave) as Entrada<T> | undefined;
  if (e?.valor !== undefined && e.vence > ahora) return e.valor;
  if (e?.promesa) return e.promesa;

  const promesa = cargar()
    .then((valor) => {
      almacen.set(clave, { valor, vence: Date.now() + segundos * 1000 });
      return valor;
    })
    .catch((err) => {
      almacen.delete(clave);
      throw err;
    });
  almacen.set(clave, { ...e, promesa, vence: e?.vence ?? 0 });
  return promesa;
}

/** Edad en segundos de lo guardado, o null si no hay nada. */
export function edadCache(clave: string, segundos: number): number | null {
  const e = almacen.get(clave);
  if (!e?.valor) return null;
  return Math.round((Date.now() - (e.vence - segundos * 1000)) / 1000);
}

export function limpiarCache() {
  almacen.clear();
}
