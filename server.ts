import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization helper for Gemini
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Resilient wrapper for Gemini with retry logic
async function generateContentWithRetry(params: {
  model: string;
  contents: any;
  config?: any;
}, retries = 3, delayMs = 1000): Promise<any> {
  const gemini = getGeminiClient();
  if (!gemini) {
    throw new Error("Gemini API client is not configured.");
  }

  let lastError: any = null;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await gemini.models.generateContent(params);
      return response;
    } catch (err: any) {
      lastError = err;
      
      const errStr = JSON.stringify(err) + " " + String(err.message || "") + " " + String(err);
      console.warn(`Gemini call failed (attempt ${attempt}/${retries}):`, err.message || err);

      // Check if it's a 503, 429, or other transient high demand/limit/unavailable error
      const isTransient = 
        errStr.includes("503") || 
        errStr.includes("429") || 
        errStr.toUpperCase().includes("UNAVAILABLE") || 
        errStr.toUpperCase().includes("BUSY") || 
        errStr.toUpperCase().includes("LIMIT") || 
        errStr.toUpperCase().includes("DEMAND") ||
        errStr.toUpperCase().includes("TEMPORARY") ||
        errStr.toUpperCase().includes("TIMEOUT");

      if (attempt < retries && isTransient) {
        const sleepTime = delayMs * Math.pow(2, attempt - 1);
        console.log(`Retrying in ${sleepTime}ms due to transient error...`);
        await new Promise((resolve) => setTimeout(resolve, sleepTime));
      } else {
        break; // break early if not a transient error or we're on the last attempt
      }
    }
  }
  throw lastError;
}

// 12 dentists around Bandra default dataset
const BANDRA_DENTISTS = [
  {
    id: "lead_1",
    name: "Bandra Dental Care",
    category: "Dental Clinic",
    address: "Carter Rd, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 98200 12345",
    whatsapp: "+919820012345",
    email: "info@bandradentalcare.in",
    rating: 4.2,
    reviewsCount: 45,
    lat: 19.0689,
    lng: 72.8212,
    photosCount: 4,
    yearsInBusiness: 6,
  },
  {
    id: "lead_2",
    name: "Smile Craft Dental Studio",
    category: "Specialized Dental Center",
    address: "Linking Rd, Bandra West, Mumbai, Maharashtra 400052",
    city: "Mumbai",
    phone: "+91 98111 22233",
    whatsapp: "+919811122233",
    email: "contact@smilecraft.co.in",
    website: "https://smilecraftmumbai.com",
    rating: 3.8,
    reviewsCount: 18,
    lat: 19.0601,
    lng: 72.8344,
    photosCount: 8,
    yearsInBusiness: 4,
  },
  {
    id: "lead_3",
    name: "Elite Dental & Skin Clinic",
    category: "Specialty Clinic",
    address: "Hill Road, Ranwar, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 99300 55566",
    whatsapp: "+919930055566",
    rating: 4.7,
    reviewsCount: 68,
    lat: 19.0565,
    lng: 72.8288,
    photosCount: 2,
    yearsInBusiness: 8,
  },
  {
    id: "lead_4",
    name: "The Dental Studio Bandra",
    category: "Cosmetic Dentistry",
    address: "Pali Hill, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 98222 99911",
    whatsapp: "+919822299911",
    email: "drshah@dentalstudiobandra.com",
    website: "http://dentalstudiobandra.com",
    rating: 4.6,
    reviewsCount: 110,
    lat: 19.0655,
    lng: 72.8256,
    photosCount: 15,
    yearsInBusiness: 12,
  },
  {
    id: "lead_5",
    name: "Pearl Smile Dental Centre",
    category: "Family Dentistry",
    address: "Bandra Rec, Mount Mary, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 98333 44455",
    whatsapp: "+919833344455",
    website: "https://pearlsmiledental.in",
    rating: 3.4,
    reviewsCount: 28,
    lat: 19.0495,
    lng: 72.8210,
    photosCount: 5,
    yearsInBusiness: 3,
  },
  {
    id: "lead_6",
    name: "Dr. Mehta's Family Dental",
    category: "Dentist",
    address: "Waterfield Road, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 98920 11223",
    whatsapp: "+919892011223",
    rating: 4.5,
    reviewsCount: 8,
    lat: 19.0592,
    lng: 72.8305,
    photosCount: 1,
    yearsInBusiness: 2,
  },
  {
    id: "lead_7",
    name: "Metropolitan Dental Group",
    category: "Dental Surgery",
    address: "Perry Cross Rd, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 93240 77889",
    website: "https://metrodentalbandra.com",
    rating: 4.1,
    reviewsCount: 55,
    lat: 19.0620,
    lng: 72.8241,
    photosCount: 10,
    yearsInBusiness: 9,
  },
  {
    id: "lead_8",
    name: "Signature Smiles Dental Bandra",
    category: "Dentist Clinic",
    address: "Chimbai Road, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 93222 11100",
    whatsapp: "+919322211100",
    rating: 4.8,
    reviewsCount: 140,
    lat: 19.0540,
    lng: 72.8240,
    photosCount: 6,
    yearsInBusiness: 10,
  },
  {
    id: "lead_10",
    name: "Dr. Alisha's Pediatric Dental",
    category: "Pediatric Dentist",
    address: "Turner Road, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 98199 44433",
    whatsapp: "+919819944433",
    email: "alisha@kidsdentistry.co.in",
    rating: 4.9,
    reviewsCount: 75,
    lat: 19.0581,
    lng: 72.8318,
    photosCount: 12,
    yearsInBusiness: 7,
  },
  {
    id: "lead_9",
    name: "Aesthetic Dental Care",
    category: "Dental Care",
    address: "Pali Naka, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 91670 99988",
    email: "care@aestheticdental.in",
    website: "https://aestheticdental.in",
    rating: 3.9,
    reviewsCount: 14,
    lat: 19.0638,
    lng: 72.8290,
    photosCount: 3,
    yearsInBusiness: 5,
  },
  {
    id: "lead_11",
    name: "Modern Orthodontics Bandra",
    category: "Orthodontist",
    address: "Sherly Rajan Road, Bandra West, Mumbai, Maharashtra 400050",
    city: "Mumbai",
    phone: "+91 98212 33445",
    website: "https://modernorthobandra.in",
    rating: 4.3,
    reviewsCount: 92,
    lat: 19.0672,
    lng: 72.8235,
    photosCount: 22,
    yearsInBusiness: 11,
  },
  {
    id: "lead_12",
    name: "The Tooth Spa Services",
    category: "Cosmetic Dental Clinic",
    address: "Bandra Kurla Complex (BKC), Bandra East, Mumbai, Maharashtra 400051",
    city: "Mumbai",
    phone: "+91 99200 88877",
    whatsapp: "+919920088877",
    email: "spa@thetoothspa.in",
    rating: 4.0,
    reviewsCount: 122,
    lat: 19.0600,
    lng: 72.8600,
    photosCount: 18,
    yearsInBusiness: 8,
  }
];

// Preserves the defaults
const AUDIT_DEFAULTS: Record<string, any> = {
  "lead_1": {
    leadId: "lead_1",
    pageSpeedScore: 0,
    hasWebsite: false,
    mobileFriendly: false,
    https: false,
    hasSchema: false,
    loadTimeMs: 0,
    gaps: [
      "No website or online booking system loaded.",
      "Cannot process appointments online, forcing offline queries.",
      "Missing local schema microdata configuration in Google search parameters.",
      "Patient testimonials are held in Google Reviews only instead of a high-conversion landing page."
    ],
    biggestGap: "Complete absence of digital footprint & scheduling funnel.",
    estLostRevenuePerMonth: 125000,
  },
  "lead_2": {
    leadId: "lead_2",
    pageSpeedScore: 35,
    hasWebsite: true,
    mobileFriendly: false,
    https: true,
    hasSchema: false,
    loadTimeMs: 5800,
    gaps: [
      "Extremely sluggish load speed taking 5.8s on 3G/4G/5G connections.",
      "Lacks responsive viewport scaling, rendering text unreadable on mobile screens.",
      "No direct WhatsApp CTA launcher for immediate client-dentist live chats.",
      "Schema markup for local business is missing entirely."
    ],
    biggestGap: "Unfriendly mobile experience and slow page response speeds.",
    estLostRevenuePerMonth: 85000,
  },
  "lead_3": {
    leadId: "lead_3",
    pageSpeedScore: 0,
    hasWebsite: false,
    mobileFriendly: false,
    https: false,
    hasSchema: false,
    loadTimeMs: 0,
    gaps: [
      "Missing dedicated website, sacrificing top organic real estate in Bandra.",
      "Direct Google Reviews cannot be integrated to build on-domain authority.",
      "No WhatsApp automation link or customer intake sheet.",
      "Inability to list localized treatment pages for SEO optimization."
    ],
    biggestGap: "Has a magnificent 4.7 Google rating but absolutely no website to convert traffic.",
    estLostRevenuePerMonth: 145000,
  },
  "lead_4": {
    leadId: "lead_4",
    pageSpeedScore: 55,
    hasWebsite: true,
    mobileFriendly: true,
    https: false, // http instead which triggers security browser warning alert
    hasSchema: false,
    loadTimeMs: 4100,
    gaps: [
      "Website is served over non-secure HTTP, alerting chrome users with safety warnings.",
      "Lacks modern dental schema metadata.",
      "Slow largest contentful paint (LCP) index of 4.1s.",
      "Underutilizes active client proofing; reviews are in text blocks rather than verified live embeds."
    ],
    biggestGap: "No HTTPS secure layer triggers browser safety warning, scaring off up to 50% of visitors.",
    estLostRevenuePerMonth: 95000,
  },
  "lead_5": {
    leadId: "lead_5",
    pageSpeedScore: 48,
    hasWebsite: true,
    mobileFriendly: false,
    https: true,
    hasSchema: false,
    loadTimeMs: 4900,
    gaps: [
      "Sluggish loading time of 4.9s on cellular networks.",
      "Lacks proper mobile tap-target scaling; CTA buttons are physically hard to click.",
      "Low visual hierarchy, outdated 2018 web design with zero premium styling.",
      "Rating is 3.4, highlighting a desperate need to capture positive reviews via on-site automation."
    ],
    biggestGap: "Sluggish mobile speed combined with a critical 3.4 rating and outdated trust pillars.",
    estLostRevenuePerMonth: 160000,
  },
  "lead_6": {
    leadId: "lead_6",
    pageSpeedScore: 0,
    hasWebsite: false,
    mobileFriendly: false,
    https: false,
    hasSchema: false,
    loadTimeMs: 0,
    gaps: [
      "No online homepage to establish authority in Waterfield Road.",
      "Missing online appointment scheduler.",
      "Unable to display modern custom dental services logically.",
      "Zero local schema integrations found."
    ],
    biggestGap: "Digital invisibility in highly competitive clinic zone with no website.",
    estLostRevenuePerMonth: 110000,
  },
  "lead_7": {
    leadId: "lead_7",
    pageSpeedScore: 62,
    hasWebsite: true,
    mobileFriendly: true,
    https: true,
    hasSchema: false,
    loadTimeMs: 3100,
    gaps: [
      "No Local Business schema files detected.",
      "Booking options redirect patients away to slow external platforms.",
      "Image files are not compressed in modern WebP formats (adding load lag).",
      "Missing localized keyword optimization for 'dental surgeon Bandra'."
    ],
    biggestGap: "Absent structural Schema SEO files and fragmented appointment redirect routes.",
    estLostRevenuePerMonth: 70000,
  },
  "lead_8": {
    leadId: "lead_8",
    pageSpeedScore: 0,
    hasWebsite: false,
    mobileFriendly: false,
    https: false,
    hasSchema: false,
    loadTimeMs: 0,
    gaps: [
      "Outstanding rating of 4.8 from 140 patients, but zero domain footprint.",
      "Patients have to manually search or call for hours & service list.",
      "No pixel tracking or online customer capturing forms.",
      "No structured local search data."
    ],
    biggestGap: "Massive offline authority (140+ reviews, 4.8 Rating!) completely unmonetized on-site.",
    estLostRevenuePerMonth: 210000,
  },
  "lead_9": {
    leadId: "lead_9",
    pageSpeedScore: 50,
    hasWebsite: true,
    mobileFriendly: false,
    https: true,
    hasSchema: true,
    loadTimeMs: 4400,
    gaps: [
      "Mobile speed load time is 4.4s.",
      "Weak mobile responsive layout.",
      "Lacks verified patient review embed widgets."
    ],
    biggestGap: "Outdated patient reviews system and slow mobile responsiveness.",
    estLostRevenuePerMonth: 80000,
  },
  "lead_10": {
    leadId: "lead_10",
    pageSpeedScore: 0,
    hasWebsite: false,
    mobileFriendly: false,
    https: false,
    hasSchema: false,
    loadTimeMs: 0,
    gaps: [
      "No website to book children's dental consultations.",
      "Missing interactive service map and digital intake page."
    ],
    biggestGap: "High pediatric search volume in Turner Road goes to competitors due to lack of a website.",
    estLostRevenuePerMonth: 130000,
  },
  "lead_11": {
    leadId: "lead_11",
    pageSpeedScore: 42,
    hasWebsite: true,
    mobileFriendly: true,
    https: true,
    hasSchema: false,
    loadTimeMs: 5100,
    gaps: [
      "Extremely long loading time of 5.1s.",
      "Missing Local SEO Schema metadata, hurting Google organic map pack indexing.",
      "Images are bloated and not optimized."
    ],
    biggestGap: "Slow load times are triggering high visitor bounce rates (>45%).",
    estLostRevenuePerMonth: 105000,
  },
  "lead_12": {
    leadId: "lead_12",
    pageSpeedScore: 0,
    hasWebsite: false,
    mobileFriendly: false,
    https: false,
    hasSchema: false,
    loadTimeMs: 0,
    gaps: [
      "Cosmetic clinic is situated in wealthy BKC hub, but lacks a premium website.",
      "No high-fidelity digital gallery showing 'before/after' orthodontic transformations.",
      "No direct lead Capture or automated text integration."
    ],
    biggestGap: "Operating in BKC's ultra-premium corporate zone without a premium web showcase.",
    estLostRevenuePerMonth: 250000,
  }
};

// API: Scrape Leads
app.post("/api/scrape", async (req, res) => {
  const { niche, location, maxLeads } = req.body;
  const targetMax = maxLeads || 15;

  const isBandraDentists =
    (niche || "").toLowerCase().includes("dentist") &&
    (location || "").toLowerCase().includes("bandra");

  if (isBandraDentists) {
    // Return Bandra dentists, sliced to targetMax
    return res.json({ success: true, leads: BANDRA_DENTISTS.slice(0, targetMax) });
  }

  // If different, try using Gemini to scrape/generate highly realistic, situated local leads!
  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const response = await generateContentWithRetry({
        model: "gemini-3.5-flash",
        contents: `Generate a list of exactly ${targetMax} highly realistic local business leads for the niche "${niche}" in "${location}". 
Return them in JSON format strictly adhering to the schema.
Ensure coordinates (lat, lng) are real coordinates inside or around "${location}".
Provide realistic ratings (e.g. 3.2 to 4.9) and reviewsCount (e.g. 5 to 150).
Include phone, maybe email, and some with websites, some without. Assign them realistic IDs like "scraped_1", "scraped_2".`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              leads: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    address: { type: Type.STRING },
                    city: { type: Type.STRING },
                    phone: { type: Type.STRING },
                    whatsapp: { type: Type.STRING },
                    email: { type: Type.STRING },
                    website: { type: Type.STRING },
                    rating: { type: Type.NUMBER },
                    reviewsCount: { type: Type.INTEGER },
                    lat: { type: Type.NUMBER },
                    lng: { type: Type.NUMBER },
                    photosCount: { type: Type.INTEGER },
                    yearsInBusiness: { type: Type.INTEGER },
                  },
                  required: ["id", "name", "category", "address", "city", "rating", "reviewsCount", "lat", "lng"],
                },
              },
            },
            required: ["leads"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      if (parsed.leads && parsed.leads.length > 0) {
        return res.json({ success: true, leads: parsed.leads });
      }
    } catch (err) {
      console.error("Gemini scrape generation failed, falling back to procedural:", err);
    }
  }

  // Fallback procedural generation for ANY niche/location
  const nicheName = niche || "Dental Care";
  const cityName = location || "Mumbai";
  const computedLeads = [];

  // Generate synthetic coordinates centered near Bandra/Mumbai or standard
  const baseLat = 19.06;
  const baseLng = 72.83;

  for (let i = 1; i <= targetMax; i++) {
    const hasWebsite = i % 2 !== 0; // Odd ones have websites
    const namePrefixes = ["Royal", "Apex", "Divine", "The", "Care & Cure", "Precision", "Luxe", "City", "Modern"];
    const suffix = namePrefixes[i % namePrefixes.length];
    const reviews = Math.floor(Math.random() * 120 + 3);
    const rating = parseFloat((Math.random() * 1.5 + 3.4).toFixed(1));

    computedLeads.push({
      id: `synthetic_${i}`,
      name: `${suffix} ${nicheName}`,
      category: `${nicheName} Center`,
      address: `Street No. ${i * 5}, Area ${i % 3 + 1}, ${cityName}`,
      city: cityName,
      phone: `+91 98000 ${10000 + i * 237}`,
      whatsapp: `+9198000${10000 + i * 237}`,
      email: `${suffix.toLowerCase()}.${nicheName.toLowerCase().replace(/\s+/g, "")}@gmail.com`,
      website: hasWebsite ? `https://${suffix.toLowerCase()}${nicheName.toLowerCase().replace(/\s+/g, "")}.in` : undefined,
      rating,
      reviewsCount: reviews,
      lat: baseLat + (Math.sin(i) * 0.015),
      lng: baseLng + (Math.cos(i) * 0.015),
      photosCount: Math.floor(Math.random() * 20),
      yearsInBusiness: Math.floor(Math.random() * 12 + 1),
    });
  }

  return res.json({ success: true, leads: computedLeads });
});

// API: Audit Lead
app.post("/api/audit", async (req, res) => {
  const { leadId, lead } = req.body;

  // If it's a Bandra dentist, return our exquisite preset audit
  if (AUDIT_DEFAULTS[leadId]) {
    return res.json({ success: true, audit: AUDIT_DEFAULTS[leadId] });
  }

  // Otherwise, use Gemini if available to construct a highly critical, realistic localized audit
  const gemini = getGeminiClient();
  if (gemini && lead) {
    try {
      const response = await generateContentWithRetry({
        model: "gemini-3.5-flash",
        contents: `Analyze this local business lead and generate a structured Technical Audit report highlighting digital gaps, slow load speed, schema faults, etc.
Business Details:
- Name: ${lead.name}
- Category: ${lead.category}
- Website: ${lead.website || "None"}
- Rating: ${lead.rating}
- Reviews: ${lead.reviewsCount}
- Phone: ${lead.phone || "None"}

Produce a beautiful, highly precise audit report in JSON. Give a PageSpeed score reflecting their website state (0 if they have no website; if they have one, assign between 30 and 75). Compute an Estimated Lost Revenue Per Month (in Rupees) representing clients that bounce due to missing contact tools, slow site, or zero website (e.g. ₹60,000 to ₹250,000 depending on rating, scale). Present 3-4 bullet technical "gaps" and one biggestGap. Assign a mobileFriendly boolean and HTTPS, hasSchema state.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              pageSpeedScore: { type: Type.INTEGER },
              hasWebsite: { type: Type.BOOLEAN },
              mobileFriendly: { type: Type.BOOLEAN },
              https: { type: Type.BOOLEAN },
              hasSchema: { type: Type.BOOLEAN },
              loadTimeMs: { type: Type.INTEGER },
              gaps: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              biggestGap: { type: Type.STRING },
              estLostRevenuePerMonth: { type: Type.INTEGER },
            },
            required: ["pageSpeedScore", "hasWebsite", "mobileFriendly", "https", "hasSchema", "loadTimeMs", "gaps", "biggestGap", "estLostRevenuePerMonth"]
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json({
        success: true,
        audit: {
          leadId,
          ...parsed,
        },
      });
    } catch (err) {
      console.error("Gemini audit generation failed, using procedural fallback:", err);
    }
  }

  // Procedural audit fallback
  const hasWeb = lead ? !!lead.website : Math.random() > 0.5;
  const speed = hasWeb ? Math.floor(Math.random() * 45 + 30) : 0;
  const loadTime = hasWeb ? Math.floor(Math.random() * 3200 + 1900) : 0;
  const estLost = hasWeb ? Math.floor(Math.random() * 60000 + 40000) : Math.floor(Math.random() * 120000 + 80000);

  const proceduralAudit = {
    leadId,
    pageSpeedScore: speed,
    hasWebsite: hasWeb,
    mobileFriendly: hasWeb ? Math.random() > 0.5 : false,
    https: hasWeb ? Math.random() > 0.3 : false,
    hasSchema: hasWeb ? Math.random() > 0.7 : false,
    loadTimeMs: loadTime,
    gaps: hasWeb ? [
      "Sluggish server response time which increases friction during mobile searches.",
      "Lacks Local SEO metadata and Schema configuration.",
      "Underutilizes call-to-actions, forcing visitors to hunt for phone numbers."
    ] : [
      "Complete lack of a modern, conversion-optimized landing page.",
      "Cannot receive search engine indexing traffic Google Maps drives.",
      "No automated WhatsApp booking link exists."
    ],
    biggestGap: hasWeb ? "Uncompressed media assets and slow moble rendering." : "No business website found to capture interested local client queries.",
    estLostRevenuePerMonth: estLost,
  };

  return res.json({ success: true, audit: proceduralAudit });
});

// API: Generate Copiable Prompt (Phase 4)
app.post("/api/generate-prompt", async (req, res) => {
  const { lead, audit, builderTool } = req.body;

  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const response = await generateContentWithRetry({
        model: "gemini-3.5-flash",
        contents: `Create a highly tailored system prompt for an AI-based website generation tool (like ${builderTool || "v0, Bolt.new, Claude, Cursor, or Lovable"}) to build a high-performance single-page landing website that corrects specific technical marketing gaps of the business.
Business details:
- Name: ${lead.name}
- Category: ${lead.category}
- City: ${lead.city}
- Phone: ${lead.phone || ""}
- Rating: ${lead.rating} (out of ${lead.reviewsCount} reviews)
- Biggest Gap Identified in Audit: ${audit.biggestGap}
- Specific technical gaps to fix: ${audit.gaps.join(", ")}

Generate a magnificent, comprehensive prompt (typically 3 paragraphs) detailing the typography (e.g. Outfit, Inter), colors suited to premium styling, structured customer testimonials section, direct WhatsApp quick-action CTAs, responsive mobile spacing, and detailed structured schema.json metadata for direct injection.`,
      });

      return res.json({ success: true, prompt: response.text });
    } catch (err) {
      console.error("Gemini prompt generation failed:", err);
    }
  }

  // Backup highly polished comprehensive prompt
  const fallbackPrompt = `Act as an elite frontend design engineer. Build a fully responsive, modern React + Tailwind landing page for "${lead.name}", a premier ${lead.category} in ${lead.city}.

CORE OBJECTIVES TO CRUSH THEIR CURRENT GAPS:
1. Address the primary point of failure: ${audit.biggestGap}. Include ultra-fast loading structures and pixel-perfect mobile viewports.
2. Direct Customer Intake & High-conversion CTA: Build prominent click-to-WhatsApp communication lines (${lead.whatsapp || lead.phone || "+91 99999 99999"}) with an auto-drafted consultation text string and a sticky quick-action phone dialer.
3. Establish Trust with Social Validation: Create a stunning testimonials block embedding their powerful outstanding rating of ${lead.rating}★ (grounded on ${lead.reviewsCount} actual verified customer reviews).
4. Local Search Optimization: Inject an interactive JSON-LD Search Schema block directly into the webpage head.

DESIGN SPECIFICATIONS:
- Aesthetic: Minimal, ultra-modern luxury.
- Typography: Pairing "Outfit" for spacious display headings and "Inter" for secondary details, using deep-graphite slate readability contrasts.
- Color Palette: Warm Soft-Cream cream base (#FDFBF7), Deep Slate Charcoal typography (#2A2E2C), with Warm Sand clay highlights (#B56C4C) representing local earthy trust.`;

  return res.json({ success: true, prompt: fallbackPrompt });
});

// API: Generate Outreach Messages (Phase 5)
app.post("/api/generate-outreach", async (req, res) => {
  const { lead, audit, channel, tone, prototypeUrl } = req.body;

  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const response = await generateContentWithRetry({
        model: "gemini-3.5-flash",
        contents: `You are an elite freelance agency outreach expert. Write two highly personalized outreach messages (Day 1 Initial Contact, and Day 3 Urgency Follow-up) for the local business: "${lead.name}".
Gaps/Audits:
- Biggest Gap: ${audit.biggestGap}
- Gaps: ${audit.gaps.join("; ")}
- Rating: ${lead.rating}★ (with ${lead.reviewsCount} Google Reviews)
- Estimated Revenue Lost: ₹${audit.estLostRevenuePerMonth}/month
- Custom Landing Page Prototype Link: ${prototypeUrl || "https://leadlaunch.io/preview"}

Channel Constraints:
- Channel selected: ${channel} (can be "WhatsApp", "Email", or "Instagram")
- Tone selected: ${tone} (can be "Professional English" or conversational local "Hinglish" - a common blend of Hindi and English used in business in Mumbai).

If Email, make sure to include a high-converting, curiosity-driven Subject Line.
If WhatsApp, use short, friendly paragraphs, bullet points, and appropriate emojis for readability, but keep it extremely high-convincing.

Structure the response as JSON so the client can render Day 1 and Day 3 separately:
{
  "day1": "The text for Day 1 outreach...",
  "day3": "The text for Day 3 outreach..."
}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              day1: { type: Type.STRING },
              day3: { type: Type.STRING },
            },
            required: ["day1", "day3"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json({ success: true, outreach: parsed });
    } catch (err) {
      console.error("Gemini outreach creation failed, using procedural Hinglish/English fallback:", err);
    }
  }

  // Backup outreach logic
  let day1Text = "";
  let day3Text = "";

  if (channel === "WhatsApp") {
    if (tone === "Hinglish") {
      day1Text = `Hey there, team ${lead.name}! 👋

I love your work! Aapka Google par outstanding rating ${lead.rating}★ hai from ${lead.reviewsCount} customers. Truly impressive! 🌟

Quick question: I noticed standard patients have trouble finding a proper website/booking page when searching for you, or encounter browser warning signs.

This means you might be losing nearly ₹${audit.estLostRevenuePerMonth.toLocaleString()} in fresh bookings every month due to:
👉 ${audit.biggestGap}

To help, I actually custom-designed and built a clean modern website prototype for ${lead.name} to fix this! Aap ek baar live preview look check kijiye:
🔗 ${prototypeUrl || "https://leadlaunch.io/preview-bandra"}

Kya hum is schedule par detail review karne ke liye ek quick 5-min phone chat connect kar sakte hain?

Cheers,
[Your Name]`;

      day3Text = `Hi ${lead.name} team! Quick follow-up on the modern digital booking prototype I sent you earlier.

Aapki local competitors are scaling up digital scheduling really fast in this area, and having no clear mobile landing hurts visibility on Google Maps.

Have you had a chance to open the preview? Here it is again:
🔗 ${prototypeUrl || "https://leadlaunch.io/preview-bandra"}

No pressure at all, but we can launch this online for you within 2 days to start capturing phone/WhatsApp bookings. Let me know if we can do a quick call! 😊`;
    } else {
      // Professional English
      day1Text = `Hello Team ${lead.name},

I was looking at localized high-authority service providers and came across your practice. Your patient rating of ${lead.rating}★ from ${lead.reviewsCount} reviews is absolutely outstanding! 🌟

However, while analyzing your patient's booking experience, I noticed a key friction point:
⚠️ ${audit.biggestGap}

According to our local traffic conversion metric, this technical gap is costing you roughly ₹${audit.estLostRevenuePerMonth.toLocaleString()} per month in missed appointments.

To show you exactly what's possible, I created a custom premium landing page prototype specifically for "${lead.name}". You can view it live in real-time here:
🔗 ${prototypeUrl || "https://leadlaunch.io/preview-bandra"}

Do you have 5 minutes tomorrow for a brief call to see how we can deploy this to start driving appointments?

Best regards,
[Your Name]`;

      day3Text = `Hi there,

Following up on my message regarding the personalized patient acquisition prototype I drafted for ${lead.name}.

The local search market is currently experiencing high demand, and resolving your mobile response barriers can secure up to 20-30% more phone bookings.

Live Showcase: ${prototypeUrl || "https://leadlaunch.io/preview-bandra"}

Would you be open to a quick, zero-obligation chat this week to explore this conversion boost?

Kind regards,
[Your Name]`;
    }
  } else if (channel === "Instagram") {
    day1Text = `Hey ${lead.name}! DM-ing you because you guys have an amazing rating on Google (${lead.rating}★ from ${lead.reviewsCount} reviews! 💥) but we noticed a major conversion block holding you back from fresh inquiries:

❌ ${audit.biggestGap}

We mocked up a premium, secure, and WhatsApp-integrated landing page prototype designed specifically for your brand! Check out the live concept here:
🔗 ${prototypeUrl || "https://leadlaunch.io/preview-bandra"}

Let us know what you think! Drop us a line if you'd love to claim this setup. 🙌`;

    day3Text = `Hey team! Quick reminder on the custom booking prototype we crafted for you. With local search demand peaking this weekend, this setup could be capturing up to 10 more high-ticket bookings weekly.

Here is the concept layout again:
👉 ${prototypeUrl || "https://leadlaunch.io/preview-bandra"}

Send us a 'YES' here if you want to look at the scheduling integrations! Chat soon.`;
  } else {
    // EMAIL
    day1Text = `Subject: Quick Question regarding patient bookings at ${lead.name}

Dear Team ${lead.name},

I was searching for top-rated clinicians and came across your profile. With a google rating of ${lead.rating}★ based on ${lead.reviewsCount} patients, you are clearly delivering exceptional clinic experiences.

However, during a quick digital audit, we discovered a crucial gap that limits your patient acquisition:
⚠️ ${audit.biggestGap}

Based on similar audits, this barrier costs local businesses up to ₹${audit.estLostRevenuePerMonth.toLocaleString()} in estimated lost revenue every month due to bounced searches.

To help you visualize the solution, we built a fully secure, conversion-optimized mobile showcase prototype specifically pre-filled with ${lead.name}'s verified ratings and direct booking channels:
🔗 ${prototypeUrl || "https://leadlaunch.io/preview-bandra"}

Would you be open to a brief 5-minute call this Thursday to inspect how we can transfer ownership of this optimized setup to your domain?

Sincerely,
[Your Name]
Acquisition Funnel Architect`;

    day3Text = `Subject: Urgent follow-up: Patient scheduling prototype for ${lead.name}

Dear ${lead.name} Team,

I wanted to quickly follow up on the conversion audit and premium landing-page prototype I sent you earlier.

In competitive hubs like yours, mobile-responsiveness and secure layouts are the difference between a patient booking your clinic or clicking on a competitor.

Here is the live design concept for your review:
🔗 ${prototypeUrl || "https://leadlaunch.io/preview-bandra"}

If you are interested in unlocking this digital asset to capture local patients searching for you, let me know if a quick chat at 2:00 PM tomorrow works for you.

Best regards,
[Your Name]
Acquisition Funnel Architect`;
  }

  return res.json({ success: true, outreach: { day1: day1Text, day3: day3Text } });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Lead to Launch Server] running on http://localhost:${PORT}`);
  });
}

startServer();
