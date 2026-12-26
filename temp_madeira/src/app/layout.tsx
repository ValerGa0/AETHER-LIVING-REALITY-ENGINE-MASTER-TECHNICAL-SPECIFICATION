import "@fontsource-variable/onest/index.css";
import "@fontsource-variable/piazzolla/index.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "MADEIRA AI: цифровой двойник архипелага",
  description: "Цифровой двойник Мадейры, Порту-Санту, Дезерташ и Селваженш, с которым можно говорить вслух: настоящий рельеф, живые данные и ответы со ссылками на источники.",
};
export const viewport: Viewport = { themeColor: "#062330", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="antialiased">{children}</body>
    </html>
  );
}
