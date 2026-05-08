# 🐋 whale-tracker

On-chain whale transaction tracker for BTC and ETH — sends Telegram alerts when large transactions are detected.

## Features

- 🔍 Monitors every new BTC and ETH block in real time
- 🐋 Detects transactions above configurable thresholds
- 📲 Instant Telegram notifications with tx details and explorer links
- ⏱ Checks every 10 minutes
- 🔒 Type-safe TypeScript codebase

## Alert example

```
🐋 BTC Whale Alert!

💰 Сумма: 1,240 BTC (~$74.4M)
📤 От: 1A1zP1eP5Q...
📥 Куда: multiple outputs
🔗 Посмотреть транзакцию
📦 Блок: 842301
```

## Thresholds

| Coin | Threshold |
|------|-----------|
| BTC  | 100+ BTC  |
| ETH  | 500+ ETH  |

## Getting Started

### 1. Get API keys

- **Telegram bot token** — talk to [@BotFather](https://t.me/BotFather)
- **Telegram Chat ID** — talk to [@userinfobot](https://t.me/userinfobot)
- **Etherscan API key** — register at [etherscan.io/apis](https://etherscan.io/apis) (free)

### 2. Install

```bash
git clone https://github.com/timneyatebe/whale-tracker.git
cd whale-tracker
npm install
```

### 3. Configure

```bash
cp .env.example .env
# Fill in BOT_TOKEN, CHAT_ID, ETHERSCAN_API_KEY
```

### 4. Run

```bash
# Development
npm run dev

# Production
npm run build && npm start
```

## Project Structure

```
src/
├── index.ts    — entry point, scheduler
├── btc.ts      — BTC block scanner
├── eth.ts      — ETH block scanner
└── telegram.ts — Telegram notifier
```

## APIs used

- [Blockchain.info](https://blockchain.info) — BTC blocks (no key needed)
- [Etherscan](https://etherscan.io/apis) — ETH blocks (free key)
- [Telegram Bot API](https://core.telegram.org/bots/api) — notifications

## License

MIT
