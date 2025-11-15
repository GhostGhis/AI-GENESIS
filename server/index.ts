import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  handleAnalyzeIntake,
  handleSearchVectors,
  handleExecuteWorkflow,
  handleGDACSAlerts,
  handleWeatherForecast,
  handleFundingStatus,
  handleDonate,
  handleDeliverOutput,
  handleGenerateAudit,
  handleBlockchainDonate,
} from "./routes/echorelief";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // EchoRelief API routes
  app.post("/api/analyze-intake", handleAnalyzeIntake);
  app.get("/api/search-vectors", handleSearchVectors);
  app.post("/api/execute-workflow", handleExecuteWorkflow);
  app.get("/api/alerts/gdacs", handleGDACSAlerts);
  app.get("/api/weather/forecast", handleWeatherForecast);
  app.get("/api/funding-status", handleFundingStatus);
  app.post("/api/donate", handleDonate);
  app.post("/api/deliver-output", handleDeliverOutput);
  app.post("/api/generate-audit", handleGenerateAudit);
  app.post("/api/blockchain/donate", handleBlockchainDonate);

  return app;
}
