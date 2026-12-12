/**
 * Network Status Card Component
 *
 * Displays a single network status item with icon and value.
 */

import React from "react";
import { LucideIcon } from "@/shared/icons";
import { Card } from "@/shared/components/ui";

export interface NetworkStatusCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  isLoading?: boolean;
}

export function NetworkStatusCard({
  icon: Icon,
  label,
  value,
  isLoading = false,
}: NetworkStatusCardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <Icon className="w-5 h-5 mt-1 text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          {isLoading ? (
            <div className="h-5 bg-muted rounded w-2/3 animate-pulse" />
          ) : (
            <p className="text-sm font-medium text-foreground break-all">{value}</p>
          )}
        </div>
      </div>
    </Card>
  );
}
