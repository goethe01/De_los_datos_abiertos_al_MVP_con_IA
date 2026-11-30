/** GET /api/comunas/:codigo — detalle de una comuna: resumen, grados, niveles, sexo, sector y Saber 11. */
import { desercionPor, resumenComunas, saberTendencia } from "@/lib/indicadores";
import { endpoint, paramComuna } from "@/lib/respuesta";

export async function GET(req: Request, ctx: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await ctx.params;
  return endpoint(({ datos }) => {
    const comuna = paramComuna(codigo, true)!;
    return {
      resumen: resumenComunas(datos).find((c) => c.comuna_cod === comuna) ?? null,
      por_grado: desercionPor(datos, "grado", { comuna }),
      por_nivel: desercionPor(datos, "nivel", { comuna }),
      por_sexo: desercionPor(datos, "sexo", { comuna }),
      por_sector: desercionPor(datos, "sector", { comuna }),
      saber11: saberTendencia(datos, { comuna }),
      saber11_ciudad: saberTendencia(datos),
    };
  })(req);
}
