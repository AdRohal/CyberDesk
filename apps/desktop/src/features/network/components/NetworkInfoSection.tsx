/**
 * Network Info Section Component
 *
 * Displays a section of network information with multiple key-value pairs.
 */

import React from "react";
import { LucideIcon } from "@/shared/icons";
import { Card } from "@/shared/components/ui";

export interface NetworkInfoItem {
  label: string;
  value: string;
  isMultiline?: boolean;
}

export interface NetworkInfoSectionProps {
  title: string;
  icon: LucideIcon;
  items: NetworkInfoItem[];
}

export function NetworkInfoSection({
  title,
  icon: Icon,
  items,
}: NetworkInfoSectionProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">{title}</h3>
      </div>

      <div className="space-y-4">
        {items.map((item, index) => (
          <div key={index} className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p
              className={`text-sm font-medium text-foreground ${
                item.isMultiline ? "break-all" : ""
              }`}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
