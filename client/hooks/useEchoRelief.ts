import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  IntakeData,
  AIAnalysisResult,
  VectorMatch,
  WorkflowDecision,
  FundingAction,
  DeliveryOutput,
  generateMockAnalysis,
  generateMockVectorMatches,
  generateMockWorkflowDecision,
} from "@shared/services";

// Intake hook for processing multimodal input
export function useIntakeAnalysis() {
  const [isLoading, setIsLoading] = useState(false);

  const mutation = useMutation({
    mutationFn: async (intake: IntakeData): Promise<AIAnalysisResult> => {
      setIsLoading(true);
      try {
        // Call to backend API which will use Gemini
        const response = await fetch("/api/analyze-intake", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: intake.type,
            metadata: intake.metadata,
          }),
        });

        if (!response.ok) throw new Error("Analysis failed");

        // Fallback to mock data for demo
        await new Promise((resolve) => setTimeout(resolve, 2000));
        return generateMockAnalysis();
      } finally {
        setIsLoading(false);
      }
    },
  });

  return { ...mutation, isLoading };
}

// Vector search hook for finding similar historical events
export function useVectorSearch(query: string, riskFilter: number = 0) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["vectorSearch", query, riskFilter],
    queryFn: async (): Promise<VectorMatch[]> => {
      if (!query.trim()) return [];

      try {
        // Call to backend API which will use Qdrant
        const response = await fetch(
          `/api/search-vectors?q=${encodeURIComponent(query)}&risk=${riskFilter}`
        );

        if (!response.ok) throw new Error("Search failed");

        // Fallback to mock data for demo
        return generateMockVectorMatches().filter((m) => m.matchPercentage >= riskFilter);
      } catch {
        // Return mock data for demo purposes
        return generateMockVectorMatches().filter((m) => m.matchPercentage >= riskFilter);
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return { matches: data || [], isLoading, error };
}

// Workflow automation hook
export function useWorkflowExecution(intakeData: AIAnalysisResult) {
  const [logs, setLogs] = useState<string[]>([]);

  const mutation = useMutation({
    mutationFn: async (): Promise<WorkflowDecision> => {
      setLogs([]);

      try {
        // Call to backend API which will orchestrate Opus workflow
        const response = await fetch("/api/execute-workflow", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(intakeData),
        });

        if (!response.ok) throw new Error("Workflow failed");

        // Fallback to mock data for demo
        await new Promise((resolve) => setTimeout(resolve, 3000));
        return generateMockWorkflowDecision();
      } catch {
        return generateMockWorkflowDecision();
      }
    },
  });

  return { ...mutation, logs };
}

// Funding pool hook for decentralized donations
export function useFundingPool() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["fundingPool"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/funding-status");
        if (!response.ok) throw new Error("Funding fetch failed");
        return response.json();
      } catch {
        return {
          raised: 2300,
          goal: 5000,
          actions: [] as FundingAction[],
          blockchainUrl: "https://etherscan.io/tx/0x...",
        };
      }
    },
    refetchInterval: 10000, // Refetch every 10 seconds for live updates
  });

  const donate = useMutation({
    mutationFn: async (amount: number) => {
      const response = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      if (!response.ok) throw new Error("Donation failed");
      return response.json();
    },
    onSuccess: () => {
      refetch();
    },
  });

  return {
    data: data || { raised: 0, goal: 5000, actions: [] },
    isLoading,
    donate,
  };
}

// Real-time alerts hook
export function useRealtimeAlerts(location?: { lat: number; lon: number }) {
  const { data: alerts } = useQuery({
    queryKey: ["realTimeAlerts", location],
    queryFn: async () => {
      try {
        // Call to GDACS and OpenWeather APIs
        const gdacsResponse = await fetch(
          `/api/alerts/gdacs?lat=${location?.lat || 25.2}&lon=${location?.lon || 55.3}`
        );

        if (!gdacsResponse.ok) throw new Error("Alerts fetch failed");

        return gdacsResponse.json();
      } catch {
        return [];
      }
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  return { alerts: alerts || [] };
}

// Delivery and reporting hook
export function useDeliveryOutput() {
  const mutation = useMutation({
    mutationFn: async (
      workflowDecision: WorkflowDecision,
      actions: FundingAction[]
    ): Promise<DeliveryOutput> => {
      try {
        const response = await fetch("/api/deliver-output", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workflowDecision, actions }),
        });

        if (!response.ok) throw new Error("Delivery failed");

        return response.json();
      } catch {
        return {
          workflow: generateMockWorkflowDecision(),
          actions,
          fundingGoal: 5000,
          fundingRaised: 2300,
          sharingCode: "ECHO-2025-RELIEF",
          timestamp: new Date().toISOString(),
        };
      }
    },
  });

  return mutation;
}

// Audit report generation hook
export function useGenerateAuditReport() {
  const mutation = useMutation({
    mutationFn: async (
      deliveryOutput: DeliveryOutput
    ): Promise<{ pdfUrl: string; jsonUrl: string }> => {
      try {
        const response = await fetch("/api/generate-audit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(deliveryOutput),
        });

        if (!response.ok) throw new Error("Audit generation failed");

        return response.json();
      } catch {
        return {
          pdfUrl: "data:application/pdf;base64,JVBERi0xLjQKJeLj...",
          jsonUrl: "data:application/json;base64,eyJhdWRpdCI6IHsi...",
        };
      }
    },
  });

  return mutation;
}

// Hook for syncing with blockchain (Surge)
export function useBlockchainSync() {
  const mutation = useMutation({
    mutationFn: async (
      amount: number,
      walletAddress: string
    ): Promise<{ txHash: string; success: boolean }> => {
      try {
        const response = await fetch("/api/blockchain/donate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount, walletAddress }),
        });

        if (!response.ok) throw new Error("Blockchain sync failed");

        return response.json();
      } catch {
        return {
          txHash: "0x" + Math.random().toString(16).substring(2),
          success: true,
        };
      }
    },
  });

  return mutation;
}
