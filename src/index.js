import readline from "readline";
import { runAgent } from "./agent.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: true,
});

const PROMPT = "\nmonoClaw > ";

function print(text) {
  process.stdout.write(text);
}

function printLine(text = "") {
  process.stdout.write(text + "\n");
}

function banner() {
  const colors = {
    reset: "\x1b[0m",
    bright: "\x1b[1m",
    cyan: "\x1b[36m",
    magenta: "\x1b[35m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
  };

  const logo = `
  ${colors.cyan}${colors.bright}
    ███╗   ███╗ ██████╗ ███╗   ██╗ ██████╗ ██████╗ ██╗      █████╗ ██╗    ██╗
    ████╗ ████║██╔═══██╗████╗  ██║██╔═══██╗██╔════╝██║     ██╔══██╗██║    ██║
    ██╔████╔██║██║   ██║██╔██╗ ██║██║   ██║██║     ██║     ███████║██║ █╗ ██║
    ██║╚██╔╝██║██║   ██║██║╚██╗██║██║   ██║██║     ██║     ██╔══██║██║███╗██║
    ██║ ╚═╝ ██║╚██████╔╝██║ ╚████║╚██████╔╝╚██████╗███████╗██║  ██║╚███╔███╔╝
    ╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝  ╚═════╝╚══════╝╚═╝  ╚═╝ ╚══╝╚══╝ 
  ${colors.reset}`;

  printLine(logo);
  printLine(`  ${colors.green}${colors.bright}v1.0.0${colors.reset}`);
  printLine(
    `  ${colors.magenta}terminal ai agent${colors.reset} • ${colors.yellow}type your request${colors.reset}`,
  );
  printLine(`  ${colors.cyan}ctrl+c to exit${colors.reset}`);
  printLine();
}

function ask() {
  rl.question(PROMPT, async (input) => {
    const userMessage = input.trim();

    if (!userMessage) {
      return ask();
    }

    if (
      userMessage.toLowerCase() === "exit" ||
      userMessage.toLowerCase() === "quit"
    ) {
      printLine("\nbye.");
      rl.close();
      process.exit(0);
    }

    printLine();

    try {
      const finalAnswer = await runAgent(userMessage, (chunk) => {
        print(chunk);
      });

      printLine();
      printLine(finalAnswer);
    } catch (err) {
      printLine(`\n[error] ${err.message}`);
    }

    ask();
  });
}

rl.on("SIGINT", () => {
  printLine("\n\nbye.");
  process.exit(0);
});

banner();
ask();
