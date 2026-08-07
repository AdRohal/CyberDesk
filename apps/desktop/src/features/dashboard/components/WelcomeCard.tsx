import React from "react";
import { Shield, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { slideUp } from "@/shared/lib/animations";

/**
 * Welcome card shown on the dashboard.
 *
 * A reusable feature component that can be extended with quick actions,
 * recent activity, or onboarding prompts in the future.
 */
export function WelcomeCard(): React.ReactElement {
  return (
    <motion.div variants={slideUp}>
      <Card glass className="overflow-hidden">
        <div className="absolute inset-0 gradient-mesh opacity-30" />
        <CardHeader className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Welcome to CyberDesk</CardTitle>
              <CardDescription>
                A premium, open-source cybersecurity toolkit.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative">
          <p className="text-sm text-muted-foreground">
            The foundation is ready. Future releases will add network scanners,
            port scanners, DNS tools, SSL analyzers, and more.
          </p>
          <div className="mt-4 flex gap-3">
            <Button>
              Get started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="glass">View documentation</Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
