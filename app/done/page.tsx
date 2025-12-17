import { MotionButton } from "../../components/button";
import { GlassCard } from "../../components/card";
import Link from "next/link";

export default function DonePage() {
  return (
    <div className="max-w-3xl mx-auto mt-16 text-center space-y-6">
      <GlassCard>
        <h1 className="text-3xl font-semibold mb-3">Tout est importé ✔️</h1>
        <p className="text-white/70">
          Vos créneaux ont été ajoutés sur votre Google Calendar principal.
        </p>
        <div className="flex items-center justify-center gap-3 mt-6">
          <Link href="/import">
            <MotionButton>Importer un autre screen</MotionButton>
          </Link>
          <Link href="/">
            <MotionButton variant="ghost" className="border border-white/10">
              Retour à l'accueil
            </MotionButton>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
