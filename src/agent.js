import { GoogleGenerativeAI } from "@google/generative-ai";
import { readFile, writeFile } from "fs/promises";
import { config } from "../config/config.js";
import { runFileTool, fileToolDefinition } from "../tools/files.js";
import { runShellTool, shellToolDefinition } from "../tools/shell.js";
import { runAppTool, appToolDefinition } from "../tools/app.js";

const genAI = new GoogleGenerativeAI(config.gemini.apiKey);

async function loadSystemPrompt() {
  try {
    return await readFile(config.skills.defaultSkillPath, "utf-8");
  } catch {
    return "You are MonoClaw, a helpful terminal AI agent.";
  }
}

async function loadHistory() {
  try {
    const raw = await readFile(config.memory.historyPath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveHistory(history) {
  const trimmed = history.slice(-config.memory.maxHistory);
  await writeFile(
    config.memory.historyPath,
    JSON.stringify(trimmed, null, 2),
    "utf-8",
  );
}

async function dispatchTool(name, args) {
  if (name === "file_operations") return runFileTool(args);
  if (name === "shell_command") return runShellTool(args);
  if (name === "open_app") return runAppTool(args);
  return { success: false, error: `Unknown tool: "${name}"` };
}

export async function runAgent(userMessage, onChunk) {
  const systemPrompt = await loadSystemPrompt();
  const history = await loadHistory();

  const model = genAI.getGenerativeModel({
    model: config.gemini.model,
    systemInstruction: systemPrompt,
    tools: [
      {
        functionDeclarations: [
          fileToolDefinition,
          shellToolDefinition,
          appToolDefinition,
        ],
      },
    ],
    generationConfig: config.gemini.generationConfig,
  });

  const chat = model.startChat({ history });

  let response = await chat.sendMessage(userMessage);

  while (true) {
    const parts = response.response.candidates[0].content.parts;

    const toolCalls = parts.filter((p) => p.functionCall);
    const textParts = parts.filter((p) => p.text);

    if (toolCalls.length === 0) {
      const finalText = textParts.map((p) => p.text).join("");

      const updatedHistory = await chat.getHistory();
      await saveHistory(updatedHistory);

      return finalText;
    }

    const toolResults = [];

    for (const part of toolCalls) {
      const { name, args } = part.functionCall;

      if (onChunk) onChunk(`[tool] ${name}(${JSON.stringify(args)})\n`);

      const result = await dispatchTool(name, args);

      if (onChunk) {
        const preview = result.success
          ? String(result.result).slice(0, 200)
          : `error: ${result.error}`;
        onChunk(`[result] ${preview}\n`);
      }

      toolResults.push({
        functionResponse: {
          name,
          response: result,
        },
      });
    }

    response = await chat.sendMessage(toolResults);
  }
}
