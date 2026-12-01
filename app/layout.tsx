export const metadata = { title: "EDUFOCO Medellín · Deserción escolar y Saber 11" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
