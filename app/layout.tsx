export const metadata = { title: "Deserción escolar y Saber 11 · Medellín" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
