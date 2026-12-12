/**
 * Error Boundary Component
 *
 * Catches React errors and displays a user-friendly error message
 * with recovery options.
 */

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/shared/components/ui";
import { AlertTriangle, RotateCw, Home } from "@/shared/icons";
import { useNavigate } from "react-router-dom";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

/**
 * Error Boundary Component
 *
 * Catches unhandled React errors and displays a fallback UI.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(_error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error caught by boundary:", _error, errorInfo);
    this.setState({
      error: _error,
      errorInfo,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          error={this.state.error}
          onReset={() => {
            this.setState({ hasError: false, error: null, errorInfo: null });
          }}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Error Fallback Component
 */
function ErrorFallback({ error, onReset }: { error: Error | null; onReset: () => void }) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background via-background to-accent/5"
    >
      <div className="mx-auto max-w-md w-full px-6">
        <motion.div
          className="rounded-lg border border-red-500/20 bg-red-500/10 backdrop-blur-md p-8 shadow-xl"
          animate={{ y: [0, -2, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          {/* Error Icon */}
          <motion.div
            className="mb-4 flex justify-center"
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ duration: 0.5 }}
          >
            <div className="rounded-full bg-red-500/20 p-4">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </motion.div>

          {/* Error Title */}
          <h1 className="text-center text-2xl font-bold mb-2 text-red-600">
            Oops! Something went wrong
          </h1>

          {/* Error Message */}
          <p className="text-center text-sm text-muted-foreground mb-4">
            An unexpected error occurred. Try refreshing the page or going back to the dashboard.
          </p>

          {/* Error Details */}
          {error && (
            <motion.div
              className="mb-6 rounded-lg bg-red-500/5 border border-red-500/20 p-3"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
            >
              <p className="text-xs font-mono text-red-600 break-words">
                {error.message || "Unknown error"}
              </p>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 flex-col sm:flex-row">
            <Button
              variant="default"
              className="flex-1 gap-2"
              onClick={onReset}
            >
              <RotateCw className="h-4 w-4" />
              Try Again
            </Button>
            <Button
              variant="glass"
              className="flex-1 gap-2"
              onClick={() => navigate("/")}
            >
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          </div>

          {/* Recovery Hint */}
          <p className="text-xs text-muted-foreground text-center mt-4">
            If this problem persists, please restart the application.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
