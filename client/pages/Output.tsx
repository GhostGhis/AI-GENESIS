import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { MapPin, DollarSign, Zap, Share2, Award, TrendingUp, AlertTriangle, CheckCircle2, Copy, Heart, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";

interface FundingMilestone {
  amount: number;
  label: string;
  reached: boolean;
}

export default function OutputPage() {
  const navigate = useNavigate();
  const [fundingAmount, setFundingAmount] = useState(2300);
  const [selectedAction, setSelectedAction] = useState<number | null>(null);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [donationAmount, setDonationAmount] = useState("");

  const analysisData = sessionStorage.getItem("currentAnalysis");
  const currentAnalysis = analysisData ? JSON.parse(analysisData) : null;

  const fundingGoal = 5000;
  const fundingPercentage = (fundingAmount / fundingGoal) * 100;

  // Dynamic actions based on analysis
  const actions = [
    {
      id: 1,
      title: currentAnalysis?.disasterType === "Flood" ? "Emergency Shelter Setup" : "Activate Emergency Protocol",
      description: currentAnalysis?.disasterType === "Flood" 
        ? "Set up temporary housing for affected residents"
        : `Deploy emergency response for ${currentAnalysis?.disasterType || "disaster"}`,
      location: currentAnalysis?.location || "Dubai",
      priority: currentAnalysis?.riskLevel >= 0.8 ? "critical" : "high",
      cost: 15000,
      funded: true,
      impact: `${currentAnalysis?.affectedPeople || 500} people`,
    },
    {
      id: 2,
      title: "Medical Relief Response",
      description: "Deploy medical teams and supplies to affected zones",
      location: currentAnalysis?.location || "Dubai",
      priority: "critical",
      cost: 12000,
      funded: fundingAmount >= 12000,
      impact: "1000+ assessments",
    },
    {
      id: 3,
      title: "Essential Supplies Distribution",
      description: `Distribute water, food, and medical supplies`,
      location: currentAnalysis?.location || "Dubai",
      priority: "high",
      cost: 8000,
      funded: fundingAmount >= 8000,
      impact: "2000 people",
    },
    {
      id: 4,
      title: "Evacuation & Transport",
      description: "Emergency transportation for vulnerable populations",
      location: currentAnalysis?.location || "Dubai",
      priority: "high",
      cost: 10000,
      funded: fundingAmount >= 10000,
      impact: "300 people",
    },
  ];

  const milestones: FundingMilestone[] = [
    { amount: 1000, label: "$1k", reached: fundingAmount >= 1000 },
    { amount: 2500, label: "$2.5k", reached: fundingAmount >= 2500 },
    { amount: 5000, label: "$5k Goal", reached: fundingAmount >= 5000 },
  ];

  const badges = [
    { name: "Quick Responder", earned: true, emoji: "⚡" },
    { name: "Relief Hero", earned: true, emoji: "🦸" },
    { name: "Fund Donor", earned: fundingAmount > 500, emoji: "💰" },
    { name: "Community Champion", earned: fundingAmount > 2000, emoji: "🏆" },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "text-fire";
      case "high":
        return "text-alert";
      default:
        return "text-primary";
    }
  };

  const getPriorityBgColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-fire/10";
      case "high":
        return "bg-alert/10";
      default:
        return "bg-primary/10";
    }
  };

  const handleDonate = () => {
    const amount = parseFloat(donationAmount);
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setFundingAmount((prev) => prev + amount);
    toast.success(`✓ Donated $${amount}! Thank you for helping!`, {
      description: `New total: $${fundingAmount + amount}`,
    });
    setDonationAmount("");
    setShowWalletModal(false);
  };

  const handleConnectWallet = () => {
    toast.success("Wallet connected successfully!");
    setShowWalletModal(false);
  };

  const handleShareAction = (platform: string) => {
    const message = `Help needed: ${currentAnalysis?.disasterType || "Emergency"} in ${currentAnalysis?.location || "Dubai"} affecting ~${currentAnalysis?.affectedPeople || "100"} people. Support relief efforts: ECHO-2025-RELIEF`;
    
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=echo-relief.app`,
      copy: "",
    };

    if (platform === "copy") {
      navigator.clipboard.writeText(message);
      toast.success("Message copied to clipboard!");
    } else if (urls[platform]) {
      window.open(urls[platform], "_blank");
      toast.success(`Shared on ${platform}!`);
    }
  };

  const handleBackToIntake = () => {
    sessionStorage.removeItem("currentAnalysis");
    sessionStorage.removeItem("selectedMatch");
    sessionStorage.removeItem("workflowLogs");
    navigate("/");
  };

  return (
    <Layout activeRoute="output">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Response & Delivery</h1>
          <p className="text-lg text-muted-foreground">
            Action items, funding pool, and real-time impact tracking
          </p>
          {currentAnalysis && (
            <p className="text-sm text-fire mt-2">
              🚨 {currentAnalysis.disasterType} in {currentAnalysis.location} - {currentAnalysis.riskCategory.toUpperCase()} PRIORITY
            </p>
          )}
        </div>

        {/* Funding widget */}
        <div className="bg-card border border-border rounded-xl p-8 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Funding bar */}
            <div className="lg:col-span-2">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <h2 className="font-bold text-2xl mb-1 flex items-center gap-2">
                    <Heart className="w-6 h-6 text-fire" />
                    Relief Funding Pool
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Decentralized donations with blockchain tracking
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-water">${fundingAmount.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">
                    of ${fundingGoal.toLocaleString()} goal
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-6">
                <div className="w-full h-4 bg-muted rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-water transition-all duration-500"
                    style={{ width: `${Math.min(fundingPercentage, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-muted-foreground text-right">
                  {fundingPercentage.toFixed(1)}% funded
                </p>
              </div>

              {/* Milestones */}
              <div className="flex gap-4 mb-6">
                {milestones.map((milestone, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex-1 p-3 rounded-lg text-center transition-all",
                      milestone.reached
                        ? "bg-success/20 border border-success"
                        : "bg-muted border border-border"
                    )}
                  >
                    <p
                      className={cn(
                        "font-bold text-sm",
                        milestone.reached ? "text-success" : "text-muted-foreground"
                      )}
                    >
                      {milestone.label}
                    </p>
                    {milestone.reached && (
                      <p className="text-xs text-success mt-1">✓ Unlocked</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Quick donate */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowWalletModal(true)}
                  className="flex-1 bg-primary text-primary-foreground py-2 px-4 rounded-lg font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <DollarSign className="w-4 h-4" />
                  Donate $SURGE
                </button>
                <button
                  onClick={handleConnectWallet}
                  className="flex-1 bg-muted text-foreground py-2 px-4 rounded-lg font-semibold hover:bg-muted/80 transition-colors flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  Connect Wallet
                </button>
              </div>
            </div>

            {/* Badges */}
            <div className="bg-background/50 rounded-lg p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                Achievements
              </h3>
              <div className="space-y-3">
                {badges.map((badge, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "p-3 rounded-lg text-center transition-all",
                      badge.earned
                        ? "bg-primary/20 border border-primary"
                        : "bg-muted border border-border opacity-50"
                    )}
                  >
                    <p className="text-2xl mb-1">{badge.emoji}</p>
                    <p className="text-xs font-semibold">{badge.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Actions grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Action items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-primary" />
                Priority Actions
              </h2>
              <span className="text-sm text-muted-foreground">
                {actions.filter((a) => a.funded).length}/{actions.length} funded
              </span>
            </div>

            {actions.map((action) => (
              <button
                key={action.id}
                onClick={() => setSelectedAction(action.id)}
                className={cn(
                  "w-full text-left border rounded-xl p-6 transition-all hover:scale-105",
                  selectedAction === action.id
                    ? "bg-primary/10 border-primary"
                    : "bg-card border-border hover:border-primary/50"
                )}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg">{action.title}</h3>
                      {action.funded && (
                        <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {action.description}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      {action.location}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="font-bold text-lg">${action.cost.toLocaleString()}</div>
                    <div
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-semibold mt-1",
                        getPriorityBgColor(action.priority),
                        getPriorityColor(action.priority)
                      )}
                    >
                      {action.priority.toUpperCase()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Impact: {action.impact}</span>
                  <div
                    className={cn(
                      "px-2 py-1 rounded text-xs font-semibold",
                      action.funded
                        ? "bg-success/20 text-success"
                        : "bg-alert/20 text-alert"
                    )}
                  >
                    {action.funded ? "✓ Funded" : "Pending"}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Map and details */}
          <div className="bg-card border border-border rounded-xl p-6 sticky top-24 h-fit">
            {selectedAction ? (
              <div>
                <h3 className="font-bold mb-4">Action Details</h3>
                {actions
                  .filter((a) => a.id === selectedAction)
                  .map((action) => (
                    <div key={action.id} className="space-y-4">
                      <div className="bg-background/50 rounded-lg p-4 mb-4">
                        <div className="aspect-video bg-muted rounded mb-2 flex items-center justify-center">
                          <MapPin className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Location: {action.location}
                        </p>
                      </div>

                      <dl className="space-y-2 text-sm">
                        <div>
                          <dt className="text-muted-foreground">Budget Needed</dt>
                          <dd className="font-bold">${action.cost.toLocaleString()}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Expected Impact</dt>
                          <dd className="font-bold">{action.impact}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Status</dt>
                          <dd
                            className={cn(
                              "font-bold",
                              action.funded ? "text-success" : "text-alert"
                            )}
                          >
                            {action.funded ? "✓ Fully Funded" : `Awaiting: $${action.cost - fundingAmount}`}
                          </dd>
                        </div>
                      </dl>

                      <button
                        onClick={() => !action.funded && setShowWalletModal(true)}
                        className="w-full bg-primary text-primary-foreground py-2 px-4 rounded-lg font-semibold hover:bg-primary/90 transition-colors text-sm"
                      >
                        {action.funded
                          ? "✓ Execution Approved"
                          : "Help Fund This"}
                      </button>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground text-sm">
                  Select an action to view location and details
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Share section */}
        <div className="bg-card border border-border rounded-xl p-8 mb-8">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary" />
            Share & Amplify
          </h2>
          <p className="text-muted-foreground mb-4">
            Help others help. Share this relief effort on social media.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleShareAction("twitter")}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors text-sm flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share on X/Twitter
            </button>
            <button
              onClick={() => handleShareAction("linkedin")}
              className="px-4 py-2 bg-muted text-foreground rounded-lg font-semibold hover:bg-muted/80 transition-colors text-sm flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share on LinkedIn
            </button>
            <button
              onClick={() => handleShareAction("copy")}
              className="px-4 py-2 bg-muted text-foreground rounded-lg font-semibold hover:bg-muted/80 transition-colors text-sm flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Copy Link
            </button>
          </div>

          <div className="mt-4 p-4 bg-background/50 rounded-lg text-sm text-muted-foreground">
            <p>Share code: <span className="font-mono text-primary">ECHO-2025-RELIEF</span></p>
          </div>
        </div>

        {/* Bottom actions */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleBackToIntake}
            className="px-6 py-2 bg-muted text-foreground rounded-lg font-semibold hover:bg-muted/80 transition-colors"
          >
            New Report
          </button>
          <button
            onClick={() => setShowWalletModal(true)}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Heart className="w-4 h-4" />
            Contribute Now
          </button>
        </div>

        {/* Donation Modal */}
        {showWalletModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card border border-border rounded-2xl p-8 max-w-md w-full">
              <h3 className="font-bold text-xl mb-4">Make a Donation</h3>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-sm text-muted-foreground block mb-2">
                    Donation Amount (USD)
                  </label>
                  <input
                    type="number"
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    placeholder="500"
                    className="w-full bg-background border border-border rounded-lg p-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[100, 500, 1000].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setDonationAmount(amount.toString())}
                      className="px-3 py-2 bg-muted text-foreground rounded hover:bg-muted/80 transition-colors text-sm font-medium"
                    >
                      ${amount}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 mb-6">
                <button
                  onClick={handleDonate}
                  className="w-full bg-primary text-primary-foreground py-2 px-4 rounded-lg font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Donate Now
                </button>
                <button
                  onClick={() => setShowWalletModal(false)}
                  className="w-full bg-muted text-foreground py-2 px-4 rounded-lg font-semibold hover:bg-muted/80 transition-colors"
                >
                  Cancel
                </button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                All donations are secure and tracked on blockchain
              </p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
