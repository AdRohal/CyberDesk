/**
 * Security Toolbox Page
 *
 * Main page displaying all security tools in a tabbed interface.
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
import {
  PasswordGeneratorTool,
  HashGeneratorTool,
  FileHashCalculatorTool,
  HashComparisonTool,
  EntropyCalculatorTool,
} from "@/features/security/components";
import {
  Key,
  Hash,
  File,
  GitCompare,
  Zap,
} from "lucide-react";

type ToolTab =
  | "password-generator"
  | "hash-generator"
  | "file-hasher"
  | "hash-comparison"
  | "entropy-calculator";

const tools = [
  {
    id: "password-generator" as const,
    label: "Password Generator",
    icon: Key,
    description: "Generate secure passwords",
  },
  {
    id: "hash-generator" as const,
    label: "Hash Generator",
    icon: Hash,
    description: "Compute text hashes",
  },
  {
    id: "file-hasher" as const,
    label: "File Hash",
    icon: File,
    description: "Hash files for verification",
  },
  {
    id: "hash-comparison" as const,
    label: "Compare Hashes",
    icon: GitCompare,
    description: "Verify hash authenticity",
  },
  {
    id: "entropy-calculator" as const,
    label: "Entropy",
    icon: Zap,
    description: "Analyze password strength",
  },
];

/**
 * Security Toolbox Page
 *
 * Comprehensive security toolkit featuring multiple tools for:
 * - Password generation
 * - Text hashing
 * - File hashing
 * - Hash comparison
 * - Entropy analysis
 */
export function SecurityToolboxPage(): React.ReactElement {
  const [activeTab, setActiveTab] = useState<ToolTab>("password-generator");

  return (
    <motion.div
      className="mx-auto max-w-6xl space-y-8 pb-12"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      {/* Header */}
      <motion.div variants={staggerItem}>
        <GlassHeader
          title="Security Toolbox"
          subtitle="A comprehensive suite of cryptographic and security tools. Generate secure passwords, compute hashes, verify file integrity, and analyze password strength."
          action={
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-lg bg-accent/10 text-accent text-xs font-semibold">
                5 Tools
              </span>
            </div>
          }
        />
      </motion.div>

      {/* Tools Navigation & Content */}
      <motion.div variants={staggerItem}>
        <GlassTabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as ToolTab)}
        >
          <GlassTabsList className="w-full overflow-x-auto">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <GlassTabsTrigger
                  key={tool.id}
                  value={tool.id}
                  className="flex items-center gap-2 whitespace-nowrap"
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tool.label}</span>
                  <span className="sm:hidden text-xs">{tool.label.split(" ")[0]}</span>
                </GlassTabsTrigger>
              );
            })}
          </GlassTabsList>

          {/* Tool Content */}
          <div className="mt-6">
            <GlassTabsContent value="password-generator">
              <PasswordGeneratorTool />
            </GlassTabsContent>

            <GlassTabsContent value="hash-generator">
              <HashGeneratorTool />
            </GlassTabsContent>

            <GlassTabsContent value="file-hasher">
              <FileHashCalculatorTool />
            </GlassTabsContent>

            <GlassTabsContent value="hash-comparison">
              <HashComparisonTool />
            </GlassTabsContent>

            <GlassTabsContent value="entropy-calculator">
              <EntropyCalculatorTool />
            </GlassTabsContent>
          </div>
        </GlassTabs>
      </motion.div>

      {/* Info Section */}
      <motion.div
        variants={staggerItem}
        className="rounded-lg border border-glass-border bg-glass/50 backdrop-blur-md p-6"
      >
        <h3 className="font-semibold mb-3">About Security Toolbox</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Stateless & Secure:</span> All
            operations are performed locally on your machine. No data is sent to any server.
          </p>
          <p>
            <span className="font-medium text-foreground">Industry-Standard Algorithms:</span> Uses
            MD5, SHA-1, SHA-256, SHA-512, and BLAKE3 hashing algorithms.
          </p>
          <p>
            <span className="font-medium text-foreground">Real-Time Computation:</span> Get instant
            results for hashes and entropy calculations as you type.
          </p>
          <p>
            <span className="font-medium text-foreground">Accessibility:</span> Keyboard shortcuts
            and screen reader support for all tools.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
