// Página temporal: el equipo de Front la reemplaza. Sirve para probar que el backend responde.
const ENDPOINTS = [
  "/api/salud", "/api/fuentes", "/api/resumen", "/api/comunas?orden=tasa_desercion_regular_pct",
  "/api/comunas/10", "/api/comunas/10/establecimientos", "/api/desercion?por=grado&clei=no",
  "/api/saber11", "/api/correlacion",
];

export default function Inicio() {
  return (
    <main style={{ fontFamily: "system-ui", padding: 24, maxWidth: 720 }}>
      <h1>Backend listo</h1>
      <p>Endpoints disponibles (ábranlos para ver el JSON):</p>
      <ul>
        {ENDPOINTS.map((e) => (
          <li key={e}>
            <a href={e}>{e}</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
