/**
 * Hash Generator Tool Component
 *
 * Allows users to compute hashes of text using multiple algorithms.
 * Provides real-time hash computation as the user types.
 */

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Button,
  GlassTabsList,
  GlassTabsTrigger,
  GlassTabsContent,
  Spinner,
} from "@/shared/components/ui";
import { staggerItem } from "@/shared/lib/animations";
import { useHashGenerator } from "@/shared/hooks/useHashGenerator";
import { Copy, CheckCircle2 } from "lucide-react";
import type { HashAlgorithm } from "@/shared/types/security";
import { cn } from "@/shared/lib/utils";

const ALGORITHMS: HashAlgorithm[] = ["md5", "sha1", "sha256", "sha512", "blake3"];

export const HashGeneratorTool: React.FC = () => {
  const [text, setText] = useState("");
  const [selectedAlgos, setSelectedAlgos] = useState<HashAlgorithm[]>(["sha256"]);
  const [copied, setCopied] = useState<string | null>(null);

  const { hashes, loading, computeHash, getHash, copyHash } = useHashGenerator(300);

  // Compute hash whenever text or algorithms change
  useEffect(() => {
    if (text.trim()) {
      computeHash(text, selectedAlgos);
    }
  }, [text, selectedAlgos, computeHash]);

  const handleToggleAlgorithm = (algo: HashAlgorithm) => {
    setSelectedAlgos((prev) =>
      prev.includes(algo) ? prev.filter((a) => a !== algo) : [...prev, algo]
    );
  };

  const handleCopyHash = async (algo: HashAlgorithm) => {
    await copyHash(algo);
    setCopied(algo);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <motion.div variants={staggerItem} className="space-y-6">
      {/* Input Area */}
      <Card className="glass border-glass-border bg-glass/50">
        <CardHeader>
          <CardTitle>Hash Generator</CardTitle>
          <CardDescription>
            Compute hashes of text in real-time using multiple algorithms
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to hash..."
            className="w-full h-24 px-3 py-2 rounded-lg glass-subtle border border-glass-border text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent/50"
          />

          {/* Algorithm Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Algorithms</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {ALGORITHMS.map((algo) => (
                <button
                  key={algo}
                  onClick={() => handleToggleAlgorithm(algo)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-all duration-normal",
                    selectedAlgos.includes(algo)
                      ? "bg-accent text-accent-foreground shadow-lg ring-2 ring-accent/50"
                      : "bg-glass-subtle hover:bg-glass border border-glass-border"
                  )}
                >
                  {algo.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hash Results */}
      {text.trim() && selectedAlgos.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Computed Hashes</h3>
            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Spinner size="sm" />
                Computing...
              </div>
            )}
          </div>

          <div className="space-y-2">
            {selectedAlgos.map((algo) => {
              const hash = getHash(algo);
              const isCopied = copied === algo;

              return (
                <motion.div
                  key={algo}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="rounded-lg border border-glass-border bg-glass/50 backdrop-blur-md p-4"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="text-xs font-bold text-accent uppercase tracking-wide">
                      {algo}
                    </div>
                    {hash && (
                      <Button
                        size="sm"
                        variant="glass"
                        onClick={() => handleCopyHash(algo)}
                        className={cn(
                          "gap-2 shrink-0 transition-all duration-200",
                          isCopied && "bg-green-500/20 text-green-500 border-green-500/30"
                        )}
                      >
                        {isCopied ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  {hash ? (
                    <code className="text-xs font-mono text-muted-foreground break-all block py-2">
                      {hash}
                    </code>
                  ) : (
                    <div className="h-5 bg-glass-subtle rounded animate-pulse" />
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {!text.trim() && (
        <div className="rounded-lg border border-glass-border/50 bg-glass/20 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Enter text above to generate hashes
          </p>
        </div>
      )}
    </motion.div>
  );
};

HashGeneratorTool.displayName = "HashGeneratorTool";
