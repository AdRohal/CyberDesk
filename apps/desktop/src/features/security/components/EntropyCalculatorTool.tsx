/**
 * Entropy Calculator Tool Component
 *
 * Calculates password entropy and displays strength assessment
 * with estimated crack times.
 */

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ProgressIndicator,
} from "@/shared/components/ui";
import { staggerItem } from "@/shared/lib/animations";
import { useEntropy } from "@/shared/hooks/useEntropy";
import { AlertTriangle, CheckCircle2, AlertCircle, Info } from "@/shared/icons";
import type { PasswordStrength } from "@/shared/types/security";

const strengthConfig: Record<
  PasswordStrength,
  {
    color: string;
    bgColor: string;
    textColor: string;
    icon: React.ElementType;
  }
> = {
  weak: {
    color: "text-red-500",
    bgColor: "bg-red-500/20",
    textColor: "text-red-600 dark:text-red-400",
    icon: AlertTriangle,
  },
  medium: {
    color: "text-amber-500",
    bgColor: "bg-amber-500/20",
    textColor: "text-amber-600 dark:text-amber-400",
    icon: AlertCircle,
  },
  strong: {
    color: "text-green-500",
    bgColor: "bg-green-500/20",
    textColor: "text-green-600 dark:text-green-400",
    icon: CheckCircle2,
  },
  "very-strong": {
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/20",
    textColor: "text-emerald-600 dark:text-emerald-400",
    icon: CheckCircle2,
  },
};

export const EntropyCalculatorTool: React.FC = () => {
  const [password, setPassword] = useState("");
  const { result, calculate, reset } = useEntropy(300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    calculate(e.target.value);
  };

  const _handleClear = (_e?: React.MouseEvent) => {
    setPassword("");
    reset();
  };

  const strengthPercentage =
    result?.entropy != null ? Math.min((result.entropy / 100) * 100, 100) : 0;
  const config = result ? strengthConfig[result.strength] : null;
  const Icon = config?.icon;

  return (
    <motion.div variants={staggerItem} className="space-y-6">
      {/* Password Input */}
      <Card className="glass border-glass-border bg-glass/50">
        <CardHeader>
          <CardTitle>Entropy Calculator</CardTitle>
          <CardDescription>
            Analyze password strength and estimate crack time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={handleChange}
            placeholder="Enter a password to analyze..."
            className="w-full px-3 py-2 rounded-lg glass-subtle border border-glass-border text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
          <p className="text-xs text-muted-foreground">
            {password.length} characters • {Math.ceil(password.length / 4)} words
          </p>
        </CardContent>
      </Card>

      {/* Strength Analysis */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Strength Indicator */}
          <Card
            className={`border-2 ${config?.bgColor} border-${result.strength === "weak" ? "red" : result.strength === "medium" ? "amber" : result.strength === "strong" ? "green" : "emerald"}-500/50`}
          >
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                {Icon && (
                  <Icon className={`w-6 h-6 ${config?.color} shrink-0 mt-1`} />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={`font-bold ${config?.textColor}`}>
                      {result.strength.charAt(0).toUpperCase() +
                        result.strength.slice(1)}
                    </h3>
                    <span className="text-sm font-mono text-accent font-bold">
                      {result.entropy.toFixed(2)} bits
                    </span>
                  </div>
                  <ProgressIndicator
                    progress={strengthPercentage}
                    animated
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Estimated crack time (at 1 trillion guesses/sec)
                  </p>
                  <p className="text-sm font-semibold text-foreground mt-1">
                    {result.estimatedCrackTime}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Breakdown */}
          <Card className="glass border-glass-border bg-glass/50">
            <CardHeader>
              <CardTitle className="text-base">Character Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-glass-subtle border border-glass-border">
                  <div className="text-xs text-muted-foreground mb-1">
                    Character Set Size
                  </div>
                  <div className="text-lg font-bold text-accent">
                    {result.characterSetSize}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-glass-subtle border border-glass-border">
                  <div className="text-xs text-muted-foreground mb-1">
                    Password Length
                  </div>
                  <div className="text-lg font-bold text-accent">
                    {password.length} chars
                  </div>
                </div>
              </div>

              {/* Character Types Present */}
              <div className="space-y-2 pt-2 border-t border-glass-border">
                <p className="text-xs font-medium text-muted-foreground">
                  Character types used:
                </p>
                <div className="space-y-1">
                  {result && (
                    <>
                      <div className="flex items-center gap-2 text-xs">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            password.match(/[a-z]/)
                              ? "bg-green-500"
                              : "bg-glass-border"
                          }`}
                        />
                        <span className="text-muted-foreground">
                          Lowercase letters (a-z)
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            password.match(/[A-Z]/)
                              ? "bg-green-500"
                              : "bg-glass-border"
                          }`}
                        />
                        <span className="text-muted-foreground">
                          Uppercase letters (A-Z)
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            password.match(/[0-9]/)
                              ? "bg-green-500"
                              : "bg-glass-border"
                          }`}
                        />
                        <span className="text-muted-foreground">
                          Numbers (0-9)
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            password.match(/[^a-zA-Z0-9]/)
                              ? "bg-green-500"
                              : "bg-glass-border"
                          }`}
                        />
                        <span className="text-muted-foreground">
                          Symbols (!@#$%)
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Recommendations */}
              <div className="mt-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 flex gap-2">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  {result.strength === "weak" &&
                    "Add more characters and use a mix of uppercase, lowercase, numbers, and symbols."}
                  {result.strength === "medium" &&
                    "Good password! Consider making it longer or adding more symbol variety."}
                  {result.strength === "strong" &&
                    "Strong password! This provides good protection against brute-force attacks."}
                  {result.strength === "very-strong" &&
                    "Excellent password! This is very resistant to brute-force attacks."}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {!password && (
        <div className="rounded-lg border border-glass-border/50 bg-glass/20 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Enter a password above to analyze its strength
          </p>
        </div>
      )}
    </motion.div>
  );
};

EntropyCalculatorTool.displayName = "EntropyCalculatorTool";
