import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, "../.env") });

export const config = {
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-2.5-flash",
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
    },
  },
  memory: {
    historyPath: join(__dirname, "../memory/history.json"),
    maxHistory: 50,
  },
  skills: {
    defaultSkillPath: join(__dirname, "../skills/default.md"),
  },
  app: {
    name: "MonoClaw",
    version: "1.0.0",
    env: process.env.NODE_ENV || "development",
  },
};

if (!config.gemini.apiKey) {
  console.error("[config] GEMINI_API_KEY is missing from .env");
  process.exit(1);
}
