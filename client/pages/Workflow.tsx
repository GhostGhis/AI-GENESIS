import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PlayCircle, Download, RefreshCw, Bug, Terminal, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";

interface WorkflowLog {
  timestamp: string;
  level: "info" | "success" | "warning" | "error";
  message: string;
}

export default function WorkflowPage() {
  const navigate = useNavigate();
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<WorkflowLog[]>([
    { timestamp: "14:23:45", level: "info", message: "Workflow initialized" },
    {
      timestamp: "14:23:46",
      level: "info",
      message: "Loading intake data from vector store",
    },
  ]);

  const analysisData = sessionStorage.getItem("currentAnalysis");
  const selectedMatch = sessionStorage.getItem("selectedMatch");
  const currentAnalysis = analysisData ? JSON.parse(analysisData) : null;
  const currentMatch = selectedMatch ? JSON.parse(selectedMatch) : null;

  const handleRunWorkflow = () => {
    if (!currentAnalysis) {
      toast.error("No analysis data available. Please start from Intake page.");
      navigate("/");
      return;
    }

    setIsRunning(true);
    setLogs([
      { timestamp: "14:23:45", level: "info", message: "Workflow initialized" },
      {
        timestamp: "14:23:46",
        level: "info",
        message: "Loading intake data from vector store",
      },
    ]);

    // Simulate workflow execution
    const simulatedLogs: WorkflowLog[] = [
      { timestamp: "14:23:47", level: "info", message: "Embedding intake via Gemini..." },
      {
        timestamp: "14:23:48",
        level: "success",
        message: "✓ Embedding complete (512 dimensions)",
      },
      {
        timestamp: "14:23:49",
        level: "info",
        message: "Searching Qdrant for similar events...",
      },
      {
        timestamp: "14:23:51",
        level: "success",
        message: `✓ Found similar events (${currentAnalysis.riskLevel >= 0.8 ? "CRITICAL" : "HIGH"} match)`,
      },
      {
        timestamp: "14:23:52",
        level: "info",
        message: "Evaluating decision rules (Opus workflow)...",
      },
      {
        timestamp: "14:23:53",
        level: currentAnalysis.riskLevel >= 0.7 ? "warning" : "info",
        message: `${currentAnalysis.riskLevel >= 0.7 ? "⚠" : "✓"} Risk level ${(currentAnalysis.riskLevel * 100).toFixed(0)}% > threshold (70%)`,
      },
      {
        timestamp: "14:23:54",
        level: "info",
        message: currentAnalysis.riskLevel >= 0.7 ? "Routing to EMERGENCY handler" : "Routing to ALERT handler",
      },
      {
        timestamp: "14:23:55",
        level: "info",
        message: "AI review checkpoint (Gemini safety)...",
      },
      {
        timestamp: "14:23:57",
        level: "success",
        message: "✓ AI review passed (bias score: 0.02)",
      },
      {
        timestamp: "14:23:58",
        level: "info",
        message: "Generating audit trail and recommendations...",
      },
      {
        timestamp: "14:23:59",
        level: "success",
        message: "✓ Workflow complete! Ready for delivery phase.",
      },
    ];

    simulatedLogs.forEach((log, idx) => {
      setTimeout(() => {
        setLogs((prev) => [...prev, log]);
        if (idx === simulatedLogs.length - 1) {
          setIsRunning(false);
          toast.success("Workflow executed successfully!");
        }
      }, (idx + 2) * 350);
    });
  };

  const handleReset = () => {
    setLogs([
      { timestamp: "14:23:45", level: "info", message: "Workflow initialized" },
      {
        timestamp: "14:23:46",
        level: "info",
        message: "Loading intake data from vector store",
      },
    ]);
    toast.info("Workflow reset");
  };

  const handleExportJSON = () => {
    if (!currentAnalysis) {
      toast.error("No workflow data to export");
      return;
    }

    const exportData = {
      timestamp: new Date().toISOString(),
      analysis: currentAnalysis,
      match: currentMatch,
      logs,
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `workflow-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success("Workflow exported as JSON");
  };

  const handleDebugMode = () => {
    const debugInfo = {
      analysis: currentAnalysis,
      match: currentMatch,
      logs,
    };
    console.log("Debug Mode:", debugInfo);
    toast.success("Debug info logged to console");
  };

  const handleProceedToDelivery = () => {
    if (!currentAnalysis) {
      toast.error("Complete workflow first");
      return;
    }

    toast.success("Proceeding to delivery phase...");
    sessionStorage.setItem("workflowLogs", JSON.stringify(logs));

    setTimeout(() => {
      navigate("/output");
    }, 500);
  };

  return (
    <Layout activeRoute="workflow">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Automated Workflow</h1>
          <p className="text-lg text-muted-foreground">
            Technical dashboard for decision routing, quality checks, and audit generation
          </p>
          {currentAnalysis && (
            <p className="text-sm text-primary mt-2">
              📊 Processing: {currentAnalysis.disasterType} - Risk {(currentAnalysis.riskLevel * 100).toFixed(0)}%
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Workflow flow diagram */}
          <div className="lg:col-span-2">
            <div className="bg-card border border-border rounded-xl p-8">
              <h2 className="font-bold text-lg mb-6">Workflow Pipeline</h2>

              <div className="space-y-0">
                {/* Step 1 */}
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary">1</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">Import Data</h3>
                    <p className="text-sm text-muted-foreground">
                      {currentAnalysis ? `Loaded: ${currentAnalysis.disasterType}` : "Load from API / Sheets / User Upload"}
                    </p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0 mt-1" />
                </div>

                <div className="w-1 h-8 bg-gradient-to-b from-success to-primary ml-6 mb-2"></div>

                {/* Step 2 */}
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary">2</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">Vector Embedding</h3>
                    <p className="text-sm text-muted-foreground">
                      {currentAnalysis ? "Embedding to Qdrant" : "Gemini API → Qdrant Search"}
                    </p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0 mt-1" />
                </div>

                <div className="w-1 h-8 bg-gradient-to-b from-primary to-primary ml-6 mb-2"></div>

                {/* Step 3 */}
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary">3</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">Decision Logic</h3>
                    <p className="text-sm text-muted-foreground">
                      {currentAnalysis
                        ? `Route: ${currentAnalysis.riskLevel >= 0.7 ? "EMERGENCY" : "ALERT"}`
                        : "Rules engine + AI decision (Opus)"}
                    </p>
                  </div>
                  {isRunning && <Clock className="w-5 h-5 text-alert animate-spin flex-shrink-0 mt-1" />}
                  {!isRunning && <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0 mt-1" />}
                </div>

                <div className="w-1 h-8 bg-gradient-to-b from-primary to-primary ml-6 mb-2"></div>

                {/* Step 4 */}
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary">4</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">AI Review Checkpoint</h3>
                    <p className="text-sm text-muted-foreground">
                      {!isRunning ? "✓ Safety & Bias Detection Passed" : "Checking..."}
                    </p>
                  </div>
                  {!isRunning && <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0 mt-1" />}
                </div>

                <div className="w-1 h-8 bg-gradient-to-b from-primary to-primary ml-6 mb-2"></div>

                {/* Step 5 */}
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-primary">5</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">Deliver Output</h3>
                    <p className="text-sm text-muted-foreground">
                      Email / Slack / PDF Audit + Funding Pool
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border space-y-3">
                <button
                  onClick={handleRunWorkflow}
                  disabled={isRunning}
                  className={cn(
                    "w-full flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all",
                    isRunning
                      ? "bg-alert text-white cursor-wait"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  )}
                >
                  <PlayCircle className="w-5 h-5" />
                  {isRunning ? "Running..." : "Execute Workflow"}
                </button>

                {!isRunning && (
                  <button
                    onClick={handleProceedToDelivery}
                    disabled={!currentAnalysis}
                    className="w-full flex items-center gap-2 px-6 py-2 rounded-lg font-semibold bg-success/20 text-success hover:bg-success/30 transition-all disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Proceed to Delivery
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={handleRunWorkflow}
                  disabled={isRunning}
                  className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors text-sm font-medium disabled:opacity-50"
                >
                  <PlayCircle className="w-4 h-4" />
                  Run Workflow
                </button>
                <button
                  onClick={handleReset}
                  className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors text-sm font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset
                </button>
                <button
                  onClick={handleExportJSON}
                  className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors text-sm font-medium"
                >
                  <Download className="w-4 h-4" />
                  Export JSON
                </button>
                <button
                  onClick={handleDebugMode}
                  className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors text-sm font-medium"
                >
                  <Bug className="w-4 h-4" />
                  Debug Mode
                </button>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="font-bold mb-3 text-sm">Pipeline Stats</h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground text-xs">Accuracy</dt>
                  <dd className="font-bold text-lg">
                    {currentAnalysis ? (currentAnalysis.confidence * 100).toFixed(1) : "94.2"}%
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Risk Level</dt>
                  <dd className="font-bold text-lg">
                    {currentAnalysis ? (currentAnalysis.riskLevel * 100).toFixed(0) : "—"}%
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">Bias Score</dt>
                  <dd className="font-bold text-lg text-success">0.02</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Logs section */}
        <div className="bg-background border border-border rounded-xl overflow-hidden">
          <div className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-muted-foreground" />
              <h2 className="font-bold">Execution Logs</h2>
            </div>
            <button
              onClick={handleReset}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear
            </button>
          </div>

          <div className="p-6 font-mono text-sm space-y-1 max-h-96 overflow-y-auto bg-background/50">
            {logs.map((log, idx) => (
              <div key={idx} className="flex gap-3 items-start">
                <span className="text-muted-foreground w-20 flex-shrink-0">{log.timestamp}</span>

                <span
                  className={cn(
                    "w-4 h-4 flex-shrink-0 mt-0.5 rounded-full",
                    log.level === "success"
                      ? "bg-success"
                      : log.level === "error"
                        ? "bg-fire"
                        : log.level === "warning"
                          ? "bg-alert"
                          : "bg-primary"
                  )}
                ></span>

                <span
                  className={cn(
                    log.level === "success"
                      ? "text-success"
                      : log.level === "error"
                        ? "text-fire"
                        : log.level === "warning"
                          ? "text-alert"
                          : "text-muted-foreground"
                  )}
                >
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
