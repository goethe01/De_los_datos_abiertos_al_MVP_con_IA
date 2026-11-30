/**
 * GET /api/comunas/:codigo/establecimientos — colegios de la comuna.
 * Conteos de desertores de 1 a 4 salen como null (privacidad); tasa solo con 30+ matriculados.
 */
import { establecimientos } from "@/lib/indicadores";
import { endpoint, paramComuna } from "@/lib/respuesta";

export async function GET(req: Request, ctx: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await ctx.params;
  return endpoint(({ datos }) => establecimientos(datos, paramComuna(codigo, true)!))(req);
}
