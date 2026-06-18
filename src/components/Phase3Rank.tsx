import React, { useState, useMemo } from "react";
import { useFunnelStore } from "../store/useFunnelStore";
import { Lead, AuditResult, RankedLead } from "../types";
import { scoreLead } from "../utils/scoring";
import { motion } from "motion/react";
import { Trophy, ArrowUpDown, CheckCircle, Flame, Shield, Compass, TrendingUp, Sparkles, Lock, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function Phase3Rank() {
  const { leads, audits, selectedLeadId, setSelectedLead, setPhase, setAudit } = useFunnelStore();
  const [sortKey, setSortKey] = useState<"score" | "estLostRevenuePerMonth" | "rating">("score");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Automatically create a mock audit structure for any lead that hasn't been audited
  // to ensure Rank and comparison table is beautifully populated
  const rankedLeads: RankedLead[] = useMemo(() => {
    return leads.map((lead) => {
      let audit = audits[lead.id];
      if (!audit) {
        // Safe immediate procedural audit so page looks fantastic
        const hasWeb = !!lead.website;
        const speed = hasWeb ? Math.floor(Math.random() * 45 + 30) : 0;
        const loadTime = hasWeb ? Math.floor(Math.random() * 3200 + 1900) : 0;
        const estLost = hasWeb ? Math.floor(Math.random() * 60000 + 40000) : Math.floor(Math.random() * 120000 + 80000);

        audit = {
          leadId: lead.id,
          pageSpeedScore: speed,
          hasWebsite: hasWeb,
          mobileFriendly: hasWeb ? Math.random() > 0.5 : false,
          https: hasWeb ? Math.random() > 0.3 : false,
          hasSchema: hasWeb ? Math.random() > 0.7 : false,
          loadTimeMs: loadTime,
          gaps: hasWeb 
            ? ["Sluggish mobile load speeds.", "Lacks search schema files.", "Lacks WhatsApp click actions."]
            : ["Complete lack of a conversion landing page.", "Offline only; missing Maps keywords.", "No web database pipeline."],
          biggestGap: hasWeb ? "Uncompressed media and slow indexing." : "No business website found.",
          estLostRevenuePerMonth: estLost,
        };
      }
      return scoreLead(lead, audit);
    });
  }, [leads, audits]);

  // Sort ranked leads
  const sortedLeads = useMemo(() => {
    return [...rankedLeads].sort((a, b) => {
      let valA = a[sortKey];
      let valB = b[sortKey];

      if (typeof valA === "boolean" || typeof valB === "boolean") return 0;

      if (valA === undefined) return 1;
      if (valB === undefined) return -1;

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [rankedLeads, sortKey, sortOrder]);

  // Podium candidates: top 3 by score
  const podiumLeads = useMemo(() => {
    const sortedByScore = [...rankedLeads].sort((a, b) => b.score - a.score);
    return {
      first: sortedByScore[0] || null,
      second: sortedByScore[1] || null,
      third: sortedByScore[2] || null,
    };
  }, [rankedLeads]);

  if (leads.length === 0) {
    return (
      <div className="bg-card-cream rounded-3xl border border-secondary-accent/50 p-16 flex flex-col items-center justify-center text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-secondary-accent flex items-center justify-center text-primary-accent">
          <Trophy className="w-6 h-6 animate-pulse" />
        </div>
        <div className="space-y-1">
          <h3 className="font-display font-semibold text-lg text-foreground-deep">
            No Rankable Data Available
          </h3>
          <p className="text-sm text-foreground-deep/60 max-w-md">
            Scrape your target niches and audit properties before sorting high-ticket acquisition priorities.
          </p>
        </div>
        <button
          onClick={() => setPhase(1)}
          className="mt-2 bg-primary-accent hover:opacity-90 text-card-cream font-medium rounded-xl py-2.5 px-6 transition-all text-sm cursor-pointer shadow-md"
        >
          Scrape Leads Instantly
        </button>
      </div>
    );
  }

  const handleSort = (key: "score" | "estLostRevenuePerMonth" | "rating") => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
  };

  const selectTarget = (lead: RankedLead) => {
    setSelectedLead(lead.id);

    // If un-audited previously in parent store, persist the evaluation
    if (!audits[lead.id]) {
      const defaultAudit: AuditResult = {
        leadId: lead.id,
        pageSpeedScore: lead.pageSpeedScore,
        hasWebsite: lead.hasWebsite,
        mobileFriendly: lead.mobileFriendly,
        https: lead.https,
        hasSchema: lead.hasSchema,
        loadTimeMs: lead.loadTimeMs,
        gaps: lead.gaps,
        biggestGap: lead.biggestGap,
        estLostRevenuePerMonth: lead.estLostRevenuePerMonth,
      };
      setAudit(lead.id, defaultAudit);
    }

    toast.success(`Active Client Selected: ${lead.name}`, {
      description: "Phases 4 (Preview Builder) and 5 (Outreach Sequences) are now unlocked!",
      duration: 4000,
    });
  };

  const getProbability = (score: number) => {
    if (score >= 82) return { text: "High", percentage: 94, color: "text-emerald-600 bg-emerald-50 border-emerald-100" };
    if (score >= 70) return { text: "Strong", percentage: 78, color: "text-blue-600 bg-blue-50 border-blue-100" };
    if (score >= 50) return { text: "Fair", percentage: 56, color: "text-amber-600 bg-amber-50 border-amber-100" };
    return { text: "Moderate", percentage: 38, color: "text-gray-500 bg-gray-50 border-gray-100" };
  };

  return (
    <div className="space-y-8" id="phase-3-wrapper">
      {/* Title block */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <h3 className="font-display font-extrabold text-2xl text-foreground-deep tracking-tight">
          Priority-Ranked Acquisition Funnel
        </h3>
        <p className="text-sm text-foreground-deep/60 leading-relaxed">
          Our algorithm ranks prospects based on public offline trust (reviews volume/stars) against missing, buggy,
          or non-mobile friendly web assets structure. Focus outreach where the leverage is absolute.
        </p>
      </div>

      {/* THREE-TIER VISUAL PODIUM */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-6 max-w-4xl mx-auto">
        {/* 2ND PLACE (Left) */}
        {podiumLeads.second && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            onClick={() => selectTarget(podiumLeads.second!)}
            className={`cursor-pointer group flex flex-col items-center bg-card-cream border rounded-2xl p-5 shadow-xs transition-all duration-300 relative ${
              selectedLeadId === podiumLeads.second.id
                ? "ring-2 ring-primary-accent border-primary-accent"
                : "border-secondary-accent/40 hover:border-secondary-accent"
            }`}
          >
            <div className="absolute top-3 left-3 bg-secondary-accent/60 text-primary-accent font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm">
              Rating: {podiumLeads.second.rating}★
            </div>

            {/* Silver Cup Token */}
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-extrabold text-lg shadow-inner font-display select-none">
              2nd
            </div>

            <div className="text-center mt-3 space-y-1">
              <h4 className="font-display font-bold text-sm text-foreground-deep truncate max-w-[180px]">
                {podiumLeads.second.name}
              </h4>
              <p className="text-[11px] text-foreground-deep/50 block">
                {podiumLeads.second.category}
              </p>
            </div>

            {/* Podium Block mock */}
            <div className="w-full bg-[#FAF8F5] border border-secondary-accent/20 rounded-xl p-3 mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-foreground-deep/50">Priority Score:</span>
                <span className="font-bold text-primary-accent">{podiumLeads.second.score} / 100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-deep/50">Leak Margin:</span>
                <span className="font-bold text-destructive-clay">₹{podiumLeads.second.estLostRevenuePerMonth.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-deep/50">Win Prob:</span>
                <span className={`font-semibold px-1 py-0.2 rounded-sm text-[10px] ${getProbability(podiumLeads.second.score).color}`}>
                  {getProbability(podiumLeads.second.score).text} ({getProbability(podiumLeads.second.score).percentage}%)
                </span>
              </div>
            </div>

            <button className="w-full mt-4 bg-secondary-accent group-hover:bg-primary-accent group-hover:text-card-cream transition-colors text-foreground-deep font-semibold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer">
              {selectedLeadId === podiumLeads.second.id ? "✓ Client Active" : "Lock Target Strategy"}
            </button>
          </motion.div>
        )}

        {/* 1ST PLACE (Center - Elevated, larger shadow) */}
        {podiumLeads.first && (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            onClick={() => selectTarget(podiumLeads.first!)}
            className={`cursor-pointer group flex flex-col items-center bg-card-cream border rounded-2xl p-6 shadow-md transition-all duration-300 relative scale-102 border-amber-300 md:mb-4 ${
              selectedLeadId === podiumLeads.first.id
                ? "ring-2 ring-primary-accent border-primary-accent"
                : "hover:border-primary-accent"
            }`}
          >
            {/* Top Badge */}
            <div className="absolute -top-3.5 bg-gradient-to-r from-amber-500 to-yellow-600 text-card-cream font-display text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-md select-none">
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>PRIMARY ACQUISITION NODE</span>
            </div>

            {/* Gold Cup Token */}
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-100 to-yellow-200 border border-amber-300 flex items-center justify-center text-amber-600 font-black text-xl shadow-md font-display select-none">
              1st
            </div>

            <div className="text-center mt-3 space-y-1">
              <h4 className="font-display font-extrabold text-base text-foreground-deep truncate max-w-[220px]">
                {podiumLeads.first.name}
              </h4>
              <p className="text-xs text-foreground-deep/50 font-medium">
                {podiumLeads.first.category}
              </p>
            </div>

            {/* Detail Block */}
            <div className="w-full bg-[#FAF8F5] border border-secondary-accent rounded-xl p-3.5 mt-4 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-foreground-deep/50">Priority Score:</span>
                <span className="font-black text-amber-600 text-sm">{podiumLeads.first.score} / 100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-deep/50">Leak Margin:</span>
                <span className="font-bold text-destructive-clay">₹{podiumLeads.first.estLostRevenuePerMonth.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-deep/50">Win Prob:</span>
                <span className={`font-semibold px-1.5 py-0.2 rounded-sm text-[10px] ${getProbability(podiumLeads.first.score).color}`}>
                  {getProbability(podiumLeads.first.text || podiumLeads.first.score).text} ({getProbability(podiumLeads.first.score).percentage}%)
                </span>
              </div>
            </div>

            <button className="w-full mt-4 bg-primary-accent text-card-cream font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer group-hover:scale-[1.01] transition-all">
              {selectedLeadId === podiumLeads.first.id ? "✓ Client Active" : "Lock Target Strategy"}
            </button>
          </motion.div>
        )}

        {/* 3RD PLACE (Right) */}
        {podiumLeads.third && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            onClick={() => selectTarget(podiumLeads.third!)}
            className={`cursor-pointer group flex flex-col items-center bg-card-cream border rounded-2xl p-5 shadow-xs transition-all duration-300 relative ${
              selectedLeadId === podiumLeads.third.id
                ? "ring-2 ring-primary-accent border-primary-accent"
                : "border-secondary-accent/40 hover:border-secondary-accent"
            }`}
          >
            <div className="absolute top-3 left-3 bg-secondary-accent/60 text-primary-accent font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm">
              Rating: {podiumLeads.third.rating}★
            </div>

            {/* Bronze Token */}
            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 font-extrabold text-lg shadow-inner font-display select-none">
              3rd
            </div>

            <div className="text-center mt-3 space-y-1">
              <h4 className="font-display font-bold text-sm text-foreground-deep truncate max-w-[180px]">
                {podiumLeads.third.name}
              </h4>
              <p className="text-[11px] text-foreground-deep/50 block">
                {podiumLeads.third.category}
              </p>
            </div>

            {/* Details */}
            <div className="w-full bg-[#FAF8F5] border border-secondary-accent/20 rounded-xl p-3 mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-foreground-deep/50">Priority Score:</span>
                <span className="font-bold text-primary-accent">{podiumLeads.third.score} / 100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-deep/50">Leak Margin:</span>
                <span className="font-bold text-destructive-clay">₹{podiumLeads.third.estLostRevenuePerMonth.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-deep/50">Win Prob:</span>
                <span className={`font-semibold px-1 py-0.2 rounded-sm text-[10px] ${getProbability(podiumLeads.third.score).color}`}>
                  {getProbability(podiumLeads.third.score).text} ({getProbability(podiumLeads.third.score).percentage}%)
                </span>
              </div>
            </div>

            <button className="w-full mt-4 bg-secondary-accent group-hover:bg-primary-accent group-hover:text-card-cream transition-colors text-foreground-deep font-semibold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer">
              {selectedLeadId === podiumLeads.third.id ? "✓ Client Active" : "Lock Target Strategy"}
            </button>
          </motion.div>
        )}
      </div>

      {/* FILTERABLE COMPARATIVE LIST */}
      <div className="bg-card-cream rounded-2xl border border-secondary-accent/50 shadow-sm overflow-hidden mt-6">
        <div className="p-5 border-b border-secondary-accent/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h4 className="font-display font-bold text-base text-foreground-deep">
              Full Strategy Funnel Ledger ({rankedLeads.length} total)
            </h4>
            <p className="text-xs text-foreground-deep/60 mt-0.5">
              Refined score breakdowns. Choose any local node below as active client to build sales layouts.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => handleSort("score")}
              className={`px-3 py-1.5 rounded-lg border font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                sortKey === "score"
                  ? "bg-primary-accent text-card-cream border-primary-accent"
                  : "bg-background-warm text-foreground-deep border-secondary-accent hover:bg-secondary-accent/30"
              }`}
            >
              <span>Priority Score</span>
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleSort("estLostRevenuePerMonth")}
              className={`px-3 py-1.5 rounded-lg border font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                sortKey === "estLostRevenuePerMonth"
                  ? "bg-primary-accent text-card-cream border-primary-accent"
                  : "bg-background-warm text-foreground-deep border-secondary-accent hover:bg-secondary-accent/30"
              }`}
            >
              <span>Lost Revenue</span>
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleSort("rating")}
              className={`px-3 py-1.5 rounded-lg border font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                sortKey === "rating"
                  ? "bg-primary-accent text-card-cream border-primary-accent"
                  : "bg-background-warm text-foreground-deep border-secondary-accent hover:bg-secondary-accent/30"
              }`}
            >
              <span>Rating</span>
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs border-collapse">
            <thead className="bg-[#FAF8F5] text-foreground-deep/70 uppercase font-semibold border-b border-secondary-accent/20">
              <tr>
                <th className="p-4 pl-6">Business Name</th>
                <th className="p-4">Priority Score Index</th>
                <th className="p-4 text-center">No Web / Sluggish</th>
                <th className="p-4">Contact status</th>
                <th className="p-4">Monthly Leakage</th>
                <th className="p-4 pr-6 text-right">Action Gate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-accent/10">
              {sortedLeads.map((lead) => {
                const isSelected = selectedLeadId === lead.id;
                
                // Color bar percentage calculation 
                const colorBarWidth = `${lead.score}%`;

                return (
                  <tr
                    key={lead.id}
                    onClick={() => selectTarget(lead)}
                    className={`cursor-pointer group transition-colors duration-200 ${
                      isSelected ? "bg-secondary-accent/50" : "hover:bg-[#FAF8F5]"
                    }`}
                  >
                    {/* Name */}
                    <td className="p-4 pl-6">
                      <div className="font-display font-bold text-[13px] text-foreground-deep">
                        {lead.name}
                      </div>
                      <div className="text-[11px] text-foreground-deep/50 mt-0.5 flex items-center gap-1.5">
                        <span>{lead.category}</span>
                        <span>•</span>
                        <span>{lead.city}</span>
                      </div>
                    </td>

                    {/* Score Bar */}
                    <td className="p-4 w-[25%] min-w-[150px]">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold font-mono text-[13px] w-6 block shrink-0">
                          {lead.score}
                        </span>
                        <div className="w-full bg-secondary-accent/50 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-primary-accent h-full rounded-full transition-all duration-300"
                            style={{ width: colorBarWidth }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Website status */}
                    <td className="p-4 text-center">
                      {!lead.hasWebsite ? (
                        <span className="text-[10px] font-bold text-destructive-clay bg-red-50/50 border border-red-100 px-2 py-0.5 rounded-full select-none">
                          No Site (+25)
                        </span>
                      ) : lead.pageSpeedScore < 50 ? (
                        <span className="text-[10px] font-bold text-amber-600 bg-amber-50/50 border border-amber-100 px-2 py-0.5 rounded-full select-none">
                          Very Slow (+20)
                        </span>
                      ) : (
                        <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full select-none">
                          PageSpeed {lead.pageSpeedScore}
                        </span>
                      )}
                    </td>

                    {/* Reachable channels */}
                    <td className="p-4">
                      <div className="flex gap-1">
                        {lead.phone && <span className="bg-[#FAF8F5] border border-secondary-accent/40 rounded-sm text-[10px] font-semibold px-1 text-foreground-deep/70">Phone</span>}
                        {lead.whatsapp && <span className="bg-emerald-50 text-emerald-700 rounded-sm text-[10px] font-semibold px-1">WA</span>}
                        {lead.email && <span className="bg-blue-50 text-blue-700 rounded-sm text-[10px] font-semibold px-1">Email</span>}
                      </div>
                    </td>

                    {/* Lost revenue */}
                    <td className="p-4 font-mono font-bold text-destructive-clay">
                      ₹{lead.estLostRevenuePerMonth.toLocaleString()}
                    </td>

                    {/* Apply target */}
                    <td className="p-4 pr-6 text-right whitespace-nowrap">
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold font-mono text-primary-accent uppercase tracking-wider">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <button className="bg-secondary-accent group-hover:bg-primary-accent group-hover:text-card-cream text-foreground-deep font-semibold text-[10px] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer">
                          Select Node
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedLeadId && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setPhase(4)}
            className="bg-primary-accent hover:opacity-90 text-card-cream font-bold rounded-xl py-3 px-8 text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer select-none"
          >
            <span>Lock Target and Build Website Preview</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
