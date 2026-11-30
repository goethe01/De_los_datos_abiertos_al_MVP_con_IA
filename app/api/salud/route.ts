/** GET /api/salud — estado de las fuentes (MEData en vivo o respaldo) y edad de la caché. */
import { NextResponse } from "next/server";
import { edadCache } from "@/lib/cache";
import { CACHE_SEGUNDOS } from "@/lib/config";
import { obtenerDatos } from "@/lib/datos";

export const dynamic = "force-dynamic";

export async function GET() {
  const { fuentes } = await obtenerDatos();
  const enVivo = fuentes.every((f) => f.origen === "medata");
  return NextResponse.json(
    {
      estado: enVivo ? "ok" : "degradado",
      mensaje: enVivo
        ? "Datos en vivo desde MEData."
        : "Al menos un conjunto se sirve desde la copia de respaldo. La app sigue funcionando.",
      fuentes,
      cache: { segundos: CACHE_SEGUNDOS, edad_segundos: edadCache("datos", CACHE_SEGUNDOS) },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
