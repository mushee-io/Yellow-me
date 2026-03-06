import { NextResponse } from "next/server";
import { uid } from "@/lib/utils";
import type { DemoState, TxItem, YellowMode } from "@/lib/types";
import { getYellowAsset } from "@/lib/yellow";

export const runtime = "nodejs";

type Body = {
  sessionId: string;
  amount: number;
  prompt: string;
  state?: DemoState;
  walletAddress?: string;
  mode?: YellowMode;
};

function generateAnswer(prompt: string) {
  const p = prompt.trim();
  const short = p.length > 220 ? p.slice(0, 220) + "…" : p;
  return [
    "Here’s a punchy output you can use right away:",
    "",
    "—",
    `Prompt: ${short}`,
    "",
    "• Key idea: Make Web3 feel instant.",
    "• What Yellow unlocks: fast execution + immediate settlement.",
    "• Why it matters: better UX, micro-payments, and real-time apps.",
    "",
    "Turn this starter into production by swapping the demo answer generator for your model API and wiring live Yellow settlement in the server route.",
  ].join("\n");
}

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const { sessionId, amount, prompt } = body;

  if (!sessionId || !Number.isFinite(amount) || amount <= 0 || !prompt?.trim()) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const mode = body.mode || body.state?.mode || "demo";
  const asset = getYellowAsset(mode);

  const tx: TxItem = {
    id: uid("tx"),
    createdAt: Date.now(),
    label: "AI action: prompt",
    amount,
    status: "pending",
    network: mode,
    asset,
  };

  const origin = req.headers.get("origin") ?? "http://localhost:3000";
  const settleRes = await fetch(`${origin}/api/yellow/settle`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      sessionId,
      amount,
      txId: tx.id,
      mode,
      walletAddress: body.walletAddress || body.state?.walletAddress,
      asset,
    }),
    cache: "no-store",
  }).catch(() => null as any);

  const settleJson = settleRes ? await settleRes.json().catch(() => ({})) : {};
  const settledOk = Boolean(settleRes && settleRes.ok && settleJson?.status === "settled");

  const newTx: TxItem = {
    ...tx,
    status: settledOk ? "settled" : "failed",
    note: String(settleJson?.note || settleJson?.error || ""),
    txHash: settleJson?.txHash ? String(settleJson.txHash) : undefined,
    settlementId: settleJson?.settlementId ? String(settleJson.settlementId) : undefined,
  };

  const prevState: DemoState = body.state ?? {
    sessionId,
    balance: mode === "demo" ? 10.0 : 0,
    txs: [],
    walletAddress: body.walletAddress,
    mode,
    asset,
  };

  const nextBalance = mode === "demo"
    ? Math.max(0, prevState.balance - amount)
    : prevState.balance;

  const nextState: DemoState = {
    ...prevState,
    sessionId,
    walletAddress: body.walletAddress || prevState.walletAddress,
    mode,
    asset,
    balance: settledOk ? nextBalance : prevState.balance,
    txs: [newTx, ...(prevState.txs ?? [])],
  };

  const answer = generateAnswer(prompt);
  return NextResponse.json({ state: nextState, answer, settlement: settleJson });
}
