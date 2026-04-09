import dotenv from "dotenv";
import { Client, GatewayIntentBits, ChannelType } from "discord.js";
import { runAgent } from "../src/agent.js";

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.on("ready", () => {
  console.log(`✓ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (msg) => {
  console.log(`Message from ${msg.author.tag}: ${msg.content}`);

  if (msg.author.bot) {
    console.log("Ignoring bot message");
    return;
  }

  try {
    console.log(`Processing: ${msg.content}`);
    const response = await runAgent(msg.content);
    await msg.reply(response);
    console.log("Reply sent");
  } catch (err) {
    console.error("Error:", err.message);
    msg.reply(`Error: ${err.message}`).catch(console.error);
  }
});

client.login(process.env.DISCORD_TOKEN);
