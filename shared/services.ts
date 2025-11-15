/**
 * EchoRelief API Services
 * Shared interfaces for integrating with:
 * - Gemini API (multimodal analysis)
 * - Qdrant (vector embeddings)
 * - GDACS API (real-time disaster alerts)
 * - OpenWeather API (flood risk)
 * - Surge API (blockchain funding)
 */

export interface IntakeData {
  id: string;
  type: "text" | "image" | "video" | "audio";
  content: string | File;
  metadata: {
    timestamp: string;
    location?: { latitude: number; longitude: number };
    source?: string;
  };
}

export interface AIAnalysisResult {
  riskLevel: number;
  riskCategory: "low" | "medium" | "high" | "critical";
  affectedPeople: number;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  urgency: "low" | "medium" | "high" | "immediate";
  recommendations: string[];
  confidence: number;
  timestamp: string;
}

export interface VectorMatch {
  id: string;
  title: string;
  matchPercentage: number;
  historicalDate: string;
  riskLevel: "low" | "medium" | "high" | "critical";
  location: string;
  lessons: string[];
  eventType: string;
}

export interface WorkflowDecision {
  route: "alert" | "emergency" | "funding" | "combined";
  riskScore: number;
  rulesFired: string[];
  aiApproved: boolean;
  biasScore: number;
  timestamp: string;
  auditTrail: AuditEntry[];
}

export interface AuditEntry {
  timestamp: string;
  action: string;
  actor: string;
  details: Record<string, unknown>;
}

export interface FundingAction {
  id: string;
  title: string;
  description: string;
  location: string;
  priority: "low" | "medium" | "high" | "critical";
  cost: number;
  funded: boolean;
  impact: string;
  status: "pending" | "approved" | "executing" | "completed";
}

export interface DeliveryOutput {
  workflow: WorkflowDecision;
  actions: FundingAction[];
  fundingGoal: number;
  fundingRaised: number;
  sharingCode: string;
  blockchainTx?: string;
  timestamp: string;
}

// API Response types

export interface GeminiAnalysisResponse {
  text: string;
  embeddings?: number[];
}

export interface QdrantSearchResponse {
  points: {
    id: string;
    score: number;
    payload: Record<string, unknown>;
  }[];
}

export interface GDACSAlertResponse {
  alerts: {
    eventid: string;
    eventtype: string;
    date: string;
    latitude: number;
    longitude: number;
    severity: string;
  }[];
}

export interface OpenWeatherResponse {
  current: {
    temp: number;
    humidity: number;
    precipitation?: number;
    description: string;
  };
  forecast: {
    date: string;
    precip_mm: number;
  }[];
}

export interface SurgeTokenResponse {
  success: boolean;
  transactionHash: string;
  amount: number;
  tokenSymbol: string;
}

// Service configuration
export interface ServiceConfig {
  geminiKey?: string;
  qdrantUrl?: string;
  qdrantApiKey?: string;
  gdacsEndpoint?: string;
  openWeatherKey?: string;
  surgeChainId?: string;
  surgeContractAddress?: string;
}

// Mock data generators for testing
export function generateMockAnalysis(): AIAnalysisResult {
  return {
    riskLevel: 0.85,
    riskCategory: "critical",
    affectedPeople: 20,
    location: {
      latitude: 25.2048,
      longitude: 55.2708,
    },
    urgency: "immediate",
    recommendations: [
      "Activate emergency shelter protocols",
      "Alert medical response teams",
      "Begin evacuation procedures",
      "Mobilize financial relief",
    ],
    confidence: 0.94,
    timestamp: new Date().toISOString(),
  };
}

export function generateMockVectorMatches(): VectorMatch[] {
  return [
    {
      id: "1",
      title: "Dubai Urban Flooding 2023",
      matchPercentage: 92,
      historicalDate: "July 15, 2023",
      riskLevel: "critical",
      location: "25.2°N, 55.3°E",
      lessons: [
        "Avoid East-West routes during peak rainfall",
        "Marina District evacuation took 3 hours",
        "Activate pumping stations immediately",
      ],
      eventType: "flood",
    },
    {
      id: "2",
      title: "Gulf Region Heavy Rains",
      matchPercentage: 87,
      historicalDate: "November 2022",
      riskLevel: "high",
      location: "25.1°N, 55.2°E",
      lessons: [
        "Coordinate with municipal drainage",
        "Alert 15k residents in low zones",
      ],
      eventType: "flood",
    },
  ];
}

export function generateMockWorkflowDecision(): WorkflowDecision {
  return {
    route: "emergency",
    riskScore: 0.85,
    rulesFired: [
      "Risk > 0.7 threshold",
      "Affected population > 10",
      "Urgency = immediate",
    ],
    aiApproved: true,
    biasScore: 0.02,
    timestamp: new Date().toISOString(),
    auditTrail: [
      {
        timestamp: new Date().toISOString(),
        action: "WORKFLOW_STARTED",
        actor: "SYSTEM",
        details: { route: "emergency" },
      },
      {
        timestamp: new Date().toISOString(),
        action: "AI_REVIEW_PASSED",
        actor: "GEMINI",
        details: { biasScore: 0.02 },
      },
    ],
  };
}
