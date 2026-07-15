import type { ReactNode } from "react";
import { motion } from "framer-motion";

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Fait apparaître son contenu au scroll (fondu + translation), une seule fois. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
