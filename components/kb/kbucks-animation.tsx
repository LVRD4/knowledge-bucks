"use client";

import { motion } from "motion/react";
import { Coins } from "lucide-react";

interface KBucksAnimationProps {
  amount: number;
}

export function KBucksAnimation({ amount }: KBucksAnimationProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", duration: 0.6 }}
      className="flex items-center justify-center gap-2 rounded-2xl border-2 border-accent bg-accent/10 px-6 py-4"
    >
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Coins className="h-8 w-8 text-accent" />
      </motion.div>
      <div className="text-center">
        <div className="text-accent">+{amount} K-Bucks</div>
      </div>
    </motion.div>
  );
}
