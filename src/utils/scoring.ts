import { Lead, AuditResult, RankedLead } from '../types';

export function scoreLead(lead: Lead, audit: AuditResult): RankedLead {
  // noOrBadSite (Max 25): 25 if no website, 20 if PageSpeed score < 50, 10 if PageSpeed 50–69, 0 if PageSpeed ≥ 70
  let noOrBadSite = 0;
  if (!audit.hasWebsite) {
    noOrBadSite = 25;
  } else if (audit.pageSpeedScore < 50) {
    noOrBadSite = 20;
  } else if (audit.pageSpeedScore >= 50 && audit.pageSpeedScore <= 69) {
    noOrBadSite = 10;
  } else {
    noOrBadSite = 0;
  }

  // reviewVolume (Max 20): Math.min(20, Math.round(reviewsCount / 5))
  const reviewVolume = Math.min(20, Math.round(lead.reviewsCount / 5));

  // rating (Max 15): 15 if rating ≥ 4.0, 8 if rating is 3.5–3.9, 0 otherwise
  let ratingPoints = 0;
  if (lead.rating >= 4.0) {
    ratingPoints = 15;
  } else if (lead.rating >= 3.5 && lead.rating <= 3.9) {
    ratingPoints = 8;
  } else {
    ratingPoints = 0;
  }

  // recencyBonus (Max 10): 10 if reviewsCount > 20, 5 if reviewsCount is 5–20, else 0
  let recencyBonus = 0;
  if (lead.reviewsCount > 20) {
    recencyBonus = 10;
  } else if (lead.reviewsCount >= 5 && lead.reviewsCount <= 20) {
    recencyBonus = 5;
  } else {
    recencyBonus = 0;
  }

  // reachable (Max 15): +5 points for each contact method present (phone, whatsapp, email)
  let reachable = 0;
  if (lead.phone) reachable += 5;
  if (lead.whatsapp) reachable += 5;
  if (lead.email) reachable += 5;

  // industryFit (Max 15): 15 points if high-ticket category, else 8 points
  const highTicketKeywords = [
    'dentist', 'salon', 'clinic', 'spa', 'gym', 'restaurant',
    'cafe', 'lawyer', 'doctor', 'coaching', 'dental', 'medical', 'skin', 'fitness'
  ];
  const categoryLower = (lead.category || '').toLowerCase();
  const isHighTicket = highTicketKeywords.some((keyword) => categoryLower.includes(keyword));
  const industryFit = isHighTicket ? 15 : 8;

  // Clamp the score between 0 and 100
  const rawScore = noOrBadSite + reviewVolume + ratingPoints + recencyBonus + reachable + industryFit;
  const score = Math.max(0, Math.min(100, rawScore));

  const scoreBreakdown: Record<string, number> = {
    noOrBadSite,
    reviewVolume,
    rating: ratingPoints,
    recencyBonus,
    reachable,
    industryFit,
  };

  return {
    ...lead,
    ...audit,
    score,
    scoreBreakdown,
  };
}
