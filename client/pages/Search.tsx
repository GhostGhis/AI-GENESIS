import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Search, Filter, TrendingUp, MapPin, Clock, AlertTriangle, ChevronRight, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";

interface Recommendation {
  id: number;
  title: string;
  matchPercentage: number;
  historicalDate: string;
  riskLevel: "low" | "medium" | "high" | "critical";
  location: string;
  lessons: string[];
}

export default function SearchPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState(50);
  const [selectedMatch, setSelectedMatch] = useState<Recommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Get analysis from session storage
  const analysisData = sessionStorage.getItem("currentAnalysis");
  const currentAnalysis = analysisData ? JSON.parse(analysisData) : null;

  // Generate vector matches based on current analysis
  const generateMatches = (): Recommendation[] => {
    if (!currentAnalysis) {
      return [
        {
          id: 1,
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
        },
        {
          id: 2,
          title: "Gulf Region Heavy Rains",
          matchPercentage: 87,
          historicalDate: "November 2022",
          riskLevel: "high",
          location: "25.1°N, 55.2°E",
          lessons: [
            "Coordinate with municipal drainage",
            "Alert 15k residents in low zones",
          ],
        },
      ];
    }

    // Dynamic matches based on disaster type
    const baseMatches: Record<string, Recommendation[]> = {
      flood: [
        {
          id: 1,
          title: "Dubai Urban Flooding 2023",
          matchPercentage: Math.round(85 + currentAnalysis.riskLevel * 15),
          historicalDate: "July 15, 2023",
          riskLevel: currentAnalysis.riskCategory,
          location: `${currentAnalysis.coordinates?.lat}°N, ${currentAnalysis.coordinates?.lon}°E`,
          lessons: [
            `Avoid major routes in ${currentAnalysis.location}`,
            "Evacuation typically takes 2-4 hours",
            "Activate all drainage and pumping systems",
            "Deploy aquatic rescue teams",
          ],
        },
        {
          id: 2,
          title: "Similar Rainfall Event - 2022",
          matchPercentage: Math.round(72 + currentAnalysis.riskLevel * 10),
          historicalDate: "Similar Season",
          riskLevel: "high",
          location: currentAnalysis.location,
          lessons: [
            "Medical teams needed for waterborne diseases",
            "Sanitation kits for 5000+ people",
          ],
        },
      ],
      fire: [
        {
          id: 1,
          title: "Regional Wildfire 2023",
          matchPercentage: Math.round(88 + currentAnalysis.riskLevel * 10),
          historicalDate: "Summer 2023",
          riskLevel: currentAnalysis.riskCategory,
          location: `${currentAnalysis.coordinates?.lat}°N, ${currentAnalysis.coordinates?.lon}°E`,
          lessons: [
            "Immediate air quality monitoring needed",
            "Respiratory equipment for responders",
            "Evacuation radius: 5+ km",
            "Deploy aerial water bombers",
          ],
        },
      ],
      earthquake: [
        {
          id: 1,
          title: "Seismic Event Response 2023",
          matchPercentage: Math.round(90 + currentAnalysis.riskLevel * 8),
          historicalDate: "Historical Record",
          riskLevel: currentAnalysis.riskCategory,
          location: currentAnalysis.location,
          lessons: [
            "Check all buildings for structural damage",
            "Deploy search and rescue (SAR) teams",
            "Aftershock monitoring for 48+ hours",
            "Medical surge capacity: 300+ beds",
          ],
        },
      ],
    };

    const disasterType = currentAnalysis.disasterType?.toLowerCase() || "flood";
    return baseMatches[disasterType] || baseMatches.flood;
  };

  const vectorMatches = generateMatches();

  const getRiskColor = (level: string) => {
    switch (level) {
      case "critical":
        return "text-fire";
      case "high":
        return "text-alert";
      case "medium":
        return "text-primary";
      case "low":
        return "text-success";
      default:
        return "text-muted-foreground";
    }
  };

  const getRiskBgColor = (level: string) => {
    switch (level) {
      case "critical":
        return "bg-fire/10";
      case "high":
        return "bg-alert/10";
      case "medium":
        return "bg-primary/10";
      case "low":
        return "bg-success/10";
      default:
        return "bg-muted";
    }
  };

  const handleContinueToWorkflow = () => {
    if (!selectedMatch) {
      toast.error("Please select a match first");
      return;
    }

    toast.success("Selected match saved. Proceeding to workflow...");
    sessionStorage.setItem("selectedMatch", JSON.stringify(selectedMatch));

    setTimeout(() => {
      navigate("/workflow");
    }, 500);
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      toast.error("Enter a search query");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      toast.success(`Found ${vectorMatches.length} similar events`);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <Layout activeRoute="search">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Vector Memory Search</h1>
          <p className="text-lg text-muted-foreground">
            Find historical similar events and learn from past responses
          </p>
          {currentAnalysis && (
            <p className="text-sm text-primary mt-2">
              💡 Searching for: {currentAnalysis.disasterType} events with {currentAnalysis.riskLevel >= 0.7 ? "high" : "moderate"} risk
            </p>
          )}
        </div>

        {/* Search and filters */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Search bar */}
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search historical events, locations, or patterns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="w-full bg-card border border-border rounded-xl pl-12 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {/* Risk filter */}
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <label className="font-semibold flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Risk Filter
              </label>
              <span className="text-sm text-primary font-bold">{riskFilter}%+</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={riskFilter}
              onChange={(e) => setRiskFilter(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        {/* Main content - two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Matches list */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Similar Historical Events
              </h2>
              <span className="text-sm text-muted-foreground">
                {vectorMatches.length} matches
              </span>
            </div>

            {vectorMatches
              .filter((match) => match.matchPercentage >= riskFilter)
              .map((match) => (
                <button
                  key={match.id}
                  onClick={() => setSelectedMatch(match)}
                  className={cn(
                    "w-full text-left border rounded-xl p-6 transition-all hover:shadow-lg hover:scale-105",
                    selectedMatch?.id === match.id
                      ? "bg-primary/10 border-primary"
                      : "bg-card border-border hover:border-primary/50"
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-lg mb-1">{match.title}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {match.historicalDate}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        {match.matchPercentage}%
                      </div>
                      <p className="text-xs text-muted-foreground">Match</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mb-3">
                    <div
                      className={cn(
                        "px-3 py-1 rounded-full text-sm font-semibold",
                        getRiskBgColor(match.riskLevel),
                        getRiskColor(match.riskLevel)
                      )}
                    >
                      {match.riskLevel.toUpperCase()}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      {match.location}
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto" />
                </button>
              ))}
          </div>

          {/* Details panel */}
          <div className="lg:col-span-1">
            {selectedMatch ? (
              <div className="bg-card border border-border rounded-xl p-6 sticky top-24">
                <h3 className="font-bold text-lg mb-4">Lessons Learned</h3>

                <div className="space-y-3 mb-6">
                  {selectedMatch.lessons.map((lesson, idx) => (
                    <div key={idx} className="flex gap-3">
                      <AlertTriangle className="w-5 h-5 text-alert flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground">{lesson}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 mb-4">
                  <h4 className="font-semibold mb-2 text-sm">Event Details</h4>
                  <dl className="space-y-2 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Location</dt>
                      <dd className="font-semibold">{selectedMatch.location}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Date</dt>
                      <dd className="font-semibold">{selectedMatch.historicalDate}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Risk Level</dt>
                      <dd className={cn("font-semibold", getRiskColor(selectedMatch.riskLevel))}>
                        {selectedMatch.riskLevel.toUpperCase()}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Match Confidence</dt>
                      <dd className="font-semibold">{selectedMatch.matchPercentage}%</dd>
                    </div>
                  </dl>
                </div>

                <button
                  onClick={handleContinueToWorkflow}
                  className="w-full bg-primary text-primary-foreground py-2 px-4 rounded-lg font-semibold hover:bg-primary/90 transition-colors text-sm flex items-center justify-center gap-2"
                >
                  Continue to Workflow
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-xl p-8 text-center sticky top-24">
                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Search className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-sm">
                  Select a match to view detailed lessons and recommendations
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Stats section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-12">
          <div className="bg-card border border-border rounded-xl p-6">
            <p className="text-muted-foreground text-sm mb-2">Total Events Indexed</p>
            <p className="text-3xl font-bold text-primary">2,847</p>
            <p className="text-xs text-muted-foreground mt-2">Across 145 locations</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <p className="text-muted-foreground text-sm mb-2">Prediction Accuracy</p>
            <p className="text-3xl font-bold text-success">94.2%</p>
            <p className="text-xs text-muted-foreground mt-2">Based on vector analysis</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <p className="text-muted-foreground text-sm mb-2">Average Response Time</p>
            <p className="text-3xl font-bold text-primary">3.2m</p>
            <p className="text-xs text-muted-foreground mt-2">From report to action</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <p className="text-muted-foreground text-sm mb-2">Lives Helped</p>
            <p className="text-3xl font-bold text-success">156,000+</p>
            <p className="text-xs text-muted-foreground mt-2">Through historical patterns</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
