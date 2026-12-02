import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Los JSON de respaldo se importan desde el servidor; no se exponen como archivos públicos.
  poweredByHeader: false,
  // Solo afecta a `npm run dev`. Next 16 bloquea por defecto los archivos de desarrollo
  // pedidos desde otro origen que no sea localhost; sin esto, al abrir la app por la IP
  // de la red (http://192.168.1.6:3000) la página se queda en "cargando".
  // Si su IP cambia o otro integrante la abre desde su equipo, agréguenla en
  // ALLOWED_DEV_ORIGINS en .env.local, separadas por comas (sin http:// ni puerto).
  allowedDevOrigins: [
    "192.168.1.6",
    ...(process.env.ALLOWED_DEV_ORIGINS ?? "").split(",").map((o) => o.trim()).filter(Boolean),
  ],
};

export default nextConfig;
