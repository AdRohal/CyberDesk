import React from "react";
import { motion } from "framer-motion";
import { GlassHeader } from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { TlsTool } from "@/features/diagnostics/components";

export function SslPage(): React.ReactElement {
  return (
    <motion.div className="space-y-6 pb-12" initial="hidden" animate="visible" variants={staggerContainer}>
      <motion.div variants={staggerItem}>
        <GlassHeader title="SSL/TLS Inspector" subtitle="Read and assess the certificate a server presents." />
      </motion.div>
      <motion.div variants={staggerItem}>
        <TlsTool />
      </motion.div>
    </motion.div>
  );
}
