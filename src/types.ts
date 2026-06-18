export interface Lead {
  id: string;
  name: string;
  category: string;
  address: string;
  city: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  rating: number;
  reviewsCount: number;
  lat: number;
  lng: number;
  photosCount?: number;
  yearsInBusiness?: number;
}

export interface AuditResult {
  leadId: string;
  pageSpeedScore: number;
  hasWebsite: boolean;
  mobileFriendly: boolean;
  https: boolean;
  hasSchema: boolean;
  loadTimeMs: number;
  gaps: string[];
  biggestGap: string;
  estLostRevenuePerMonth: number;
}

export type RankedLead = Lead & AuditResult & {
  score: number;
  scoreBreakdown: Record<string, number>;
};

export type ActivePhase = 1 | 2 | 3 | 4 | 5;
