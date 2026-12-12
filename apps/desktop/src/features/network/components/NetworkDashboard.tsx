/**
 * Network Dashboard Page
 *
 * Displays comprehensive network information including hostname, IP addresses,
 * DNS servers, gateway, and internet connectivity status.
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Globe, Server, Zap } from "@/shared/icons";
import {
  Card,
  Button,
} from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { useToast } from "@/shared/hooks/useToast";
import type { NetworkInfo } from "@/shared/types";
import { getNetworkInfo } from "@/shared/api/network";
import { NetworkInfoSection } from "./NetworkInfoSection";
import { NetworkStatusCard } from "./NetworkStatusCard";
import { ResultActions } from "@/features/diagnostics/components/parts";
import { networkEntry } from "@/shared/lib/report";

export function NetworkDashboardPage() {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { show } = useToast();

  useEffect(() => {
    const loadNetworkInfo = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const info = await getNetworkInfo();
        setNetworkInfo(info);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to load network information";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadNetworkInfo();
  }, [show]);

  const handleRefresh = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const info = await getNetworkInfo();
      setNetworkInfo(info);
      show({
        title: "Success",
        description: "Network information refreshed",
        variant: "success",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to refresh network information";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      {/* Section header */}
      <motion.div variants={staggerItem} className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Overview</h2>
          <p className="text-sm text-muted-foreground">This computer's network configuration and connection status</p>
        </div>
        <Button onClick={handleRefresh} disabled={isLoading} size="sm" variant="glass">
          {isLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </motion.div>

      {error && (
        <motion.div
          variants={staggerItem}
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500"
        >
          {error}
        </motion.div>
      )}

      {/* Status Overview */}
      {networkInfo && (
        <motion.div variants={staggerItem} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NetworkStatusCard
            icon={Cpu}
            label="IPv4 Address"
            value={networkInfo.ipv4 || "Not available"}
            isLoading={isLoading}
          />
          <NetworkStatusCard
            icon={Cpu}
            label="IPv6 Address"
            value={networkInfo.ipv6 || "Not available"}
            isLoading={isLoading}
          />
          <NetworkStatusCard
            icon={Globe}
            label="Internet"
            value={networkInfo.is_internet_connected ? "Reachable" : "Not reachable"}
            isLoading={isLoading}
          />
          <NetworkStatusCard
            icon={Server}
            label="Active Interface"
            value={networkInfo.active_interface || "Not available"}
            isLoading={isLoading}
          />
        </motion.div>
      )}

      {networkInfo && (
        <motion.div variants={staggerItem}>
          <ResultActions
            entry={networkEntry(networkInfo)}
            copyText={`${networkInfo.hostname}: ${networkInfo.ipv4 ?? "no IPv4"}, gateway ${networkInfo.default_gateway ?? "none"}`}
          />
        </motion.div>
      )}

      {/* Detailed Network Info */}
      {networkInfo && (
        <>
          <motion.div variants={staggerItem}>
            <NetworkInfoSection
              title="Gateway & DNS"
              icon={Zap}
              items={[
                {
                  label: "Default Gateway",
                  value: networkInfo.default_gateway || "Not available",
                },
                {
                  label: "DNS Servers",
                  value:
                    networkInfo.dns_servers.length > 0
                      ? networkInfo.dns_servers.join(", ")
                      : "Not available",
                  isMultiline: true,
                },
              ]}
            />
          </motion.div>

          <motion.div variants={staggerItem}>
            <NetworkInfoSection
              title="System Information"
              icon={Cpu}
              items={[
                {
                  label: "Hostname",
                  value: networkInfo.hostname,
                },
                {
                  label: "Internet Connectivity",
                  value: networkInfo.is_internet_connected
                    ? "Connected"
                    : "Disconnected",
                },
              ]}
            />
          </motion.div>
        </>
      )}

      {/* Loading State */}
      {isLoading && !networkInfo && (
        <motion.div variants={staggerItem}>
          <Card className="p-8 text-center">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-muted rounded w-3/4 mx-auto" />
              <div className="h-4 bg-muted rounded w-1/2 mx-auto" />
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
