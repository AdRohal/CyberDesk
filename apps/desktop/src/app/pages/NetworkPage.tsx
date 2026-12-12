/**
 * Network Analysis
 *
 * Overview of this computer's network plus active diagnostics: latency, port check and adapters.
 */

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  GlassHeader,
  GlassTabs,
  GlassTabsList,
  GlassTabsTrigger,
  GlassTabsContent,
} from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { Wifi, Timer, Plugs, Network } from "@/shared/icons";
import { NetworkDashboardPage } from "@/features/network/components";
import { AdaptersTool, LatencyTool, PortCheckTool } from "@/features/diagnostics/components";

const tabs = [
  { id: "overview", label: "Overview", icon: Wifi },
  { id: "latency", label: "Latency", icon: Timer },
  { id: "ports", label: "Port check", icon: Plugs },
  { id: "adapters", label: "Adapters", icon: Network },
] as const;

export function NetworkPage(): React.ReactElement {
  const [tab, setTab] = useState<string>("overview");

  return (
    <motion.div className="space-y-6 pb-12" initial="hidden" animate="visible" variants={staggerContainer}>
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Network Analysis"
          subtitle="Inspect this computer's connection and test the reachability, speed and open ports of other hosts."
        />
      </motion.div>

      <motion.div variants={staggerItem}>
        <GlassTabs value={tab} onValueChange={setTab}>
          <GlassTabsList className="w-full overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <GlassTabsTrigger key={id} value={id} className="flex items-center gap-2 whitespace-nowrap">
                <Icon className="h-4 w-4" />
                {label}
              </GlassTabsTrigger>
            ))}
          </GlassTabsList>
          <div className="mt-6">
            <GlassTabsContent value="overview">
              <NetworkDashboardPage />
            </GlassTabsContent>
            <GlassTabsContent value="latency">
              <LatencyTool />
            </GlassTabsContent>
            <GlassTabsContent value="ports">
              <PortCheckTool />
            </GlassTabsContent>
            <GlassTabsContent value="adapters">
              <AdaptersTool />
            </GlassTabsContent>
          </div>
        </GlassTabs>
      </motion.div>
    </motion.div>
  );
}
