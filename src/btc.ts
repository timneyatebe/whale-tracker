import { sendTelegram } from "./telegram";

const BTC_THRESHOLD = 100;
const CHAT_ID = process.env.CHAT_ID!;

let lastSeenBtcBlock = 0;

interface BtcTx {
  hash: string;
  out: { value: number }[];
  inputs: { prev_out?: { addr?: string } }[];
}

function satToBtc(sat: number): number {
  return sat / 1e8;
}

function fmtBtc(btc: number): string {
  return btc.toLocaleString("en", { maximumFractionDigits: 2 });
}

async function getLatestBtcBlock(): Promise<number> {
  const res = await fetch("https://blockchain.info/latestblock");
  const data = await res.json() as { height: number };
  return data.height;
}

async function getBtcBlockTxs(height: number): Promise<BtcTx[]> {
  const res = await fetch(`https://blockchain.info/block-height/${height}?format=json`);
  const data = await res.json() as { blocks: { tx: BtcTx[] }[] };
  return data.blocks[0]?.tx ?? [];
}

export async function checkBtc(): Promise<void> {
  try {
    const latestHeight = await getLatestBtcBlock();
    if (latestHeight <= lastSeenBtcBlock) return;

    const txs = await getBtcBlockTxs(latestHeight);
    lastSeenBtcBlock = latestHeight;

    const whales = txs.filter((tx) => {
      const totalOut = tx.out.reduce((s, o) => s + o.value, 0);
      return satToBtc(totalOut) >= BTC_THRESHOLD;
    });

    for (const tx of whales) {
      const totalBtc = satToBtc(tx.out.reduce((s, o) => s + o.value, 0));
      const fromAddr = tx.inputs[0]?.prev_out?.addr ?? "unknown";
      const toAddr = tx.out[0] ? "multiple outputs" : "unknown";

      const usdValue = totalBtc * (await getBtcPrice());

      const msg = [
        `🐋 <b>BTC Whale Alert!</b>`,
        ``,
        `💰 Сумма: <b>${fmtBtc(totalBtc)} BTC</b> (~$${(usdValue / 1e6).toFixed(1)}M)`,
        `📤 От: <code>${fromAddr.slice(0, 16)}...</code>`,
        `📥 Куда: ${toAddr}`,
        `🔗 <a href="https://www.blockchain.com/btc/tx/${tx.hash}">Посмотреть транзакцию</a>`,
        `📦 Блок: ${latestHeight}`,
      ].join("\n");

      await sendTelegram(CHAT_ID, msg);
      console.log(`[BTC] Whale tx: ${fmtBtc(totalBtc)} BTC — ${tx.hash.slice(0, 12)}...`);
    }

    if (whales.length === 0) {
      console.log(`[BTC] Block ${latestHeight}: no whale txs (checked ${txs.length} txs)`);
    }
  } catch (e) {
    console.error("[BTC] Check failed:", e);
  }
}

async function getBtcPrice(): Promise<number> {
  try {
    const res = await fetch("https://blockchain.info/ticker");
    const data = await res.json() as { USD: { last: number } };
    return data.USD.last;
  } catch {
    return 60000;
  }
}
