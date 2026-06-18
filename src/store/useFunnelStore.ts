import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Lead, AuditResult, ActivePhase } from '../types';

interface FunnelState {
  currentPhase: ActivePhase;
  leads: Lead[];
  audits: Record<string, AuditResult>;
  selectedLeadId: string | null;
  setPhase: (phase: ActivePhase) => void;
  setLeads: (leads: Lead[]) => void;
  setAudit: (leadId: string, audit: AuditResult) => void;
  setSelectedLead: (leadId: string | null) => void;
  resetStore: () => void;
}

export const useFunnelStore = create<FunnelState>()(
  persist(
    (set) => ({
      currentPhase: 1,
      leads: [],
      audits: {},
      selectedLeadId: null,
      setPhase: (phase) => set({ currentPhase: phase }),
      setLeads: (leads) => set({ leads }),
      setAudit: (leadId, audit) =>
        set((state) => ({
          audits: { ...state.audits, [leadId]: audit },
        })),
      setSelectedLead: (selectedLeadId) => set({ selectedLeadId }),
      resetStore: () =>
        set({
          currentPhase: 1,
          leads: [],
          audits: {},
          selectedLeadId: null,
        }),
    }),
    {
      name: 'lead-launch-funnel-store',
    }
  )
);
