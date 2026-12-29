import "./globals.css";
import localFont from "next/font/local";

// Las fuentes están en el repo: con next/font/google cada build las baja de
// Google, y si esa descarga falla no se puede publicar
const outfit = localFont({
  src: "./fuentes/outfit.woff2",
  weight: "300 600",
  variable: "--font-outfit",
});

const oswald = localFont({
  src: "./fuentes/oswald.woff2",
  weight: "200 700",
  variable: "--font-oswald",
});

// viewport-fit=cover: deja usar env(safe-area-inset-*) para que la barra de
// abajo no quede tapada por la barrita de inicio del iPhone
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${outfit.variable} ${oswald.variable}`}>
      <body>{children}</body>
    </html>
  );
}
