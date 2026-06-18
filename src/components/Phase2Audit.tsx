import React, { useState } from "react";
import { useFunnelStore } from "../store/useFunnelStore";
import { AuditResult } from "../types";
import { motion } from "motion/react";
import { Zap, AlertTriangle, ShieldCheck, CheckCircle, Smartphone, Globe, TrendingDown, LayoutGrid, ListFilter, Play } from "lucide-react";
import { toast } from "sonner";

export default function Phase2Audit() {
  const { leads, audits, setAudit, setPhase } = useFunnelStore();
  const [auditingIds, setAuditingIds] = useState<string[]>([]);
  const [bulkMode, setBulkMode] = useState(false);

  if (leads.length === 0) {
    return (
      <div className="bg-card-cream rounded-3xl border border-secondary-accent/50 p-16 flex flex-col items-center justify-center text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-secondary-accent flex items-center justify-center text-primary-accent">
          <AlertTriangle className="w-6 h-6 animate-pulse" />
        </div>
        <div className="space-y-1">
          <h3 className="font-display font-semibold text-lg text-foreground-deep">
            No Active Targets Scraped Yet
          </h3>
          <p className="text-sm text-foreground-deep/60 max-w-md">
            Before executing detailed technical audits, we must harvest target business records in Phase 1.
          </p>
        </div>
        <button
          onClick={() => setPhase(1)}
          className="mt-2 bg-primary-accent hover:opacity-90 text-card-cream font-medium rounded-xl py-2.5 px-6 transition-all text-sm cursor-pointer shadow-md"
        >
          Go Back to Phase 1
        </button>
      </div>
    );
  }

  // Calculate audit statistics
  const auditedCount = Object.keys(audits).length;
  const isAllAudited = auditedCount === leads.length;

  const totalEstLostRev = Object.values(audits).reduce((sum, item) => sum + item.estLostRevenuePerMonth, 0);
  const avgPageSpeed = auditedCount > 0 
    ? Math.round(Object.values(audits).reduce((sum, item) => sum + item.pageSpeedScore, 0) / auditedCount) 
    : 0;

  // Trigger individual lead audit
  const runAudit = async (leadId: string) => {
    if (auditingIds.includes(leadId)) return;
    setAuditingIds((prev) => [...prev, leadId]);

    const lead = leads.find((l) => l.id === leadId);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, lead }),
      });
      const data = await response.json();

      if (data.success && data.audit) {
        setAudit(leadId, data.audit);
        toast.success(`Audit completed for ${lead?.name || "Target"}`);
      } else {
        throw new Error("Audit service failed");
      }
    } catch (err) {
      toast.error(`Automated check failed for ${lead?.name || "Target"}`);
    } finally {
      setAuditingIds((prev) => prev.filter((id) => id !== leadId));
    }
  };

  // Trigger Bulk Audit
  const runBulkAudit = async () => {
    setBulkMode(true);
    const unauditedLeads = leads.filter((lead) => !audits[lead.id]);
    
    if (unauditedLeads.length === 0) {
      toast.info("All current leads have already been thoroughly audited!");
      setBulkMode(false);
      return;
    }

    toast.loading(`Spinning up background workers to audit ${unauditedLeads.length} clinics...`, {
      id: "bulk-audit",
    });

    // Execute concurrently
    const auditPromises = unauditedLeads.map(async (lead) => {
      setAuditingIds((prev) => [...prev, lead.id]);
      try {
        const response = await fetch("/api/audit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ leadId: lead.id, lead }),
        });
        const data = await response.json();
        if (data.success && data.audit) {
          setAudit(lead.id, data.audit);
        }
      } catch (err) {
        console.error("Bulk audit item failed:", lead.id, err);
      } finally {
        setAuditingIds((prev) => prev.filter((id) => id !== lead.id));
      }
    });

    await Promise.all(auditPromises);
    toast.dismiss("bulk-audit");
    toast.success("Bulk performance and SEO audit metrics synchronized successfully!");
    setBulkMode(false);
  };

  const getSpeedColorClass = (score: number, hasWebsite: boolean) => {
    if (!hasWebsite) return "stroke-destructive-clay text-destructive-clay";
    if (score < 50) return "stroke-destructive-clay text-destructive-clay";
    if (score < 70) return "stroke-amber-600 text-amber-600";
    return "stroke-emerald-600 text-emerald-600";
  };

  return (
    <div className="space-y-6" id="phase-2-wrapper">
      {/* Target Audit Operations Panel */}
      <div className="bg-card-cream rounded-2xl border border-secondary-accent/50 p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
          <div className="bg-secondary-accent/50 p-4 rounded-xl flex items-center justify-center">
            <Zap className="w-8 h-8 text-primary-accent" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-foreground-deep">
              Automated Technical Marketing Audit
            </h3>
            <p className="text-xs text-foreground-deep/60 mt-0.5">
              Verify website loads, secure links, metadata configurations, and estimate leaking revenues.
            </p>
          </div>
        </div>

        {/* Global Progress indicators */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-foreground-deep/50 block tracking-wider">
              Audited Status
            </span>
            <span className="text-sm font-bold font-mono">
              {auditedCount} / {leads.length} Leads
            </span>
          </div>
          <button
            onClick={runBulkAudit}
            disabled={bulkMode || isAllAudited}
            className="bg-primary-accent hover:opacity-95 disabled:bg-secondary-accent/80 disabled:cursor-not-allowed text-card-cream font-medium rounded-xl py-2.5 px-5 transition-all text-xs flex items-center gap-2 cursor-pointer shadow-xs"
          >
            {bulkMode ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-card-cream border-t-transparent rounded-full animate-spin"></div>
                <span>Auditing...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Execute Bulk Audit</span>
              </>
            )}
          </button>
        </div>
      </div>

      {auditedCount > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-card-cream border border-secondary-accent/50 rounded-xl p-4 flex gap-3 h-full items-center">
            <TrendingDown className="w-8 h-8 text-destructive-clay" />
            <div>
              <span className="text-[10px] text-foreground-deep/50 uppercase block font-semibold tracking-wider">
                Est. Monthly Leaking Revenue
              </span>
              <span className="text-lg font-bold font-mono text-destructive-clay">
                ₹{totalEstLostRev.toLocaleString()}/mo
              </span>
            </div>
          </div>
          <div className="bg-card-cream border border-secondary-accent/50 rounded-xl p-4 flex gap-3 h-full items-center">
            <Globe className="w-8 h-8 text-primary-accent" />
            <div>
              <span className="text-[10px] text-foreground-deep/50 uppercase block font-semibold tracking-wider">
                Average PageSpeed score
              </span>
              <span className="text-lg font-bold font-mono text-primary-accent">
                {avgPageSpeed}/100
              </span>
            </div>
          </div>
          <div className="bg-card-cream border border-secondary-accent/50 rounded-xl p-4 flex gap-3 h-full items-center">
            <Smartphone className="w-8 h-8 text-yellow-600" />
            <div>
              <span className="text-[10px] text-foreground-deep/50 uppercase block font-semibold tracking-wider">
                Without Fully Mobile Site
              </span>
              <span className="text-lg font-bold font-mono text-yellow-600">
                {leads.filter((l) => !audits[l.id] || !audits[l.id].mobileFriendly).length} Leads
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Leads & Audits */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {leads.map((lead) => {
          const audit: AuditResult | undefined = audits[lead.id];
          const isAuditing = auditingIds.includes(lead.id);

          const radius = 24;
          const circumference = 2 * Math.PI * radius;
          const strokeDashoffset = audit ? circumference - (audit.pageSpeedScore / 100) * circumference : circumference;

          return (
            <div
              key={lead.id}
              className={`bg-card-cream rounded-2xl border transition-all duration-200 shadow-xs flex flex-col justify-between ${
                audit ? "border-secondary-accent" : "border-secondary-accent/30 opacity-80"
              }`}
            >
              {/* Card Header */}
              <div className="p-5 pb-3">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-0.5">
                    <h4 className="font-display font-bold text-sm text-foreground-deep">
                      {lead.name}
                    </h4>
                    <span className="text-[10px] text-foreground-deep/50 font-semibold block uppercase">
                      {lead.category}
                    </span>
                  </div>

                  {/* SVG circular score */}
                  <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="28"
                        cy="28"
                        r={radius}
                        className="stroke-secondary-accent opacity-20"
                        strokeWidth="3.5"
                        fill="transparent"
                      />
                      {audit && (
                        <circle
                          cx="28"
                          cy="28"
                          r={radius}
                          className={`transition-all duration-500 ${getSpeedColorClass(
                            audit.pageSpeedScore,
                            audit.hasWebsite
                          )}`}
                          strokeWidth="3.5"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          fill="transparent"
                        />
                      )}
                    </svg>
                    <span className="absolute text-xs font-bold font-mono">
                      {audit ? (audit.hasWebsite ? audit.pageSpeedScore : "0") : "—"}
                    </span>
                  </div>
                </div>

                {/* Rating Info */}
                <div className="flex items-center gap-2 mt-2 bg-secondary-accent/20 p-2 rounded-lg text-xs leading-none">
                  <span className="text-yellow-600 block">★</span>
                  <span className="font-bold">{lead.rating}</span>
                  <span className="text-foreground-deep/50">|</span>
                  <span className="text-foreground-deep/70">{lead.reviewsCount} Google Reviews</span>
                </div>
              </div>

              {/* Card Body - Display Gaps */}
              <div className="px-5 py-2 flex-grow">
                {isAuditing ? (
                  <div className="flex flex-col items-center justify-center py-6 space-y-2">
                    <div className="w-6 h-6 border-2 border-primary-accent border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs font-mono text-primary-accent">Auditing elements...</span>
                  </div>
                ) : audit ? (
                  <div className="space-y-4 pt-1 border-t border-secondary-accent/10">
                    {/* Est Monthly Leaks in INR */}
                    <div className="flex justify-between items-center bg-rose-50/50 p-2 rounded-xl border border-rose-100">
                      <span className="text-[10px] uppercase font-bold text-destructive-clay">
                        Est. Revenue Leak
                      </span>
                      <span className="text-xs font-bold font-mono text-destructive-clay">
                        ₹{audit.estLostRevenuePerMonth.toLocaleString()} / mo
                      </span>
                    </div>

                    {/* Bullet Gaps */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-bold text-foreground-deep/40 block">
                        Observed Technical Gaps
                      </span>
                      <ul className="space-y-1 text-[11px] leading-relaxed text-foreground-deep/80 pl-1.5">
                        {audit.gaps.map((gap, gIdx) => (
                          <li key={gIdx} className="flex gap-1.5 items-start">
                            <span className="text-destructive-clay font-bold mt-0.5 select-none">•</span>
                            <span>{gap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Bold Italicized Insight Section */}
                    <div className="bg-secondary-accent/35 rounded-xl p-3 border border-secondary-accent italic text-[11px] text-foreground-deep/85 leading-relaxed">
                      <strong>Failure Point:</strong> "{audit.biggestGap}"
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center p-8 bg-[#FAF8F5] border border-dashed border-secondary-accent rounded-xl text-xs text-foreground-deep/50 mt-1">
                    Pending Scrape System Check
                  </div>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 bg-[#FAF8F5] border-t border-secondary-accent/30 rounded-b-2xl mt-4 flex justify-between items-center">
                <span className="text-[10px] font-mono text-foreground-deep/50 uppercase">
                  {lead.phone ? "✓ Reachable Info" : "⚠ Sparse Reach"}
                </span>

                <button
                  onClick={() => runAudit(lead.id)}
                  disabled={isAuditing}
                  className="bg-secondary-accent hover:bg-secondary-accent/80 text-foreground-deep font-semibold text-[10px] px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                >
                  {audit ? "Re-Audit Live" : "Run Audit Now"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
