import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Los JSON de respaldo se importan desde el servidor; no se exponen como archivos públicos.
  poweredByHeader: false,
};

export default nextConfig;
