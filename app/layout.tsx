import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "../components/providers";

export const metadata: Metadata = {
  title: "CalendUp",
  description: "Importez vos horaires en un instant dans Google Calendar",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <header className="flex items-center justify-between px-6 py-4">
              <div className="text-lg font-semibold tracking-tight">CalendUp</div>
              <div className="h-px flex-1 mx-4 bg-gradient-to-r from-white/30 via-white/60 to-white/30" />
              <span className="text-sm text-white/60">Importez vos créneaux en un instant</span>
            </header>
            <main className="flex-1 px-6 pb-12">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
