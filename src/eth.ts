import { sendTelegram } from "./telegram";

const ETH_THRESHOLD = 500;
const CHAT_ID = process.env.CHAT_ID!;
const ETHERSCAN_KEY = process.env.ETHERSCAN_API_KEY!;

let lastSeenEthBlock = 0;

interface EthTx {
  hash: string;
  value: string;
  from: string;
  to: string;
  blockNumber: string;
}

function weiToEth(wei: string): number {
  return parseInt(wei) / 1e18;
}

function fmtEth(eth: number): string {
  return eth.toLocaleString("en", { maximumFractionDigits: 1 });
}

async function getLatestEthBlock(): Promise<number> {
  const url = `https://api.etherscan.io/api?module=proxy&action=eth_blockNumber&apikey=${ETHERSCAN_KEY}`;
  const res = await fetch(url);
  const data = await res.json() as { result: string };
  return parseInt(data.result, 16);
}

async function getEthBlockTxs(blockNum: number): Promise<EthTx[]> {
  const hex = "0x" + blockNum.toString(16);
  const url = `https://api.etherscan.io/api?module=proxy&action=eth_getBlockByNumber&tag=${hex}&boolean=true&apikey=${ETHERSCAN_KEY}`;
  const res = await fetch(url);
  const data = await res.json() as { result: { transactions: EthTx[] } };
  return data.result?.transactions ?? [];
}

async function getEthPrice(): Promise<number> {
  try {
    const url = `https://api.etherscan.io/api?module=stats&action=ethprice&apikey=${ETHERSCAN_KEY}`;
    const res = await fetch(url);
    const data = await res.json() as { result: { ethusd: string } };
    return parseFloat(data.result.ethusd);
  } catch {
    return 3000;
  }
}

export async function checkEth(): Promise<void> {
  try {
    const latestBlock = await getLatestEthBlock();
    if (latestBlock <= lastSeenEthBlock) return;

    const txs = await getEthBlockTxs(latestBlock);
    lastSeenEthBlock = latestBlock;

    const whales = txs.filter((tx) => weiToEth(tx.value) >= ETH_THRESHOLD);

    for (const tx of whales) {
      const ethAmount = weiToEth(tx.value);
      const ethPrice = await getEthPrice();
      const usdValue = ethAmount * ethPrice;

      const msg = [
        `🐋 <b>ETH Whale Alert!</b>`,
        ``,
        `💰 Сумма: <b>${fmtEth(ethAmount)} ETH</b> (~$${(usdValue / 1e6).toFixed(1)}M)`,
        `📤 От: <code>${tx.from.slice(0, 10)}...${tx.from.slice(-6)}</code>`,
        `📥 Куда: <code>${tx.to ? tx.to.slice(0, 10) + "..." + tx.to.slice(-6) : "Contract"}</code>`,
        `🔗 <a href="https://etherscan.io/tx/${tx.hash}">Посмотреть транзакцию</a>`,
        `📦 Блок: ${latestBlock}`,
      ].join("\n");

      await sendTelegram(CHAT_ID, msg);
      console.log(`[ETH] Whale tx: ${fmtEth(ethAmount)} ETH — ${tx.hash.slice(0, 12)}...`);
    }

    if (whales.length === 0) {
      console.log(`[ETH] Block ${latestBlock}: no whale txs (checked ${txs.length} txs)`);
    }
  } catch (e) {
    console.error("[ETH] Check failed:", e);
  }
}
