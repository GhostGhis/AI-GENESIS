/**
 * EchoRelief Analysis Engine
 * Generates dynamic analysis results based on input content
 */

export interface AnalysisInput {
  content: string;
  fileType?: string;
  fileName?: string;
}

export interface AnalysisOutput {
  riskLevel: number;
  riskCategory: "low" | "medium" | "high" | "critical";
  affectedPeople: number;
  location: string;
  coordinates?: { lat: number; lon: number };
  urgency: "low" | "medium" | "high" | "immediate";
  disasterType: string;
  recommendations: string[];
  confidence: number;
}

// Keywords for disaster type detection
const DISASTER_KEYWORDS = {
  flood: ["flood", "flooding", "water", "inundation", "deluge", "inundate", "submerged", "drowning"],
  fire: ["fire", "burn", "burning", "flames", "wildfire", "blaze", "inferno"],
  earthquake: ["earthquake", "quake", "tremor", "seismic", "shake", "shaking"],
  hurricane: ["hurricane", "cyclone", "typhoon", "storm", "tornado", "wind"],
  landslide: ["landslide", "mudslide", "debris flow", "collapse", "slide"],
  tsunami: ["tsunami", "wave", "tidal wave"],
  heat: ["heat wave", "heatwave", "extreme heat", "temperature"],
  drought: ["drought", "dry", "water shortage"],
  disease: ["disease", "epidemic", "pandemic", "outbreak", "virus"],
};

// Location database
const LOCATIONS_DB = {
  dubai: { lat: 25.2048, lon: 55.2708, name: "Dubai, UAE" },
  sharjah: { lat: 25.3548, lon: 55.3938, name: "Sharjah, UAE" },
  abu_dhabi: { lat: 24.4539, lon: 54.3773, name: "Abu Dhabi, UAE" },
  ajman: { lat: 25.3942, lon: 55.4297, name: "Ajman, UAE" },
  new_york: { lat: 40.7128, lon: -74.006, name: "New York, USA" },
  london: { lat: 51.5074, lon: -0.1278, name: "London, UK" },
  paris: { lat: 48.8566, lon: 2.3522, name: "Paris, France" },
  tokyo: { lat: 35.6762, lon: 139.6503, name: "Tokyo, Japan" },
  mumbai: { lat: 19.076, lon: 72.8776, name: "Mumbai, India" },
  sydney: { lat: -33.8688, lon: 151.2093, name: "Sydney, Australia" },
  bangkok: { lat: 13.7563, lon: 100.5018, name: "Bangkok, Thailand" },
  manila: { lat: 14.5995, lon: 120.9842, name: "Manila, Philippines" },
  istanbul: { lat: 41.0082, lon: 28.9784, name: "Istanbul, Turkey" },
  rio: { lat: -22.9068, lon: -43.1729, name: "Rio de Janeiro, Brazil" },
  mexico_city: { lat: 19.4326, lon: -99.1332, name: "Mexico City, Mexico" },
};

function detectDisasterType(content: string): string {
  const lowerContent = content.toLowerCase();

  for (const [type, keywords] of Object.entries(DISASTER_KEYWORDS)) {
    if (keywords.some((kw) => lowerContent.includes(kw))) {
      return type.charAt(0).toUpperCase() + type.slice(1);
    }
  }

  return "Emergency";
}

function extractLocation(
  content: string
): { name: string; lat: number; lon: number } {
  const lowerContent = content.toLowerCase();

  for (const [key, location] of Object.entries(LOCATIONS_DB)) {
    if (
      lowerContent.includes(location.name.toLowerCase()) ||
      lowerContent.includes(key.replace("_", " "))
    ) {
      return location;
    }
  }

  // Default to Dubai if no location found
  return LOCATIONS_DB.dubai;
}

function extractNumberFromText(
  content: string,
  context: string
): number {
  const regex = new RegExp(`\\b(\\d+)\\s*${context}`, "i");
  const match = content.match(regex);
  return match ? parseInt(match[1]) : 0;
}

function calculateRiskLevel(
  content: string,
  disasterType: string
): { level: number; category: "low" | "medium" | "high" | "critical" } {
  const lowerContent = content.toLowerCase();
  let riskScore = 0.3; // Base score

  // Urgency indicators
  if (
    lowerContent.includes("immediate") ||
    lowerContent.includes("urgent") ||
    lowerContent.includes("critical") ||
    lowerContent.includes("severe")
  ) {
    riskScore += 0.35;
  }

  if (
    lowerContent.includes("many") ||
    lowerContent.includes("multiple") ||
    lowerContent.includes("widespread")
  ) {
    riskScore += 0.15;
  }

  // People affected indicators
  const affectedCount = extractNumberFromText(content, "(people|person|victims?)");
  if (affectedCount > 100) riskScore += 0.25;
  else if (affectedCount > 50) riskScore += 0.2;
  else if (affectedCount > 20) riskScore += 0.15;
  else if (affectedCount > 0) riskScore += 0.1;

  // Disaster type severity
  const highSeverityTypes = ["flood", "earthquake", "hurricane", "tsunami"];
  if (
    highSeverityTypes.some((type) => disasterType.toLowerCase().includes(type))
  ) {
    riskScore += 0.15;
  }

  const level = Math.min(riskScore, 1.0);

  let category: "low" | "medium" | "high" | "critical";
  if (level >= 0.8) category = "critical";
  else if (level >= 0.6) category = "high";
  else if (level >= 0.4) category = "medium";
  else category = "low";

  return { level, category };
}

function generateRecommendations(
  disasterType: string,
  riskCategory: string
): string[] {
  const baseRecommendations: Record<string, string[]> = {
    flood: [
      "Evacuate to higher ground immediately",
      "Close all water sources",
      "Set up emergency shelters",
      "Deploy water rescue teams",
      "Activate water supply distribution",
      "Monitor drainage systems",
      "Prepare sanitation kits",
    ],
    fire: [
      "Evacuate affected zones",
      "Deploy firefighting crews",
      "Set up air quality monitoring",
      "Prepare burn care facilities",
      "Alert nearby areas for precaution",
      "Monitor smoke dispersion",
      "Activate community shelters",
    ],
    earthquake: [
      "Check for structural damage",
      "Set up field medical clinics",
      "Deploy search and rescue teams",
      "Establish emergency shelters",
      "Distribute food and water",
      "Monitor for aftershocks",
      "Assess building safety",
    ],
    hurricane: [
      "Issue evacuation orders",
      "Secure loose objects",
      "Deploy emergency teams",
      "Stock emergency supplies",
      "Set up shelters",
      "Monitor wind patterns",
      "Clear drainage systems",
    ],
    emergency: [
      "Activate emergency protocols",
      "Alert local response teams",
      "Begin evacuation procedures",
      "Mobilize financial relief",
      "Coordinate with agencies",
      "Establish command center",
      "Monitor situation closely",
    ],
  };

  const typeRecommendations =
    baseRecommendations[disasterType.toLowerCase()] ||
    baseRecommendations.emergency;

  // Adjust number based on severity
  if (riskCategory === "critical") return typeRecommendations.slice(0, 5);
  if (riskCategory === "high") return typeRecommendations.slice(0, 4);
  if (riskCategory === "medium") return typeRecommendations.slice(0, 3);
  return typeRecommendations.slice(0, 2);
}

export function analyzeInput(input: AnalysisInput): AnalysisOutput {
  const content = input.content || input.fileName || "";

  if (!content) {
    return {
      riskLevel: 0,
      riskCategory: "low",
      affectedPeople: 0,
      location: "Unknown",
      urgency: "low",
      disasterType: "No Input",
      recommendations: ["Please provide information about the emergency"],
      confidence: 0,
    };
  }

  // Extract disaster type
  const disasterType = detectDisasterType(content);

  // Extract location
  const locationData = extractLocation(content);

  // Extract affected people
  const affectedPeople = extractNumberFromText(content, "(people|person|victims?)");

  // Calculate risk level
  const { level: riskLevel, category: riskCategory } =
    calculateRiskLevel(content, disasterType);

  // Determine urgency
  let urgency: "low" | "medium" | "high" | "immediate";
  if (riskCategory === "critical") urgency = "immediate";
  else if (riskCategory === "high") urgency = "high";
  else if (riskCategory === "medium") urgency = "medium";
  else urgency = "low";

  // Generate recommendations
  const recommendations = generateRecommendations(disasterType, riskCategory);

  // Calculate confidence
  const confidence = Math.min(0.7 + riskLevel * 0.25, 0.98);

  return {
    riskLevel,
    riskCategory,
    affectedPeople: Math.max(affectedPeople, affectedPeople > 0 ? affectedPeople : 5),
    location: locationData.name,
    coordinates: { lat: locationData.lat, lon: locationData.lon },
    urgency,
    disasterType,
    recommendations,
    confidence,
  };
}

export function formatAnalysisOutput(analysis: AnalysisOutput): string {
  const riskEmoji =
    analysis.riskCategory === "critical"
      ? "🔴"
      : analysis.riskCategory === "high"
        ? "🟠"
        : "🟡";

  return (
    `${riskEmoji} Analysis Complete:\n\n` +
    `• Risk Level: ${(analysis.riskLevel * 100).toFixed(0)}% (${analysis.riskCategory.toUpperCase()})\n` +
    `• Disaster Type: ${analysis.disasterType}\n` +
    `• Affected: ~${analysis.affectedPeople} people\n` +
    `• Location: ${analysis.location}\n` +
    `• Urgency: ${analysis.urgency.toUpperCase()}\n` +
    `• Confidence: ${(analysis.confidence * 100).toFixed(0)}%\n\n` +
    `🎯 Recommended Actions:\n` +
    analysis.recommendations
      .map((rec, i) => `${i + 1}. ${rec}`)
      .join("\n")
  );
}
