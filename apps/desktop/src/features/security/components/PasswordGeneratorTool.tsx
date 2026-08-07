/**
 * Password Generator Tool Component
 *
 * Allows users to generate secure passwords with customizable options.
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
  Input,
  Switch,
  GlassBadge,
  Spinner,
} from "@/shared/components/ui";
import { staggerItem } from "@/shared/lib/animations";
import { usePasswordGenerator } from "@/shared/hooks/usePasswordGenerator";
import { Copy, RotateCw, Zap } from "lucide-react";
import type { PasswordOptions, PasswordStrength } from "@/shared/types/security";
import { cn } from "@/shared/lib/utils";

const strengthColors: Record<PasswordStrength, string> = {
  weak: "from-red-500 to-red-600",
  medium: "from-amber-500 to-amber-600",
  strong: "from-green-500 to-green-600",
  "very-strong": "from-emerald-500 to-emerald-600",
};

const strengthLabels: Record<PasswordStrength, string> = {
  weak: "Weak",
  medium: "Medium",
  strong: "Strong",
  "very-strong": "Very Strong",
};

export const PasswordGeneratorTool: React.FC = () => {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);

  const { passwords, loading, generatePassword, generateMultiple, copyPassword } =
    usePasswordGenerator();

  const handleGenerate = async () => {
    const options: PasswordOptions = {
      length,
      uppercase,
      lowercase,
      numbers,
      symbols,
      excludeAmbiguous,
    };

    await generatePassword(options);
  };

  const handleGenerateMultiple = async () => {
    const options: PasswordOptions = {
      length,
      uppercase,
      lowercase,
      numbers,
      symbols,
      excludeAmbiguous,
    };

    await generateMultiple(5, options);
  };

  return (
    <motion.div variants={staggerItem} className="space-y-6">
      {/* Generator Controls */}
      <Card className="glass border-glass-border bg-glass/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-accent" />
            Password Generator
          </CardTitle>
          <CardDescription>
            Create secure passwords with customizable options
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Length Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Password Length</label>
              <span className="text-sm font-bold text-accent">{length} characters</span>
            </div>
            <input
              type="range"
              min="4"
              max="64"
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full h-2 bg-glass-border rounded-lg appearance-none cursor-pointer accent-accent"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>4</span>
              <span>64</span>
            </div>
          </div>

          {/* Character Set Options */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Character Set</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex items-center gap-3 p-3 rounded-lg bg-glass-subtle hover:bg-glass cursor-pointer transition-colors">
                <Switch checked={uppercase} onCheckedChange={setUppercase} />
                <span className="text-sm font-medium">Uppercase (A-Z)</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg bg-glass-subtle hover:bg-glass cursor-pointer transition-colors">
                <Switch checked={lowercase} onCheckedChange={setLowercase} />
                <span className="text-sm font-medium">Lowercase (a-z)</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg bg-glass-subtle hover:bg-glass cursor-pointer transition-colors">
                <Switch checked={numbers} onCheckedChange={setNumbers} />
                <span className="text-sm font-medium">Numbers (0-9)</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg bg-glass-subtle hover:bg-glass cursor-pointer transition-colors">
                <Switch checked={symbols} onCheckedChange={setSymbols} />
                <span className="text-sm font-medium">Symbols (!@#$%)</span>
              </label>
            </div>

            <label className="flex items-center gap-3 p-3 rounded-lg bg-glass-subtle hover:bg-glass cursor-pointer transition-colors">
              <Switch checked={excludeAmbiguous} onCheckedChange={setExcludeAmbiguous} />
              <div>
                <span className="text-sm font-medium">Exclude ambiguous characters</span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Removes 0, O, l, 1, I, S, 5 for clarity
                </p>
              </div>
            </label>
          </div>

          {/* Generate Buttons */}
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="gap-2"
              variant="default"
            >
              {loading ? (
                <>
                  <Spinner size="sm" />
                  Generating...
                </>
              ) : (
                <>
                  <RotateCw className="w-4 h-4" />
                  Generate One
                </>
              )}
            </Button>
            <Button
              onClick={handleGenerateMultiple}
              disabled={loading}
              className="gap-2"
              variant="glass"
            >
              Generate 5
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generated Passwords Display */}
      {passwords.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Generated Passwords</h3>
          {passwords.map((pwd, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg border border-glass-border bg-glass/50 backdrop-blur-md p-4"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <code className="flex-1 font-mono text-sm break-all text-accent font-bold">
                  {pwd.password}
                </code>
                <Button
                  size="sm"
                  variant="glass"
                  onClick={() => copyPassword(pwd.password)}
                  className="gap-2 shrink-0"
                >
                  <Copy className="w-4 h-4" />
                  Copy
                </Button>
              </div>

              {/* Strength Indicator */}
              <div className="flex items-center gap-3">
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Strength</span>
                    <GlassBadge
                      variant="outline"
                      className={`text-xs bg-gradient-to-r ${strengthColors[pwd.strength]}`}
                    >
                      {strengthLabels[pwd.strength]}
                    </GlassBadge>
                  </div>
                  <div className="h-2 bg-glass-border rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full bg-gradient-to-r ${strengthColors[pwd.strength]}`}
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min((pwd.entropy / 100) * 100, 100)}%`,
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono text-accent font-bold">
                    {pwd.entropy.toFixed(1)}
                  </div>
                  <div className="text-xs text-muted-foreground">entropy bits</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

PasswordGeneratorTool.displayName = "PasswordGeneratorTool";
