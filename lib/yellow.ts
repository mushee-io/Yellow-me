import type { YellowMode } from "@/lib/types";

export const YELLOW_ENVIRONMENTS = {
  sandbox: {
    mode: "sandbox" as const,
    label: "Yellow Sandbox",
    wsUrl: "wss://clearnet-sandbox.yellow.com/ws",
    faucetUrl: "https://clearnet-sandbox.yellow.com/faucet/requestTokens",
    asset: "ytest.usd",
    description: "Test environment for Yellow apps.",
  },
  mainnet: {
    mode: "mainnet" as const,
    label: "Yellow Mainnet",
    wsUrl: "wss://clearnet.yellow.com/ws",
    asset: "usdc",
    description: "Production environment for real assets.",
  },
} as const;

export function getYellowMode(): YellowMode {
  const raw = (process.env.YELLOW_MODE || "demo").toLowerCase();
  if (raw === "sandbox" || raw === "mainnet") return raw;
  return "demo";
}

export function getYellowAsset(mode: YellowMode) {
  if (mode === "sandbox") return YELLOW_ENVIRONMENTS.sandbox.asset;
  if (mode === "mainnet") return YELLOW_ENVIRONMENTS.mainnet.asset;
  return "ytest.usd";
}

export function getSettlementWebhookUrl() {
  return process.env.YELLOW_SETTLEMENT_WEBHOOK_URL?.trim() || "";
}

export function getYellowConfigSummary() {
  const mode = getYellowMode();
  const webhook = getSettlementWebhookUrl();
  const walletConfigured = Boolean(process.env.YELLOW_APP_WALLET_ADDRESS);

  return {
    mode,
    asset: getYellowAsset(mode),
    walletConfigured,
    webhookConfigured: Boolean(webhook),
    environments: YELLOW_ENVIRONMENTS,
    canSettleLive: (mode === "sandbox" || mode === "mainnet") && Boolean(webhook),
  };
}
