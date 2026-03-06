# Instantly Yellow

Instantly is a pay-per-prompt AI starter built for Yellow. This version keeps the clean demo flow, adds Yellow sandbox faucet support, and replaces the misleading fake "mainnet" story with an honest server integration point for real settlement.

## What changed

- keeps the demo UX for instant local testing
- adds `/api/yellow/config` so the UI knows whether it is in demo, sandbox, or mainnet mode
- adds `/api/yellow/faucet` to request Yellow sandbox test funds
- updates `/api/yellow/settle` so:
  - `demo` mode still simulates settlement locally
  - `sandbox` and `mainnet` mode require a real settlement worker endpoint
- updates the UI to capture a wallet address, request sandbox funds, and show settlement notes and tx hashes

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Modes

### Demo

Set:

```bash
YELLOW_MODE=demo
```

This keeps everything local and gives you a clean presentation flow.

### Sandbox

Set:

```bash
YELLOW_MODE=sandbox
```

You can request `ytest.usd` from the Yellow sandbox faucet inside the app. To make settlement real, also set `YELLOW_SETTLEMENT_WEBHOOK_URL` to your settlement worker.

### Mainnet

Set:

```bash
YELLOW_MODE=mainnet
```

The UI will stop pretending settlement is live. You must provide `YELLOW_SETTLEMENT_WEBHOOK_URL`.

## Settlement worker contract

Your external worker should accept POST JSON like this:

```json
{
  "sessionId": "sess_123",
  "amount": 0.05,
  "txId": "tx_123",
  "walletAddress": "0xabc...",
  "mode": "sandbox",
  "asset": "ytest.usd"
}
```

And return JSON like this:

```json
{
  "status": "settled",
  "txHash": "0x...",
  "settlementId": "yellow_123",
  "note": "Settlement submitted to Yellow"
}
```

## Important

This repo is now **Yellow-ready**, not magically Yellow-complete. For a real Yellow accelerator review, you still need a worker that signs and submits actual Yellow transfers in sandbox or mainnet.
