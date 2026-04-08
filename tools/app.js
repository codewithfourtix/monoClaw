import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

const APP_ALIASES = {
  chrome: "chrome",
  "google chrome": "chrome",
  firefox: "firefox",
  edge: "msedge",
  "microsoft edge": "msedge",
  msedge: "msedge",
  notepad: "notepad",
  calculator: "calc",
  calc: "calc",
  explorer: "explorer",
  "file explorer": "explorer",
  paint: "mspaint",
  word: "winword",
  excel: "excel",
  powerpoint: "powerpnt",
  vscode: "code",
  "visual studio code": "code",
  terminal: "wt",
  "windows terminal": "wt",
  cmd: "cmd",
  powershell: "powershell",
  spotify: "spotify",
  discord: "discord",
  slack: "slack",
  zoom: "zoom",
};

async function openApp({ app }) {
  const key = app.toLowerCase().trim();
  const command = APP_ALIASES[key] || key;

  try {
    await execAsync(`start ${command}`);
    return { success: true, result: `Opened ${app}` };
  } catch (err) {
    try {
      await execAsync(`powershell -Command "Start-Process '${command}'"`);
      return { success: true, result: `Opened ${app} via PowerShell` };
    } catch (err2) {
      return { success: false, error: err2.message };
    }
  }
}

export async function runAppTool({ app }) {
  if (!app || typeof app !== "string") {
    return { success: false, error: "No app name provided." };
  }
  return openApp({ app });
}

export const appToolDefinition = {
  name: "open_app",
  description:
    "Open any application on the Windows machine by name. Use this to launch apps like Chrome, Edge, Notepad, Calculator, VS Code, Spotify, Discord, File Explorer, and so on.",
  parameters: {
    type: "object",
    properties: {
      app: {
        type: "string",
        description:
          "The name of the application to open. For example: chrome, edge, notepad, calculator, spotify, discord, vscode.",
      },
    },
    required: ["app"],
  },
};
