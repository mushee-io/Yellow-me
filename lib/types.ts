export type TxStatus = "pending" | "settled" | "failed";
export type YellowMode = "demo" | "sandbox" | "mainnet";

export type TxItem = {
  id: string;
  createdAt: number;
  label: string;
  amount: number;
  status: TxStatus;
  network?: YellowMode;
  asset?: string;
  note?: string;
  txHash?: string;
  settlementId?: string;
};

export type DemoState = {
  sessionId: string;
  balance: number;
  txs: TxItem[];
  walletAddress?: string;
  mode?: YellowMode;
  asset?: string;
};
