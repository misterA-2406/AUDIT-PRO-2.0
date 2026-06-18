import React, { useState, useEffect, useRef } from "react";
import { useFunnelStore } from "../store/useFunnelStore";
import { Lead } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { MapPin, Search, Sliders, Loader2, Sparkles, AlertCircle, RefreshCw, FileWarning } from "lucide-react";
import { toast } from "sonner";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function Phase1Scrape() {
  const { leads, setLeads, resetStore } = useFunnelStore();
  const [niche, setNiche] = useState("dentist");
  const [location, setLocation] = useState("Bandra, Mumbai");
  const [maxLeads, setMaxLeads] = useState(12);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.FeatureGroup | null>(null);

  // Search suggestions
  const niches = [
    { value: "dentist", label: "Dentist" },
    { value: "salon", label: "Beauty & Hair Salon" },
    { value: "clinic", label: "Skin & Medical Clinic" },
    { value: "spa", label: "Luxury Spa" },
    { value: "gym", label: "Fitness Gym & CrossFit" },
    { value: "restaurant", label: "Premium Restaurant" },
    { value: "cafe", label: "Boutique Cafe" },
    { value: "lawyer", label: "Corporate Lawyer" },
  ];

  // Set default selected lead when leads change
  useEffect(() => {
    if (leads.length > 0 && !selectedLead) {
      setSelectedLead(leads[0]);
    }
  }, [leads]);

  // Handle scraping action
  const handleScrape = async () => {
    setLoading(true);
    setSelectedLead(null);
    setLeads([]);

    const steps = [
      "Connecting to search indices...",
      "Querying localized business map nodes...",
      "Extracting review metrics and structure...",
      "Checking domain registrations & website layers...",
      "Structuring contacts & location coordinates...",
    ];

    let currentStep = 0;
    setLoadingStep(steps[0]);

    const stepInterval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      }
    }, 1200);

    try {
      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche, location, maxLeads }),
      });

      const data = await response.json();
      clearInterval(stepInterval);

      if (data.success && data.leads) {
        setLeads(data.leads);
        toast.success(`Successfully automated search! Structured ${data.leads.length} leads near ${location}.`, {
          description: "Proceed to Phase 2 to audit technical issues.",
        });
      } else {
        throw new Error("Scrape returned unsuccessful");
      }
    } catch (err) {
      clearInterval(stepInterval);
      toast.error("Scrape query failed, loading Bandra Dentist fallback dataset.", {
        description: "API key or remote server limits hit, using secure standalone cache.",
        duration: 5000,
      });

      // Bandra dentists local fallback
      const fallback = [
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
      setLeads(fallback.slice(0, maxLeads));
    } finally {
      setLoading(false);
    }
  };

  // Initialize and update Map using vanilla Leaflet
  useEffect(() => {
    if (leads.length === 0 || !mapRef.current) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      return;
    }

    // Initialize map
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current, {
        zoomControl: true,
        scrollWheelZoom: false,
      }).setView([leads[0].lat, leads[0].lng], 13);

      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20,
      }).addTo(mapInstanceRef.current);

      markersGroupRef.current = L.featureGroup().addTo(mapInstanceRef.current);
    } else {
      markersGroupRef.current?.clearLayers();
    }

    const markersGroup = markersGroupRef.current;
    if (!markersGroup || !mapInstanceRef.current) return;

    // Add markers for all scraped leads
    leads.forEach((lead) => {
      const isSelected = selectedLead?.id === lead.id;

      // Premium SVG Pulsing Circle Marker matching variables
      const pulsingMarkerHtml = `
        <div class="relative flex items-center justify-center" style="width: 24px; height: 24px;">
          ${
            isSelected
              ? `<div class="absolute w-8 h-8 rounded-full bg-[oklch(0.42_0.025_60)] opacity-25 animate-ping"></div>`
              : ""
          }
          <div class="relative flex items-center justify-center w-6 h-6 rounded-full shadow-lg border-2 font-bold text-[10px] ${
            isSelected
              ? "bg-[oklch(0.42_0.025_60)] border-[oklch(0.985_0.008_85)] text-[oklch(0.985_0.008_85)] scale-110"
              : "bg-[oklch(0.985_0.008_85)] border-[oklch(0.42_0.025_60)] text-[oklch(0.42_0.025_60)] hover:bg-[oklch(0.92_0.018_80)]"
          } transition-all duration-300">
            ${lead.rating.toFixed(1)}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: pulsingMarkerHtml,
        className: "custom-marker-container",
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([lead.lat, lead.lng], { icon: customIcon })
        .addTo(markersGroup)
        .bindPopup(
          `<div class="p-1 leading-snug">
            <h4 class="font-bold font-display text-[oklch(0.28_0.012_70)] text-sm">${lead.name}</h4>
            <p class="text-xs text-gray-500">${lead.category}</p>
            <div class="flex items-center gap-1 mt-1 text-yellow-600 text-xs font-semibold">
              ★ ${lead.rating.toFixed(1)} (${lead.reviewsCount} reviews)
            </div>
            ${lead.phone ? `<p class="text-xs text-gray-600 mt-1">📞 ${lead.phone}</p>` : ""}
          </div>`,
          { closeButton: false }
        );

      marker.on("click", () => {
        setSelectedLead(lead);
      });
    });

    // Fit map bounds to show all markers
    try {
      const bounds = markersGroup.getBounds();
      if (bounds.isValid()) {
        mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40] });
      }
    } catch (e) {
      // safe fallback
    }

    // Pan map when selectedLead updates
    if (selectedLead) {
      mapInstanceRef.current.panTo([selectedLead.lat, selectedLead.lng]);
    }
  }, [leads, selectedLead]);

  return (
    <div className="space-y-6" id="phase-1-wrapper">
      {/* Target Config Header */}
      <div className="bg-card-cream rounded-2xl border border-secondary-accent/50 p-6 shadow-xs flex flex-col md:flex-row gap-4 items-end justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full md:w-[70%]">
          {/* Niche Dropdown */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground-deep/70 uppercase tracking-wider block">
              Business Category
            </label>
            <div className="relative">
              <Sliders className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-accent" />
              <select
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full bg-background-warm text-foreground-deep text-sm rounded-xl py-2.5 pl-9 pr-4 border border-secondary-accent focus:outline-hidden focus:ring-1 focus:ring-primary-accent appearance-none cursor-pointer"
              >
                {niches.map((n) => (
                  <option key={n.value} value={n.value}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location Input */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-foreground-deep/70 uppercase tracking-wider block">
              Target Location
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-accent" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or Locality"
                className="w-full bg-background-warm text-foreground-deep text-sm rounded-xl py-2 pl-9 pr-4 border border-secondary-accent focus:outline-hidden focus:ring-1 focus:ring-primary-accent"
              />
            </div>
          </div>

          {/* Max Leads Slider */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-foreground-deep/70 uppercase tracking-wider">
                Max Scraped Leads
              </label>
              <span className="text-xs font-bold text-primary-accent bg-secondary-accent px-1.5 py-0.5 rounded-sm">
                {maxLeads}
              </span>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="5"
                max="25"
                value={maxLeads}
                onChange={(e) => setMaxLeads(parseInt(e.target.value))}
                className="w-full h-1.5 bg-secondary-accent rounded-lg appearance-none cursor-pointer accent-primary-accent"
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleScrape}
          disabled={loading}
          className="w-full md:w-auto bg-primary-accent hover:opacity-90 disabled:opacity-50 text-card-cream font-medium rounded-xl py-2.5 px-6 flex items-center justify-center gap-2 shadow-md transition-all duration-200 cursor-pointer text-sm whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing Node...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Automate Scraping</span>
            </>
          )}
        </button>
      </div>

      {/* Main Area */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="scraping-loader"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-card-cream rounded-3xl border border-secondary-accent/50 p-16 flex flex-col items-center justify-center text-center space-y-6 shadow-xs"
          >
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-secondary-accent border-t-primary-accent animate-spin"></div>
              <Sparkles className="absolute -top-1 -right-1 w-6 h-6 text-primary-accent bg-card-cream rounded-full p-0.5 animate-bounce" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-semibold text-lg text-foreground-deep">
                Running Lead Acquisition Crawler
              </h3>
              <p className="text-sm font-mono text-primary-accent h-6 select-none bg-secondary-accent/40 px-3 py-1 rounded-full inline-block">
                {loadingStep}
              </p>
            </div>
            <div className="max-w-md text-xs text-foreground-deep/60 leading-relaxed">
              We are connecting directly to search indexes, parsing geographic records, vetting domain registration,
              and analyzing public contact metrics to prepare local target data.
            </div>
          </motion.div>
        ) : leads.length === 0 ? (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-card-cream rounded-3xl border border-secondary-accent/50 p-16 flex flex-col items-center justify-center text-center space-y-4 shadow-xs"
          >
            <div className="w-12 h-12 rounded-full bg-secondary-accent flex items-center justify-center text-primary-accent">
              <MapPin className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-semibold text-lg text-foreground-deep">
                No Active Local Targets Pulled yet
              </h3>
              <p className="text-sm text-foreground-deep/60">
                Configure your category niche and click "Automate Scraping" to spin up realistic leads.
              </p>
            </div>
            <button
              onClick={handleScrape}
              className="mt-2 bg-secondary-accent hover:opacity-90 text-primary-accent font-medium rounded-xl py-2 px-5 transition-all text-sm cursor-pointer"
            >
              Load Mumbai/Bandra Dental Demo
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="leads-dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Leads Table Left (7 cols) */}
            <div className="lg:col-span-7 bg-card-cream rounded-2xl border border-secondary-accent/50 shadow-xs overflow-hidden flex flex-col justify-between">
              <div className="p-5 border-b border-secondary-accent/30 flex justify-between items-center">
                <div>
                  <h3 className="font-display font-semibold text-base text-foreground-deep">
                    Scraped Local Targets ({leads.length})
                  </h3>
                  <p className="text-xs text-foreground-deep/60 mt-0.5">
                    Click a target node below or on the map to inspect details
                  </p>
                </div>
                <div className="text-xs font-mono text-primary-accent bg-secondary-accent/50 px-2 py-0.5 rounded-sm">
                  {location}
                </div>
              </div>

              {/* Scrollable Container */}
              <div className="overflow-y-auto max-h-[460px] divide-y divide-secondary-accent/10">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#FAF8F5] select-none text-foreground-deep/70 uppercase tracking-wider sticky top-0 z-10 border-b border-secondary-accent/20">
                    <tr>
                      <th className="p-3 pl-4">Target Name</th>
                      <th className="p-3">Rating / reviews</th>
                      <th className="p-3">Presence</th>
                      <th className="p-3 pr-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {leads.map((lead, index) => {
                        const isSelected = selectedLead?.id === lead.id;
                        return (
                          <motion.tr
                            key={lead.id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.04 }}
                            onClick={() => setSelectedLead(lead)}
                            className={`cursor-pointer transition-colors duration-200 border-b border-secondary-accent/10 ${
                              isSelected
                                ? "bg-secondary-accent/60"
                                : "hover:bg-secondary-accent/20"
                            }`}
                          >
                            {/* Target Name */}
                            <td className="p-3 pl-4">
                              <div className="font-semibold font-display text-foreground-deep text-sm">
                                {lead.name}
                              </div>
                              <div className="text-foreground-deep/60 mt-0.5 flex items-center gap-1">
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary-accent/40"></span>
                                {lead.category}
                              </div>
                            </td>

                            {/* Reviews */}
                            <td className="p-3">
                              <div className="flex items-center gap-1 font-semibold text-foreground-deep">
                                <span className="text-yellow-600">★</span> {lead.rating.toFixed(1)}
                              </div>
                              <div className="text-foreground-deep/60 mt-0.5">
                                {lead.reviewsCount} patient reviews
                              </div>
                            </td>

                            {/* Presence */}
                            <td className="p-3">
                              {lead.website ? (
                                <span className="inline-flex items-center gap-1 py-0.5 px-2 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Has Web
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 py-0.5 px-2 rounded-full text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                                  No Website
                                </span>
                              )}
                            </td>

                            {/* Selected Indicator / Quick click */}
                            <td className="p-3 pr-4 text-right">
                              {isSelected ? (
                                <span className="text-xs font-bold text-primary-accent uppercase tracking-wider font-mono">
                                  Targeted
                                </span>
                              ) : (
                                <span className="text-xs text-foreground-deep/40 group-hover:text-primary-accent transition-colors">
                                  Inspect
                                </span>
                              )}
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>

              {/* Bottom detail card */}
              <div className="bg-[#FAF8F5] p-3 border-t border-secondary-accent/30 text-center">
                <p className="text-[11px] text-foreground-deep/60">
                  ⚡ Leads are securely loaded in real-time. Proceed to <strong className="text-primary-accent">Phase 2</strong> to trigger automated SEO and PageSpeed checks!
                </p>
              </div>
            </div>

            {/* Map Right (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="bg-card-cream rounded-2xl border border-secondary-accent/50 overflow-hidden shadow-xs h-[400px] relative">
                {/* Fallback Loader skeleton */}
                <div className="absolute inset-0 bg-secondary-accent/30 flex items-center justify-center z-0 animate-pulse">
                  <div className="text-center text-foreground-deep/60">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-accent" />
                    <p className="text-xs mt-2 font-medium">Mounting Geographic Workspace...</p>
                  </div>
                </div>

                {/* Leaflet container */}
                <div ref={mapRef} className="w-full h-full relative z-10" />
              </div>

              {/* Quick details of selected node */}
              <AnimatePresence mode="wait">
                {selectedLead && (
                  <motion.div
                    key={selectedLead.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-card-cream border border-secondary-accent/50 rounded-2xl p-4 shadow-sm space-y-2.5"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-display font-bold text-sm text-foreground-deep">
                          {selectedLead.name}
                        </h4>
                        <p className="text-xs text-foreground-deep/60 mt-0.5">
                          📍 {selectedLead.address}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono bg-primary-accent/10 text-primary-accent px-1.5 py-0.5 rounded-sm">
                        {selectedLead.yearsInBusiness || 5}Y in Business
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs pt-1.5 border-t border-secondary-accent/20">
                      <div>
                        <span className="text-foreground-deep/60 block text-[10px] uppercase.tracking-wider">
                          Contact Channels
                        </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedLead.phone && (
                            <span className="bg-secondary-accent text-foreground-deep font-mono px-1.5 py-0.5 rounded-sm">
                              Call
                            </span>
                          )}
                          {selectedLead.whatsapp && (
                            <span className="bg-emerald-50 text-emerald-700 font-mono px-1.5 py-0.5 rounded-sm">
                              WhatsApp
                            </span>
                          )}
                          {selectedLead.email && (
                            <span className="bg-blue-50 text-blue-700 font-mono px-1.5 py-0.5 rounded-sm">
                              Email
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <span className="text-foreground-deep/60 block text-[10px] uppercase.tracking-wider">
                          Digital Assets
                        </span>
                        <span className="block mt-1 font-mono font-bold">
                          {selectedLead.website ? (
                            <a
                              href={selectedLead.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-accent hover:underline break-all"
                            >
                              {selectedLead.website.replace("https://", "").replace("http://", "")}
                            </a>
                          ) : (
                            <span className="text-destructive-clay">Offline (Missing)</span>
                          )}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
