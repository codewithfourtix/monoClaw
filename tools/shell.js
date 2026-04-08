import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

const TIMEOUT_MS = 30_000;

async function runShellOp({ command, cwd }) {
  try {
    const options = {
      timeout: TIMEOUT_MS,
      cwd: cwd || process.cwd(),
      maxBuffer: 1024 * 1024 * 5,
    };

    const { stdout, stderr } = await execAsync(command, options);

    return {
      success: true,
      result: stdout.trim() || "(no output)",
      stderr: stderr.trim() || null,
    };
  } catch (err) {
    return {
      success: false,
      error: err.message,
      stderr: err.stderr?.trim() || null,
      exitCode: err.code || null,
    };
  }
}

export async function runShellTool({ command, cwd }) {
  if (!command || typeof command !== "string") {
    return { success: false, error: "No command provided." };
  }

  const blocked = ["rm -rf /", "mkfs", "dd if=", ":(){:|:&};:"];
  const hit = blocked.find((b) => command.includes(b));
  if (hit) {
    return {
      success: false,
      error: `Blocked: command matches dangerous pattern "${hit}". Refusing to run.`,
    };
  }

  return runShellOp({ command, cwd });
}

export const shellToolDefinition = {
  name: "shell_command",
  description:
    "Execute a shell command on the local machine and return its output. Use for file system tasks, running scripts, checking system info, installing packages, and anything a terminal can do.",
  parameters: {
    type: "object",
    properties: {
      command: {
        type: "string",
        description: "The shell command to execute.",
      },
      cwd: {
        type: "string",
        description:
          "Optional working directory to run the command in. Defaults to the current directory.",
      },
    },
    required: ["command"],
  },
};
