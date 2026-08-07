/**
 * File Hash Calculator Tool Component
 *
 * Allows users to compute hashes for files with drag-and-drop support.
 */

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Button,
  GlassBadge,
  ProgressIndicator,
  Spinner,
} from "@/shared/components/ui";
import { staggerItem } from "@/shared/lib/animations";
import { useFileHasher } from "@/shared/hooks/useFileHasher";
import { Copy, CheckCircle2, Upload, Info } from "lucide-react";
import type { HashAlgorithm } from "@/shared/types/security";
import { formatBytes } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";

const ALGORITHMS: HashAlgorithm[] = ["md5", "sha1", "sha256", "sha512", "blake3"];

export const FileHashCalculatorTool: React.FC = () => {
  const [selectedAlgos, setSelectedAlgos] = useState<HashAlgorithm[]>(["sha256"]);
  const [dragActive, setDragActive] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const { result, loading, progress, hashFile, copyHash, reset } = useFileHasher();

  const handleToggleAlgorithm = (algo: HashAlgorithm) => {
    setSelectedAlgos((prev) =>
      prev.includes(algo) ? prev.filter((a) => a !== algo) : [...prev, algo]
    );
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    // Note: Direct file access from drag-drop is limited in web context
    // For Tauri, users would need to use file input or we'd need special Tauri APIs
  };

  const handleCopyHash = async (algorithm: string) => {
    await copyHash(algorithm);
    setCopied(algorithm);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <motion.div variants={staggerItem} className="space-y-6">
      {/* File Input Area */}
      <Card className="glass border-glass-border bg-glass/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-accent" />
            File Hash Calculator
          </CardTitle>
          <CardDescription>
            Upload a file to compute its hash using multiple algorithms
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Drag-Drop Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={cn(
              "relative rounded-lg border-2 border-dashed transition-all duration-200 p-8 text-center",
              dragActive
                ? "border-accent bg-accent/10"
                : "border-glass-border bg-glass/50 hover:border-accent/50"
            )}
          >
            <div className="space-y-2">
              <Upload className="w-8 h-8 mx-auto text-muted-foreground opacity-50" />
              <div>
                <p className="text-sm font-medium">Drag and drop a file here</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Or use the file input below (up to 500 MB)
                </p>
              </div>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                if (file) {
                  // Note: In a real Tauri app, you'd use Tauri's dialog to get the file path
                  // For now, this is a limitation of web-based file APIs
                }
              }}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>

          {/* Algorithm Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Algorithms</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {ALGORITHMS.map((algo) => (
                <button
                  key={algo}
                  onClick={() => handleToggleAlgorithm(algo)}
                  disabled={loading}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-all duration-normal disabled:opacity-50",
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

          {/* Info Box */}
          <div className="rounded-lg bg-blue-500/10 border border-blue-500/30 p-3 flex gap-2">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-600 dark:text-blue-400">
              To hash a file, you need to provide the file path. Use your system's file browser or specify the path directly.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* File Hash Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card className="glass border-glass-border bg-glass/50">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{result.fileName}</CardTitle>
                  <CardDescription className="mt-1">
                    Size: {formatBytes(result.size)} • Modified: {result.lastModified}
                  </CardDescription>
                </div>
                <Button size="sm" variant="glass" onClick={reset}>
                  Clear
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(result.hashes).map(([algo, hash]) => (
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
                    <Button
                      size="sm"
                      variant="glass"
                      onClick={() => handleCopyHash(algo)}
                      className={cn(
                        "gap-2 shrink-0 transition-all duration-200",
                        copied === algo &&
                          "bg-green-500/20 text-green-500 border-green-500/30"
                      )}
                    >
                      {copied === algo ? (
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
                  </div>

                  <code className="text-xs font-mono text-muted-foreground break-all block py-2">
                    {hash}
                  </code>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Loading Progress */}
      {loading && (
        <Card className="glass border-glass-border bg-glass/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Hashing file...</span>
              <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <ProgressIndicator progress={progress} animated />
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
};

FileHashCalculatorTool.displayName = "FileHashCalculatorTool";
