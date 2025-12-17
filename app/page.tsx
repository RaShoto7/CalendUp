import { MotionButton } from "../components/button";
import { AuthButton } from "../components/auth-button";
import { GlassCard } from "../components/card";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-8 mt-16">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <p className="text-sm uppercase tracking-[0.3em] text-white/60">MVP</p>
        <h1 className="text-5xl font-semibold">CalendUp</h1>
        <p className="text-white/70 max-w-2xl">
          Uploadez un screenshot d'emploi du temps, laissez Gemini détecter les créneaux,
          puis ajoutez-les à votre Google Calendar en un clic.
        </p>
      </motion.div>
      <GlassCard>
        <div className="flex items-center gap-4">
          <AuthButton />
          <MotionButton
            variant="ghost"
            onClick={() => (window.location.href = "/import")}
            className="border border-white/10"
          >
            Essayer l'import
          </MotionButton>
        </div>
      </GlassCard>
    </div>
  );
}
