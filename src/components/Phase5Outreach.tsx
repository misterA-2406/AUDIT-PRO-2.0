import React, { useState, useEffect } from "react";
import { useFunnelStore } from "../store/useFunnelStore";
import { motion, AnimatePresence } from "motion/react";
import { 
  Lock, ArrowLeft, Mail, MessageCircle, Instagram, Globe, Sparkles,
  Copy, Check, Send, AlertCircle, FileText, Calendar, CheckSquare, MessageSquareText
} from "lucide-react";
import { toast } from "sonner";

export default function Phase5Outreach() {
  const { leads, audits, selectedLeadId, setPhase } = useFunnelStore();

  const [channel, setChannel] = useState<"WhatsApp" | "Email" | "Instagram">("WhatsApp");
  const [tone, setTone] = useState<"English" | "Hinglish">("English");
  const [loading, setLoading] = useState(false);
  const [outreach, setOutreach] = useState<{ day1: string; day3: string } | null>(null);
  const [copied1, setCopied1] = useState(false);
  const [copied3, setCopied3] = useState(false);

  const targetLead = leads.find((l) => l.id === selectedLeadId);
  const targetAudit = targetLead ? audits[targetLead.id] : null;

  // Phase gating
  if (!selectedLeadId || !targetLead || !targetAudit) {
    return (
      <div className="bg-card-cream rounded-3xl border border-secondary-accent/50 p-16 flex flex-col items-center justify-center text-center space-y-5 shadow-xs max-w-xl mx-auto" id="phase-5-locked">
        <div className="w-16 h-16 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center text-destructive-clay">
          <Lock className="w-8 h-8 animate-bounce" />
        </div>
        <div className="space-y-2">
          <h3 className="font-display font-extrabold text-xl text-foreground-deep">
            Phase 5 Locked: Client Unselected
          </h3>
          <p className="text-sm text-foreground-deep/60 leading-relaxed">
            Choose a target local business from Phase 3 (Rank Prospects) first to generate and automate specific personalized client outreach scripts.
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

  // Fetch customizable outreach scripts from Server-Side Gemini API
  useEffect(() => {
    let active = true;

    async function fetchScripts() {
      setLoading(true);
      try {
        const dummyPrototype = `https://leadlaunch.io/preview-${targetLead.id}`;
        const res = await fetch("/api/generate-outreach", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lead: targetLead,
            audit: targetAudit,
            channel,
            tone,
            prototypeUrl: dummyPrototype,
          }),
        });
        const data = await res.json();

        if (active && data.success && data.outreach) {
          setOutreach(data.outreach);
        }
      } catch (err) {
        console.error("Failed to load outreach scripts:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchScripts();

    return () => {
      active = false;
    };
  }, [selectedLeadId, channel, tone]);

  const handleCopy = (text: string, isDay1: boolean) => {
    navigator.clipboard.writeText(text);
    if (isDay1) {
      setCopied1(true);
      setTimeout(() => setCopied1(false), 2000);
    } else {
      setCopied3(true);
      setTimeout(() => setCopied3(false), 2000);
    }
    toast.success("Outreach script copied to clipboard!", {
      description: "Ready to paste, customize, and transmit.",
    });
  };

  return (
    <div className="space-y-6" id="phase-5-wrapper">
      {/* Target header */}
      <div className="bg-card-cream rounded-2xl border border-secondary-accent/50 p-5 shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-primary-accent tracking-wider font-mono">
            Outreach Channels Console
          </span>
          <h3 className="font-display font-extrabold text-lg text-foreground-deep">
            Sales & Close Strategy for {targetLead.name}
          </h3>
          <p className="text-xs text-foreground-deep/60 mt-0.5">
            Targeting: <strong className="text-foreground-deep">{targetLead.phone || targetLead.email || "Social handles"}</strong> | Audited Gap: {targetAudit.biggestGap}
          </p>
        </div>
        <div className="text-xs font-mono font-bold text-rose-600 bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 animate-pulse">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Losing ₹{targetAudit.estLostRevenuePerMonth.toLocaleString()}/mo</span>
        </div>
      </div>

      {/* Control selectors */}
      <div className="bg-card-cream border border-secondary-accent/50 rounded-2xl p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Channel Selection */}
        <div className="space-y-1.5">
          <span className="text-[10px] uppercase font-bold text-foreground-deep/50 block tracking-wider">
            Communication Channel
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setChannel("WhatsApp")}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                channel === "WhatsApp"
                  ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                  : "bg-background-warm text-foreground-deep/70 border-secondary-accent/40 hover:bg-secondary-accent/20"
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Chat</span>
            </button>
            <button
              onClick={() => setChannel("Email")}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                channel === "Email"
                  ? "bg-blue-50 border-blue-500 text-blue-800"
                  : "bg-background-warm text-foreground-deep/70 border-secondary-accent/40 hover:bg-secondary-accent/20"
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Direct Email</span>
            </button>
            <button
              onClick={() => setChannel("Instagram")}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                channel === "Instagram"
                  ? "bg-rose-50 border-rose-500 text-rose-800"
                  : "bg-background-warm text-foreground-deep/70 border-secondary-accent/40 hover:bg-secondary-accent/20"
              }`}
            >
              <Instagram className="w-4 h-4" />
              <span>Instagram DM</span>
            </button>
          </div>
        </div>

        {/* Tone Selection */}
        <div className="space-y-1.5">
          <span className="text-[10px] uppercase font-bold text-foreground-deep/50 block tracking-wider">
            Copywriting Pitch Tone
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setTone("English")}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                tone === "English"
                  ? "bg-primary-accent border-primary-accent text-card-cream"
                  : "bg-background-warm text-foreground-deep/70 border-secondary-accent/40 hover:bg-secondary-accent/20"
              }`}
            >
              <span>Professional English</span>
            </button>
            <button
              onClick={() => setTone("Hinglish")}
              className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                tone === "Hinglish"
                  ? "bg-primary-accent border-primary-accent text-card-cream"
                  : "bg-background-warm text-foreground-deep/70 border-secondary-accent/40 hover:bg-secondary-accent/20"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Conversational Hinglish</span>
            </button>
          </div>
        </div>
      </div>

      {/* TWO SEQUECE STEPS LAYOUT (DAY 1 AND DAY 3) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* DAY 1 - Initial Contact */}
        <div className="bg-card-cream border border-secondary-accent/50 rounded-2xl shadow-xs p-5 flex flex-col justify-between min-h-[420px]">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5 text-xs font-bold font-mono text-primary-accent bg-secondary-accent/50 py-1 px-3 rounded-full">
                <Calendar className="w-3.5 h-3.5 text-primary-accent" />
                <span>SEQUENCE STEP 1: DAY 1</span>
              </span>
              <span className="text-[11px] text-foreground-deep/50 font-bold uppercase tracking-wide">
                Initial Hook Pitch
              </span>
            </div>

            <div className="space-y-0.5">
              <h4 className="font-display font-extrabold text-[#2A2E2C] text-sm flex items-center gap-1">
                <MessageSquareText className="w-4 h-4 text-primary-accent" />
                <span>Conversion Showcase Launch</span>
              </h4>
              <p className="text-[11px] text-foreground-deep/60 leading-normal">
                Presents their massive ratings/reputation, diagnostic tech failures, and exposes the beautiful prototype preview links.
              </p>
            </div>

            {/* Generated Script Block */}
            <div className="relative">
              {loading ? (
                <div className="h-[260px] bg-[#FAF8F5] border border-secondary-accent/20 rounded-xl flex flex-col items-center justify-center text-xs text-foreground-deep/50 gap-2">
                  <div className="w-5 h-5 border-2 border-primary-accent border-t-transparent rounded-full animate-spin"></div>
                  <span>Drafting localized hooks...</span>
                </div>
              ) : outreach ? (
                <div className="bg-[#FAF8F5] border border-secondary-accent/20 rounded-xl p-4 font-normal text-xs text-foreground-deep/85 leading-relaxed h-[260px] overflow-y-auto whitespace-pre-wrap select-text">
                  {outreach.day1}
                </div>
              ) : (
                <div className="h-[260px] bg-[#FAF8F5] border border-dashed border-secondary-accent rounded-xl flex items-center justify-center text-xs text-foreground-deep/40">
                  Data Loading Fail
                </div>
              )}
            </div>
          </div>

          {outreach && (
            <button
              onClick={() => handleCopy(outreach.day1, true)}
              className="mt-4 w-full bg-secondary-accent hover:opacity-90 text-foreground-deep font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-secondary-accent"
            >
              {copied1 ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-primary-accent" />}
              <span>{copied1 ? "Day 1 Copied!" : "Copy Day 1 Outreach Script"}</span>
            </button>
          )}
        </div>

        {/* DAY 3 - Urgency Follow-up */}
        <div className="bg-card-cream border border-secondary-accent/50 rounded-2xl shadow-xs p-5 flex flex-col justify-between min-h-[420px]">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5 text-xs font-bold font-mono text-destructive-clay bg-red-50 border border-red-100 py-1 px-3 rounded-full">
                <CheckSquare className="w-3.5 h-3.5" />
                <span>SEQUENCE STEP 2: DAY 3</span>
              </span>
              <span className="text-[11px] text-foreground-deep/50 font-bold uppercase tracking-wide">
                Trust & Urgency
              </span>
            </div>

            <div className="space-y-0.5">
              <h4 className="font-display font-extrabold text-[#2A2E2C] text-sm flex items-center gap-1">
                <Send className="w-4 h-4 text-destructive-clay" />
                <span>The Mobile Pipeline Lever</span>
              </h4>
              <p className="text-[11px] text-foreground-deep/60 leading-normal">
                Highlights local competitive density, patient capture loss speeds, and proposes a direct scheduled discovery dial.
              </p>
            </div>

            {/* Generated Script Block */}
            <div className="relative">
              {loading ? (
                <div className="h-[260px] bg-[#FAF8F5] border border-secondary-accent/20 rounded-xl flex flex-col items-center justify-center text-xs text-foreground-deep/50 gap-2">
                  <div className="w-5 h-5 border-2 border-destructive-clay border-t-transparent rounded-full animate-spin"></div>
                  <span>Constructing agency assets...</span>
                </div>
              ) : outreach ? (
                <div className="bg-[#FAF8F5] border border-secondary-accent/20 rounded-xl p-4 font-normal text-xs text-foreground-deep/85 leading-relaxed h-[260px] overflow-y-auto whitespace-pre-wrap select-text">
                  {outreach.day3}
                </div>
              ) : (
                <div className="h-[260px] bg-[#FAF8F5] border border-dashed border-secondary-accent rounded-xl flex items-center justify-center text-xs text-foreground-deep/40">
                  Data Loading Fail
                </div>
              )}
            </div>
          </div>

          {outreach && (
            <button
              onClick={() => handleCopy(outreach.day3, false)}
              className="mt-4 w-full bg-secondary-accent hover:opacity-90 text-foreground-deep font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-secondary-accent"
            >
              {copied3 ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-primary-accent" />}
              <span>{copied3 ? "Day 3 Copied!" : "Copy Day 3 Follow-up Script"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
