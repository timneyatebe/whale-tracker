import "dotenv/config";
import { checkBtc } from "./btc";
import { checkEth } from "./eth";
import { sendTelegram } from "./telegram";

const INTERVAL_MS = 10 * 60 * 1000;
const CHAT_ID = process.env.CHAT_ID!;

function validateEnv() {
  const required = ["BOT_TOKEN", "CHAT_ID", "ETHERSCAN_API_KEY"];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    throw new Error(`Missing env vars: ${missing.join(", ")}`);
  }
}

async function run() {
  console.log("🐋 Whale Tracker started");
  console.log(`   BTC threshold: 100+ BTC`);
  console.log(`   ETH threshold: 500+ ETH`);
  console.log(`   Interval: every 10 minutes`);
  console.log("");

  await sendTelegram(
    CHAT_ID,
    [
      "🐋 <b>Whale Tracker запущен!</b>",
      "",
      "Слежу за крупными транзакциями:",
      "• BTC: порог 100+ BTC",
      "• ETH: порог 500+ ETH",
      "",
      "<i>Проверка каждые 10 минут</i>",
    ].join("\n")
  );

  await Promise.all([checkBtc(), checkEth()]);

  setInterval(async () => {
    await Promise.all([checkBtc(), checkEth()]);
  }, INTERVAL_MS);
}

validateEnv();
run().catch(console.error);
