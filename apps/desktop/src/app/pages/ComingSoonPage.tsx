import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { GlassSection } from "@/shared/components/ui/glass-section";
import { scaleIn, staggerContainer, staggerItem } from "@/shared/lib/animations";
import { ROUTES, navigationItems } from "@/app/routes";
import { ArrowLeft, Zap, CheckCircle2 } from "@/shared/icons";

/**
 * Coming Soon page for placeholder/disabled tools.
 * 
 * Displayed when users try to access tools that are not yet implemented.
 * Shows tool name and roadmap information.
 */
export function ComingSoonPage(): React.ReactElement {
  const navigate = useNavigate();
  const location = useLocation();

  // Find the current tool info from navigation items
  const currentItem = navigationItems.find(
    (item) => item.path === location.pathname
  );

  const toolName = currentItem?.label || "Tool";

  return (
    <motion.div
      className="h-full flex items-center justify-center"
      initial="hidden"
      animate="visible"
      variants={scaleIn}
    >
      <div className="w-full max-w-2xl px-4">
        <motion.div
          className="space-y-8"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          {/* Header Card */}
          <motion.div variants={staggerItem}>
            <Card className="glass border-white/10 bg-white/5 text-center">
              <CardHeader>
                <div className="flex justify-center mb-4 text-yellow-500">
                  <Zap className="w-12 h-12" />
                </div>
                <CardTitle className="text-3xl">
                  {toolName} Coming Soon
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-lg">
                  This cybersecurity tool is part of CyberDesk's Phase 2 roadmap.
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Info Section */}
          <motion.div variants={staggerItem}>
            <GlassSection
              title="About This Tool"
              description="What to expect"
            >
              <div className="space-y-4">
                <div className="p-4 rounded-lg border border-white/10 bg-white/5">
                  <h3 className="font-semibold mb-2">Current Phase: 1 - Application Shell</h3>
                  <p className="text-sm text-muted-foreground">
                    CyberDesk v0.1.0 focuses on building a beautiful, professional user interface with foundational navigation and settings. All cybersecurity tools are planned for Phase 2+.
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-white/10 bg-white/5">
                  <h3 className="font-semibold mb-2">Why Phase-Based Development?</h3>
                  <p className="text-sm text-muted-foreground">
                    We're building CyberDesk to be a premium, production-quality application from day one. Phase 1 establishes the perfect foundation and design system. Phase 2 will add powerful security tools.
                  </p>
                </div>
              </div>
            </GlassSection>
          </motion.div>

          {/* Roadmap */}
          <motion.div variants={staggerItem}>
            <GlassSection
              title="Development Roadmap"
              description="Planned phases and timeline"
            >
              <div className="space-y-3">
                {[
                  {
                    phase: "Phase 1 - Application Shell",
                    status: "In Progress",
                    items: ["UI/UX Design", "Theme System", "Navigation", "Settings"],
                    complete: true,
                  },
                  {
                    phase: "Phase 2 - Security Tools",
                    status: "Planned",
                    items: ["Network Analysis", "DNS Tools", "SSL Inspector", "Hash Generator"],
                    complete: false,
                  },
                  {
                    phase: "Phase 3 - Advanced Features",
                    status: "Planned",
                    items: ["Reporting", "Export Features", "Advanced Analysis"],
                    complete: false,
                  },
                ].map((roadmap, idx) => (
                  <div key={idx} className="p-4 rounded-lg border border-white/10">
                    <div className="flex items-start gap-3">
                      {roadmap.complete ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-white/20 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <h4 className="font-semibold">{roadmap.phase}</h4>
                        <p className="text-xs text-muted-foreground mb-2">{roadmap.status}</p>
                        <div className="flex flex-wrap gap-2">
                          {roadmap.items.map((item, i) => (
                            <span key={i} className="text-xs px-2 py-1 rounded bg-white/5 border border-white/10">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassSection>
          </motion.div>

          {/* Call to Action */}
          <motion.div
            variants={staggerItem}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Button
              onClick={() => navigate(ROUTES.dashboard)}
              variant="default"
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
            <Button
              onClick={() => navigate(ROUTES.settings)}
              variant="secondary"
            >
              Customize Settings
            </Button>
          </motion.div>

          {/* Status Badge */}
          <motion.div
            variants={staggerItem}
            className="text-center text-sm text-muted-foreground"
          >
            <p>
              Stay tuned for updates! CyberDesk is actively being developed.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
