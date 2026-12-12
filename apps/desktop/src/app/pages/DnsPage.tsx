import React from "react";
import { motion } from "framer-motion";
import { GlassHeader } from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { DnsTool } from "@/features/diagnostics/components";

export function DnsPage(): React.ReactElement {
  return (
    <motion.div className="space-y-6 pb-12" initial="hidden" animate="visible" variants={staggerContainer}>
      <motion.div variants={staggerItem}>
        <GlassHeader title="DNS Tools" subtitle="Look up records and compare what different resolvers answer." />
      </motion.div>
      <motion.div variants={staggerItem}>
        <DnsTool />
      </motion.div>
    </motion.div>
  );
}
