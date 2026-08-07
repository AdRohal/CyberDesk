/**
 * Network Dashboard Page
 *
 * Displays comprehensive network information including hostname, IP addresses,
 * DNS servers, gateway, and internet connectivity status.
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Wifi, Cpu, Globe, Server, Zap } from "lucide-react";
import {
  GlassHeader,
  Card,
  Button,
} from "@/shared/components/ui";
import { staggerContainer, staggerItem } from "@/shared/lib/animations";
import { useToast } from "@/shared/hooks/useToast";
import type { NetworkInfo } from "@/shared/types";
import { getNetworkInfo } from "@/shared/api/network";
import { NetworkInfoSection } from "./NetworkInfoSection";
import { NetworkStatusCard } from "./NetworkStatusCard";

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
        show({
          title: "Error",
          description: message,
          variant: "error",
        });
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
      show({
        title: "Error",
        description: message,
        variant: "error",
      });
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
      {/* Header */}
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Network Dashboard"
          subtitle="System network configuration and status"
          action={
            <Button
              onClick={handleRefresh}
              disabled={isLoading}
              size="sm"
              variant="outline"
            >
              {isLoading ? "Refreshing..." : "Refresh"}
            </Button>
          }
        />
      </motion.div>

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
            label="Public IP"
            value={networkInfo.public_ip || "Not available"}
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

      {/* Error State */}
      {error && (
        <motion.div variants={staggerItem}>
          <Card className="p-4 bg-destructive/5 border-destructive/20">
            <p className="text-sm text-destructive">{error}</p>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
