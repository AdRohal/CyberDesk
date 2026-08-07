import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { scaleIn } from "@/shared/lib/animations";
import { ROUTES } from "@/app/routes";

/**
 * 404 Not Found page.
 *
 * Displayed when the user navigates to a route that does not exist.
 */
export function NotFoundPage(): React.ReactElement {
  const navigate = useNavigate();

  return (
    <div className="flex h-full items-center justify-center">
      <motion.div
        className="w-full max-w-md"
        initial="hidden"
        animate="visible"
        variants={scaleIn}
      >
        <Card glass className="text-center">
          <CardHeader>
            <CardTitle className="text-6xl font-bold text-gradient">
              404
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              The page you are looking for does not exist or has been moved.
            </p>
            <Button onClick={() => navigate(ROUTES.dashboard)}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
