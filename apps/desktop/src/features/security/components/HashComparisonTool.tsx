/**
 * Hash Comparison Tool Component
 *
 * Allows users to compare two hashes to verify downloads or data integrity.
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
  GlassBadge,
} from "@/shared/components/ui";
import { staggerItem } from "@/shared/lib/animations";
import { securityService } from "@/services/security";
import { CheckCircle2, AlertCircle } from "lucide-react";

export const HashComparisonTool: React.FC = () => {
  const [hash1, setHash1] = useState("");
  const [hash2, setHash2] = useState("");
  const [isMatching, setIsMatching] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  // Real-time comparison
  useEffect(() => {
    if (!hash1.trim() || !hash2.trim()) {
      setIsMatching(null);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const result = await securityService.compareHashes(hash1, hash2);
        setIsMatching(result);
      } catch (err) {
        setIsMatching(null);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [hash1, hash2]);

  const handleSwap = () => {
    const temp = hash1;
    setHash1(hash2);
    setHash2(temp);
  };

  return (
    <motion.div variants={staggerItem} className="space-y-6">
      {/* Comparison Inputs */}
      <Card className="glass border-glass-border bg-glass/50">
        <CardHeader>
          <CardTitle>Hash Comparison</CardTitle>
          <CardDescription>
            Compare two hashes to verify data integrity or download authenticity
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* First Hash Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Generated Hash</label>
            <textarea
              value={hash1}
              onChange={(e) => setHash1(e.target.value)}
              placeholder="Paste the generated hash here..."
              className="w-full h-24 px-3 py-2 rounded-lg glass-subtle border border-glass-border text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            <p className="text-xs text-muted-foreground">
              {hash1.length} characters
            </p>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <button
              onClick={handleSwap}
              className="px-4 py-2 rounded-lg bg-glass-subtle hover:bg-glass border border-glass-border transition-colors text-sm font-medium"
            >
              ⇅ Swap
            </button>
          </div>

          {/* Second Hash Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Expected Hash</label>
            <textarea
              value={hash2}
              onChange={(e) => setHash2(e.target.value)}
              placeholder="Paste the expected hash here..."
              className="w-full h-24 px-3 py-2 rounded-lg glass-subtle border border-glass-border text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            <p className="text-xs text-muted-foreground">
              {hash2.length} characters
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Result */}
      {isMatching !== null && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`rounded-lg border-2 p-6 backdrop-blur-md ${
            isMatching
              ? "border-green-500/50 bg-green-500/10"
              : "border-red-500/50 bg-red-500/10"
          }`}
        >
          <div className="flex items-start gap-4">
            {isMatching ? (
              <>
                <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-green-600 dark:text-green-400 mb-1">
                    Hashes Match! ✓
                  </h3>
                  <p className="text-sm text-green-600/80 dark:text-green-400/80">
                    Both hashes are identical. The data is authentic and has not been modified.
                  </p>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-red-600 dark:text-red-400 mb-1">
                    Hashes Do Not Match ✗
                  </h3>
                  <p className="text-sm text-red-600/80 dark:text-red-400/80">
                    The hashes are different. The data may have been corrupted or modified.
                  </p>
                </div>
              </>
            )}
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {!hash1.trim() || !hash2.trim() ? (
        <div className="rounded-lg border border-glass-border/50 bg-glass/20 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Enter both hashes above to compare them
          </p>
        </div>
      ) : (
        loading && (
          <div className="rounded-lg border border-glass-border/50 bg-glass/20 p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Comparing hashes...
            </p>
          </div>
        )
      )}
    </motion.div>
  );
};

HashComparisonTool.displayName = "HashComparisonTool";
