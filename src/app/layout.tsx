import type { Metadata, Viewport } from "next";
import "katex/dist/katex.min.css";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "E-Modul Kesetimbangan Kimia | Tanya CHEM",
    template: "%s | E-Modul Kesetimbangan Kimia",
  },
  description:
    "E-Modul interaktif Kesetimbangan Kimia untuk peserta didik kelas XI SMA, terintegrasi dengan Tanya CHEM.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
