import React from "react";
import { useFunnelStore } from "./store/useFunnelStore";
import { motion, AnimatePresence } from "motion/react";
import { Toaster } from "sonner";
import { 
  Sparkles, RotateCcw, Compass, Search, Zap, Trophy, 
  Tv, Send, Lock, ChevronRight, CheckCircle2 
} from "lucide-react";

import Phase1Scrape from "./components/Phase1Scrape";
import Phase2Audit from "./components/Phase2Audit";
import Phase3Rank from "./components/Phase3Rank";
import Phase4Build from "./components/Phase4Build";
import Phase5Outreach from "./components/Phase5Outreach";

export default function App() {
  const { currentPhase, leads, audits, selectedLeadId, setPhase, resetStore } = useFunnelStore();

  const targetLead = leads.find((l) => l.id === selectedLeadId);

  // Phases setup
  const phases = [
    { id: 1, name: "Scrape Leads", icon: Search },
    { id: 2, name: "Business Audit", icon: Zap },
    { id: 3, name: "Rank Prospects", icon: Trophy },
    { id: 4, name: "Generate Preview", icon: Tv, requiresTarget: true },
    { id: 5, name: "Outreach Sequences", icon: Send, requiresTarget: true },
  ];

  const handleStepClick = (phaseId: number) => {
    const phaseConf = phases.find((p) => p.id === phaseId);
    if (phaseConf?.requiresTarget && !selectedLeadId) {
      // Allow heading there so they see the polished Lock gate Screen state with interactive CTAs
      setPhase(phaseId as any);
      return;
    }
    setPhase(phaseId as any);
  };

  const activePhaseComponent = () => {
    switch (currentPhase) {
      case 1:
        return <Phase1Scrape />;
      case 2:
        return <Phase2Audit />;
      case 3:
        return <Phase3Rank />;
      case 4:
        return <Phase4Build />;
      case 5:
        return <Phase5Outreach />;
      default:
        return <Phase1Scrape />;
    }
  };

  return (
    <div className="min-h-screen bg-background-warm selection:bg-secondary-accent/50 selection:text-primary-accent flex flex-col justify-between" id="applet-root">
      {/* Toast Notification Container */}
      <Toaster position="bottom-right" richColors theme="light" />

      {/* STICKY BLUR OVERLAY HEADER */}
      <header className="sticky top-0 z-40 bg-background-warm/85 backdrop-blur-md border-b border-secondary-accent/40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo & title context */}
          <div className="flex items-center gap-3 select-none">
            <div className="w-9 h-9 rounded-xl bg-primary-accent flex items-center justify-center text-card-cream shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-black text-xl text-foreground-deep tracking-tight flex items-center gap-1.5 leading-none">
                <span>Lead</span>
                <ChevronRight className="w-4 h-4 text-primary-accent/40" />
                <span>Launch</span>
              </h1>
              <p className="text-[10px] font-semibold text-primary-accent tracking-wider uppercase mt-1">
                Local Freelance Agency Funnel
              </p>
            </div>
          </div>

          {/* Quick Metrics Ribbon & Funnel Controls */}
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="hidden sm:flex items-center gap-3 bg-card-cream border border-secondary-accent/30 rounded-xl py-1.5 px-3 shadow-xs font-mono">
              <div className="text-left">
                <span className="text-[9px] block text-foreground-deep/50 font-bold uppercase leading-none">
                  Scraped leads
                </span>
                <span className="font-extrabold text-foreground-deep">
                  {leads.length}
                </span>
              </div>
              <span className="w-[1px] h-6 bg-secondary-accent/40 block"></span>
              <div className="text-left">
                <span className="text-[9px] block text-foreground-deep/50 font-bold uppercase leading-none">
                  Audits Done
                </span>
                <span className="font-extrabold text-foreground-deep">
                  {Object.keys(audits).length}
                </span>
              </div>
              <span className="w-[1px] h-6 bg-secondary-accent/40 block"></span>
              <div className="text-left">
                <span className="text-[9px] block text-foreground-deep/50 font-bold uppercase leading-none">
                  Client Target
                </span>
                <span className={`font-semibold ${selectedLeadId ? "text-primary-accent" : "text-foreground-deep/40"}`}>
                  {targetLead ? targetLead.name.substring(0, 15) + "..." : "None Active"}
                </span>
              </div>
            </div>

            {/* Reset funnel utility */}
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to completely clear agency state and start a new acquisition loop?")) {
                  resetStore();
                }
              }}
              className="bg-card-cream hover:bg-secondary-accent text-foreground-deep/80 border border-secondary-accent/50 hover:border-secondary-accent rounded-xl py-2 px-3.5 flex items-center gap-1.5 font-semibold transition-all shadow-xs cursor-pointer select-none"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Funnel</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        
        {/* HORIZONTAL STEPPER UI */}
        <section className="bg-card-cream border border-secondary-accent/50 rounded-2xl p-4 shadow-sm w-full" id="funnel-stepper">
          <div className="flex flex-col md:flex-row items-stretch justify-between gap-1.5">
            {phases.map((phase, index) => {
              const PhaseIcon = phase.icon;
              const isActive = currentPhase === phase.id;
              const isPast = currentPhase > phase.id;
              const isGated = phase.requiresTarget && !selectedLeadId;

              return (
                <React.Fragment key={phase.id}>
                  {/* Step Item */}
                  <div
                    onClick={() => handleStepClick(phase.id)}
                    className={`flex-1 flex items-center gap-3.5 p-3 rounded-xl cursor-pointer transition-all ${
                      isActive
                        ? "bg-secondary-accent border border-primary-accent/50 text-foreground-deep font-bold shadow-xs"
                        : "hover:bg-background-warm/45 border border-transparent text-foreground-deep/60"
                    }`}
                  >
                    {/* Circle Indicator */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-black shrink-0 ${
                        isActive
                          ? "bg-primary-accent text-card-cream shadow-xs"
                          : isPast
                          ? "bg-emerald-500 text-card-cream"
                          : "bg-background-warm text-foreground-deep/50"
                      }`}
                    >
                      {isPast ? <CheckCircle2 className="w-4 h-4" /> : `0${phase.id}`}
                    </div>

                    <div className="text-left space-y-0.5 min-w-0">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-foreground-deep/50 leading-none">
                        Phase 0{phase.id}
                      </div>
                      <div className="text-xs font-display font-semibold truncate flex items-center gap-1">
                        <span>{phase.name}</span>
                        {isGated && <Lock className="w-3 h-3 text-destructive-clay" />}
                      </div>
                    </div>
                  </div>

                  {/* Horizontal Arrow Spacer */}
                  {index < phases.length - 1 && (
                    <div className="hidden md:flex items-center text-secondary-accent font-black text-xs px-1 hover:cursor-default select-none shrink-0 self-center">
                      →
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </section>

        {/* ACTIVE PHASE BODY (WITH SLIDE ANIMATION ACCENTS) */}
        <div className="relative min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPhase}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="absolute inset-0 w-full"
            >
              <div className="pb-16">{activePhaseComponent()}</div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-secondary-accent/40 bg-[#FAF8F5] py-5 px-6 shrink-0 z-10 w-full select-none text-center">
        <p className="text-[11px] text-foreground-deep/50 font-mono tracking-wider font-semibold">
          LEAD → LAUNCH ENGINE // DESIGNED BY COGNITIVE FREELANCE SYSTEMS // NO COOKIES RECORDED
        </p>
      </footer>
    </div>
  );
}
