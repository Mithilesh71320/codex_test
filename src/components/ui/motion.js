"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function FadeIn({
  children,
  className,
  delay = 0,
  y = 16,
  duration = 0.45,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration, delay, ease: [0.19, 1, 0.22, 1] }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

export function HoverLift({ children, className }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
