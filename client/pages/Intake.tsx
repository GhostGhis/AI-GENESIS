import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Upload, Mic, FileText, Image, Video, AlertCircle, CheckCircle2, Loader2, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { analyzeInput, formatAnalysisOutput, AnalysisOutput } from "@/lib/analysis-engine";
import { toast } from "@/components/ui/sonner";

export default function Intake() {
  const navigate = useNavigate();
  const [dragActive, setDragActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<{ formatted: string; data: AnalysisOutput } | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [textInput, setTextInput] = useState("");
  const dragRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<MediaRecorder | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFiles = async (files: File[]) => {
    setUploadedFiles((prev) => [...prev, ...files]);
    setIsAnalyzing(true);
    setAnalysis(null);

    try {
      // Read file content
      let content = "";
      for (const file of files) {
        if (file.type.startsWith("text")) {
          content += await file.text();
        } else if (file.type.startsWith("audio")) {
          content = `Voice input detected: ${file.name}`;
        } else if (file.type.startsWith("image")) {
          content = `Image uploaded: ${file.name}. Image analysis would extract disaster details.`;
        } else if (file.type.startsWith("video")) {
          content = `Video uploaded: ${file.name}. Video analysis would extract disaster details and severity.`;
        }
      }

      // Run analysis
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const analysisResult = analyzeInput({ content, fileType: files[0].type, fileName: files[0].name });
      const formatted = formatAnalysisOutput(analysisResult);

      setAnalysis({ formatted, data: analysisResult });
      toast.success("Analysis complete! Review the results below.");
    } catch (error) {
      toast.error("Failed to analyze file");
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioRef.current = recorder;
      setIsRecording(true);
      toast.success("Recording started...");

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          const audioBlob = new Blob([e.data], { type: "audio/webm" });
          const audioFile = new File([audioBlob], `voice-${Date.now()}.webm`, {
            type: "audio/webm",
          });
          handleFiles([audioFile]);
        }
      };

      recorder.start();
    } catch (error) {
      toast.error("Microphone access denied");
      console.error("Microphone error:", error);
    }
  };

  const stopRecording = () => {
    if (audioRef.current && isRecording) {
      audioRef.current.stop();
      setIsRecording(false);
      toast.success("Recording stopped and processing...");
    }
  };

  const handleTextInput = async () => {
    if (!textInput.trim()) {
      toast.error("Please enter some text");
      return;
    }

    setIsAnalyzing(true);
    setAnalysis(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const analysisResult = analyzeInput({ content: textInput });
      const formatted = formatAnalysisOutput(analysisResult);

      setAnalysis({ formatted, data: analysisResult });
      toast.success("Analysis complete!");
    } catch (error) {
      toast.error("Analysis failed");
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApprove = () => {
    if (!analysis) return;

    // Store analysis in session storage for next page
    sessionStorage.setItem("currentAnalysis", JSON.stringify(analysis.data));
    toast.success("Analysis approved! Proceeding to search...");

    setTimeout(() => {
      navigate("/search");
    }, 500);
  };

  const handleRevise = () => {
    setAnalysis(null);
    setUploadedFiles([]);
    setTextInput("");
    toast.info("Ready for a new report");
  };

  const copyAnalysis = () => {
    if (analysis) {
      navigator.clipboard.writeText(analysis.formatted);
      toast.success("Copied to clipboard!");
    }
  };

  return (
    <Layout activeRoute="intake">
      <div className="max-w-4xl mx-auto">
        {/* Hero section */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Report an Emergency</h1>
          <p className="text-lg text-muted-foreground">
            Simple, accessible, and fast. Tell us about the disaster in any way you're comfortable.
          </p>
        </div>

        {/* Main intake area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          {/* Drag-drop zone */}
          <div className="lg:col-span-2">
            <div
              ref={dragRef}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all min-h-[300px] flex items-center justify-center",
                dragActive
                  ? "border-primary bg-primary/10 scale-105"
                  : "border-muted bg-card hover:bg-card/80 hover:border-muted-foreground"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && handleFiles(Array.from(e.target.files))}
              />

              <div className="space-y-4">
                <div className="flex justify-center gap-4">
                  <div className="w-16 h-16 bg-primary/20 rounded-xl flex items-center justify-center">
                    <Upload className="w-8 h-8 text-primary" />
                  </div>
                  <div className="w-16 h-16 bg-fire/20 rounded-xl flex items-center justify-center">
                    <Video className="w-8 h-8 text-fire" />
                  </div>
                  <div className="w-16 h-16 bg-alert/20 rounded-xl flex items-center justify-center">
                    <Image className="w-8 h-8 text-alert" />
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-2">Drop files here or click to upload</h2>
                  <p className="text-muted-foreground mb-4">
                    Images, videos, PDFs, or text descriptions
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports: .jpg, .png, .mp4, .pdf, .txt
                  </p>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mt-6 space-y-2">
                    {uploadedFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-sm text-success bg-success/10 p-2 rounded"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{file.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg mb-3">Quick Actions</h3>

            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isAnalyzing}
              className={cn(
                "w-full py-4 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2",
                isRecording
                  ? "bg-fire text-white animate-pulse"
                  : "bg-primary/20 text-primary hover:bg-primary/30 disabled:opacity-50"
              )}
            >
              <Mic className="w-5 h-5" />
              {isRecording ? "Stop Recording" : "🎙️ Voice Input"}
            </button>

            <button
              onClick={() => document.getElementById("text-input")?.focus()}
              className="w-full py-4 px-4 rounded-xl font-semibold bg-muted text-foreground hover:bg-muted/80 transition-all flex items-center justify-center gap-2"
            >
              <FileText className="w-5 h-5" />
              📝 Text Description
            </button>

            <div className="bg-card border border-border rounded-xl p-4 space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase">System Status</p>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span>Intake Ready</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span>AI Analysis: Online</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span>Response Team: Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Text input section */}
        {!analysis && (
          <div className="bg-card border border-border rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-lg mb-4">📝 Text Description</h3>
            <textarea
              id="text-input"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Describe the emergency: type, location, number of people affected, severity, etc. Example: Heavy flooding in Dubai Marina with 20 people stranded..."
              className="w-full bg-background border border-border rounded-lg p-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[120px] resize-none"
            />
            <button
              onClick={handleTextInput}
              disabled={!textInput.trim() || isAnalyzing}
              className="mt-4 bg-primary text-primary-foreground py-2 px-6 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {isAnalyzing ? "Analyzing..." : "Analyze Text"}
            </button>
          </div>
        )}

        {/* Analysis results */}
        {(isAnalyzing || analysis) && (
          <div className="bg-card border border-primary/30 rounded-2xl p-8 mb-8">
            {isAnalyzing ? (
              <div className="flex items-center justify-center gap-3">
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
                <div>
                  <p className="font-semibold">Analyzing your emergency report...</p>
                  <p className="text-sm text-muted-foreground">Processing multimodal data with AI</p>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-start gap-3 mb-4">
                  <AlertCircle className="w-6 h-6 text-fire flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-2">AI Analysis Results</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Smart assessment of your emergency report - Risk: {analysis?.data.riskCategory.toUpperCase()}, Location: {analysis?.data.location}
                    </p>
                  </div>
                  <button
                    onClick={copyAnalysis}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    title="Copy analysis"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-background/50 rounded-xl p-4 mb-4 whitespace-pre-wrap font-mono text-sm">
                  {analysis?.formatted}
                </div>

                {analysis?.data && (
                  <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                    <div className="bg-background/50 rounded p-2">
                      <p className="text-muted-foreground">Risk Score</p>
                      <p className="font-bold text-lg">
                        {(analysis.data.riskLevel * 100).toFixed(0)}%
                      </p>
                    </div>
                    <div className="bg-background/50 rounded p-2">
                      <p className="text-muted-foreground">Confidence</p>
                      <p className="font-bold text-lg">
                        {(analysis.data.confidence * 100).toFixed(0)}%
                      </p>
                    </div>
                    <div className="bg-background/50 rounded p-2">
                      <p className="text-muted-foreground">Affected People</p>
                      <p className="font-bold text-lg">~{analysis.data.affectedPeople}</p>
                    </div>
                    <div className="bg-background/50 rounded p-2">
                      <p className="text-muted-foreground">Type</p>
                      <p className="font-bold">{analysis.data.disasterType}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={handleApprove}
                    className="bg-primary text-primary-foreground py-3 px-6 rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    ✓ Approve & Continue
                  </button>
                  <button
                    onClick={handleRevise}
                    className="bg-muted text-foreground py-3 px-6 rounded-xl font-semibold hover:bg-muted/80 transition-colors"
                  >
                    ↻ Revise Report
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Info cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-xl p-6">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <span className="text-2xl">🚀</span> Fast Processing
            </h4>
            <p className="text-sm text-muted-foreground">
              AI analyzes your report in under 5 seconds
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <span className="text-2xl">🔒</span> Secure & Private
            </h4>
            <p className="text-sm text-muted-foreground">
              Your data is encrypted and protected
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <span className="text-2xl">🌍</span> Global Response
            </h4>
            <p className="text-sm text-muted-foreground">
              Reach response teams and aid organizations worldwide
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
