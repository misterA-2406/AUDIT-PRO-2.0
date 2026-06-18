import React, { useState, useEffect } from "react";
import { useFunnelStore } from "../store/useFunnelStore";
import { motion, AnimatePresence } from "motion/react";
import { 
  Lock, ArrowLeft, Terminal, Copy, Check, ExternalLink, Tablet, 
  Monitor, Smartphone, Sparkles, MessageSquareCode, Settings, FileSpreadsheet, ShieldAlert
} from "lucide-react";
import { toast } from "sonner";

export default function Phase4Build() {
  const { leads, audits, selectedLeadId, setPhase } = useFunnelStore();

  const [builderTool, setBuilderTool] = useState("v0.dev");
  const [designPhilosophy, setDesignPhilosophy] = useState("Premium Minimalist");
  const [rawPrompt, setRawPrompt] = useState("");
  const [loadingPrompt, setLoadingPrompt] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [typedPrompt, setTypedPrompt] = useState("");

  const targetLead = leads.find((l) => l.id === selectedLeadId);
  const targetAudit = targetLead ? audits[targetLead.id] : null;

  // Phase gating
  if (!selectedLeadId || !targetLead || !targetAudit) {
    return (
      <div className="bg-card-cream rounded-3xl border border-secondary-accent/50 p-16 flex flex-col items-center justify-center text-center space-y-5 shadow-xs max-w-xl mx-auto" id="phase-4-locked">
        <div className="w-16 h-16 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center text-destructive-clay">
          <Lock className="w-8 h-8 animate-bounce" />
        </div>
        <div className="space-y-2">
          <h3 className="font-display font-extrabold text-xl text-foreground-deep">
            Phase 4 Locked: Client Unselected
          </h3>
          <p className="text-sm text-foreground-deep/60 leading-relaxed">
            You must choose an active target client from Phase 3 to generate customized prompt codes and mock previews for their business gaps.
          </p>
        </div>
        <button
          onClick={() => setPhase(3)}
          className="bg-primary-accent hover:opacity-90 text-card-cream font-bold rounded-xl py-2.5 px-6 transition-all text-sm cursor-pointer shadow-md inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Phase 3: Rank Prospects</span>
        </button>
      </div>
    );
  }

  // Fetch customizable prompt from the backend server using Gemini!
  useEffect(() => {
    let active = true;

    async function fetchPrompt() {
      setLoadingPrompt(true);
      setTypedPrompt("");
      setRawPrompt("");

      try {
        const res = await fetch("/api/generate-prompt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lead: targetLead,
            audit: targetAudit,
            builderTool,
          }),
        });
        const data = await res.json();

        if (active && data.success && data.prompt) {
          setRawPrompt(data.prompt);

          // Fun typewriter rendering effect
          let i = 0;
          const fullText = data.prompt;
          const speed = 4; // chars speed
          
          // Let's stream character chunks instead of 1-by-1 to avoid lag on large prompts
          const interval = setInterval(() => {
            if (i < fullText.length) {
              const chunk = fullText.substring(0, i + 8);
              setTypedPrompt(chunk);
              i += 8;
            } else {
              setTypedPrompt(fullText);
              clearInterval(interval);
            }
          }, 15);

          return () => clearInterval(interval);
        }
      } catch (err) {
        console.error("Failed to load prompt:", err);
      } finally {
        setLoadingPrompt(false);
      }
    }

    fetchPrompt();

    return () => {
      active = false;
    };
  }, [selectedLeadId, builderTool]);

  const handleCopy = () => {
    navigator.clipboard.writeText(rawPrompt);
    setCopied(true);
    toast.success("Target Workspace build prompt copied to clipboard!", {
      description: `Targeting: ${builderTool}`,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const builders = [
    { id: "v0.dev", name: "v0.dev (Vercel)" },
    { id: "Bolt.new", name: "Bolt.new" },
    { id: "Claude Code", name: "Claude Code" },
    { id: "Lovable.dev", name: "Lovable.dev" },
    { id: "Cursor", name: "Cursor / Windsurf" },
  ];

  return (
    <div className="space-y-6" id="phase-4-wrapper">
      {/* Target Info Segment */}
      <div className="bg-card-cream rounded-2xl border border-secondary-accent/50 p-5 shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-primary-accent tracking-wider font-mono">
            Active Generation Concept
          </span>
          <h3 className="font-display font-extrabold text-lg text-foreground-deep">
            {targetLead.name}
          </h3>
          <p className="text-xs text-foreground-deep/60 mt-0.5">
            Category: <strong className="text-foreground-deep">{targetLead.category}</strong> | Based in Mumbai | Verified Rating: {targetLead.rating}★ ({targetLead.reviewsCount} reviews)
          </p>
        </div>
        <div className="flex gap-2">
          {/* Viewport Toggles for the Mock Container */}
          <button
            onClick={() => setViewportMode("desktop")}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              viewportMode === "desktop"
                ? "bg-primary-accent text-card-cream border-primary-accent"
                : "bg-background-warm text-foreground-deep/70 border-secondary-accent hover:bg-secondary-accent/20"
            }`}
            title="Desktop Mode"
          >
            <Monitor className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => setViewportMode("mobile")}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              viewportMode === "mobile"
                ? "bg-primary-accent text-card-cream border-primary-accent"
                : "bg-background-warm text-foreground-deep/70 border-secondary-accent hover:bg-secondary-accent/20"
            }`}
            title="Mobile View"
          >
            <Smartphone className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Main Double Split Screen Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Hand Column: AI Builder Tool Prompts Configuration (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-card-cream rounded-2xl border border-secondary-accent/50 shadow-xs p-5 flex flex-col justify-between flex-1">
            <div className="space-y-4">
              <div>
                <h4 className="font-display font-bold text-sm text-foreground-deep flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-primary-accent" />
                  <span>Target AI Builder tool Setup</span>
                </h4>
                <p className="text-[11px] text-foreground-deep/60 mt-1">
                  We generate specialized, highly diagnostic prompts designed specifically to plug gaps found in audits.
                </p>
              </div>

              {/* Developer tool builder select slider */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-foreground-deep/60 block">
                  Select Target Workspace Link
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {builders.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setBuilderTool(b.id)}
                      className={`py-2 px-3 rounded-xl border text-left transition-all text-xs font-semibold cursor-pointer select-none ${
                        builderTool === b.id
                          ? "bg-secondary-accent border-primary-accent text-primary-accent"
                          : "bg-background-warm/55 text-foreground-deep/75 border-secondary-accent/40 hover:bg-secondary-accent/20"
                      }`}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Style configuration */}
              <div className="space-y-1.5 pt-1">
                <label className="text-[10px] uppercase font-bold text-foreground-deep/60 block">
                  Design & Branding Style
                </label>
                <select
                  value={designPhilosophy}
                  onChange={(e) => setDesignPhilosophy(e.target.value)}
                  className="w-full bg-background-warm text-foreground-deep text-xs rounded-xl py-2 px-3 border border-secondary-accent focus:outline-hidden appearance-none cursor-pointer font-medium"
                >
                  <option value="Premium Minimalist">Cosmic Minimalist (Warm Soft-Greens & Earthy Ivory)</option>
                  <option value="Modern Corporate">Sleek High-End Clinical (Emerald Greens & Soft Whites)</option>
                  <option value="Warm Editorial">Earthy Heritage (Terracotta & Sand Clay)</option>
                  <option value="Playful Artistic">Fresh Vibrant (Sage & Ivory)</option>
                </select>
              </div>

              {/* Console Output Block */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase font-bold text-foreground-deep/60 block font-mono">
                    Diagnostic AI Prompt Code
                  </label>
                  {rawPrompt && (
                    <button
                      onClick={handleCopy}
                      className="text-primary-accent hover:opacity-80 text-[11px] font-bold flex items-center gap-1 cursor-pointer select-none"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? "Copied" : "Copy Prompt Code"}</span>
                    </button>
                  )}
                </div>

                <div className="relative bg-[#2A2E2C] text-slate-100 rounded-xl p-4 font-mono text-[11px] leading-relaxed h-[240px] overflow-y-auto border border-secondary-accent shadow-inner select-all">
                  {loadingPrompt && typedPrompt === "" ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 bg-[#2A2E2C]/90 text-slate-400">
                      <div className="w-4 h-4 border-2 border-primary-accent border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-[11px]">Computing gap parameters...</span>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap select-all">
                      {typedPrompt}
                      {!loadingPrompt && typedPrompt.length < rawPrompt.length && (
                        <span className="inline-block w-1.5 h-3 ml-0.5 bg-primary-accent animate-pulse" />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleCopy}
              disabled={loadingPrompt || !rawPrompt}
              className="mt-4 w-full bg-primary-accent hover:opacity-95 text-card-cream font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer select-none"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Unified System Prompt Code</span>
            </button>
          </div>
        </div>

        {/* Right Hand Column: Responsive Mock Web Sandbox (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="bg-card-cream rounded-2xl border border-secondary-accent/50 shadow-xs overflow-hidden flex flex-col flex-grow min-h-[480px]">
            {/* Window bar */}
            <div className="bg-[#FAF8F5] border-b border-secondary-accent/30 px-4 py-3 flex justify-between items-center shrink-0">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-400 block"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-400 block"></span>
                <span className="w-3 h-3 rounded-full bg-green-400 block"></span>
              </div>
              <div className="bg-background-warm text-[10px] text-foreground-deep/50 py-1 px-4 rounded-lg font-mono truncate max-w-[280px] border border-secondary-accent/40 select-all">
                https://{targetLead.name.toLowerCase().replace(/\s+/g, "")}.in
              </div>
              <div className="flex gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" title="Secure Link Corrected"></div>
              </div>
            </div>

            {/* Sandbox viewport container frame */}
            <div className="bg-background-warm/65 flex-grow p-4 overflow-y-auto flex items-center justify-center">
              <motion.div
                layout
                className={`bg-[#FDFBF9] shadow-lg border border-secondary-accent/40 transition-all duration-300 overflow-y-auto relative ${
                  viewportMode === "mobile" 
                    ? "w-[330px] h-[440px] rounded-2xl" 
                    : "w-full h-full rounded-xl min-h-[380px]"
                }`}
              >
                {/* Micro Landing Page Mock content */}
                <div className="font-sans antialiased select-none">
                  {/* Mini-Header navigation */}
                  <header className="px-4 py-3 border-b border-secondary-accent/20 flex justify-between items-center bg-[#FDFBF9]/80 sticky top-0 backdrop-blur-sm z-20">
                    <span className="font-display font-extrabold text-[12px] text-foreground-deep tracking-tight flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-primary-accent" />
                      {targetLead.name.replace("Clinic", "").replace("Studio", "")}
                    </span>
                    <button className="bg-primary-accent text-card-cream font-bold text-[10px] px-2.5 py-1.5 rounded-lg">
                      Book consult
                    </button>
                  </header>

                  {/* Hero content */}
                  <section className="px-6 py-8 text-center space-y-3 bg-gradient-to-b from-[#FFFDFB] to-[#FDFBF9]">
                    <span className="inline-flex items-center gap-1 py-0.5 px-2 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-widest leading-none">
                      ★ Verified {targetLead.rating}★ clinic
                    </span>
                    <h2 className="font-display font-black text-xl text-foreground-deep tracking-tight leading-tight">
                      Experience Premier Care at {targetLead.name}
                    </h2>
                    <p className="text-xs text-foreground-deep/60 leading-relaxed max-w-sm mx-auto">
                      Delivering elite care tailored to your absolute well-being. Grounded on {targetLead.reviewsCount} outstanding patient testimonials.
                    </p>
                    <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
                      <a
                        href={`https://wa.me/${targetLead.whatsapp || "919999999999"}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] px-4 py-2 rounded-xl flex items-center justify-center gap-1 shadow-sm"
                      >
                        <MessageSquareCode className="w-3.5 h-3.5" />
                        <span>Book via WhatsApp Chat</span>
                      </a>
                    </div>
                  </section>

                  {/* DIAGNOSTIC FIX BAR */}
                  <section className="bg-emerald-50/50 border-y border-emerald-100 p-3 flex flex-wrap gap-3 items-center justify-center text-[10px] text-emerald-800">
                    <span className="flex items-center gap-1 font-semibold">
                      <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                      <span>100% Fully Secure HTTPS</span>
                    </span>
                    <span className="flex items-center gap-1 font-semibold">
                      <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                      <span>Loaded under 0.4s</span>
                    </span>
                    <span className="flex items-center gap-1 font-semibold">
                      <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                      <span>Local SEO Schema Built-in</span>
                    </span>
                  </section>

                  {/* Reviews widget embed mock */}
                  <section className="p-6 bg-white space-y-4">
                    <h3 className="font-display font-bold text-xs text-[#2A2E2C] uppercase tracking-wider text-center">
                      What our Patients Say
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="bg-[#FAF8F5] border border-secondary-accent/20 rounded-xl p-3 space-y-1.5 text-left">
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] font-bold text-foreground-deep">Ananya Sharma</span>
                          <span className="text-[10px] text-yellow-600">★★★★★</span>
                        </div>
                        <p className="text-[10px] text-foreground-deep/75 leading-relaxed italic">
                          "Absolutely beautiful Clinic experience! The care, attention to detail, and support is unmatched. Best booking process on WhatsApp!"
                        </p>
                      </div>
                      <div className="bg-[#FAF8F5] border border-secondary-accent/20 rounded-xl p-3 space-y-1.5 text-left">
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] font-bold text-foreground-deep">Rohan Mehta</span>
                          <span className="text-[10px] text-yellow-600">★★★★★</span>
                        </div>
                        <p className="text-[10px] text-foreground-deep/75 leading-relaxed italic">
                          "Highly recommended facilities. Scheduling through the quick launch links made booking consultations stress-free."
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* Contact footer with mock maps */}
                  <footer className="bg-[#2A2E2C] text-slate-300 p-6 text-center space-y-3">
                    <div className="text-[11px] space-y-1 text-slate-400">
                      <p className="font-bold text-slate-200">📍 {targetLead.name}</p>
                      <p>{targetLead.address}</p>
                      <p>Call: {targetLead.phone || "+91 99999 99999"}</p>
                    </div>
                    <div className="text-[9px] text-slate-500 font-mono">
                      © {new Date().getFullYear()} {targetLead.name}. All Rights Reserved.
                    </div>
                  </footer>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
