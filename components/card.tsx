import { PropsWithChildren } from "react";
import { motion } from "framer-motion";

export function GlassCard({ children }: PropsWithChildren) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-3xl p-6 border border-white/10"
    >
      {children}
    </motion.div>
  );
}
