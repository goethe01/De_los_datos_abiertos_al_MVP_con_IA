/** GET /api/correlacion — puntos para el gráfico de dispersión deserción vs Saber 11, con Pearson y Spearman. */
import { correlacion } from "@/lib/indicadores";
import { endpoint } from "@/lib/respuesta";

export const GET = endpoint(({ datos }) => correlacion(datos));
