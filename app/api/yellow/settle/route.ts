import { NextResponse } from "next/server";
import type { YellowMode } from "@/lib/types";
import { getSettlementWebhookUrl, getYellowAsset, getYellowMode } from "@/lib/yellow";

export const runtime = "nodejs";

type Body = {
  sessionId: string;
  amount: number;
  txId: string;
  walletAddress?: string;
  mode?: YellowMode;
  asset?: string;
};

function simulateSettlement(body: Body) {
  return {
    status: "settled",
    txId: body.txId,
    settlementId: `sim_${body.txId}`,
    settledAt: Date.now(),
    txHash: `0x${Buffer.from(body.txId).toString("hex").slice(0, 64).padEnd(64, "0")}`,
    note: "Demo settlement completed locally. Add a real Yellow settlement webhook to switch to sandbox or mainnet execution.",
  };
}

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  if (!body?.sessionId || !body?.txId || !Number.isFinite(body.amount)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const mode = body.mode || getYellowMode();
  const asset = body.asset || getYellowAsset(mode);
  const webhookUrl = getSettlementWebhookUrl();

  if (mode === "demo") {
    await new Promise((r) => setTimeout(r, 200));
    return NextResponse.json(simulateSettlement({ ...body, mode, asset }));
  }

  if (!webhookUrl) {
    return NextResponse.json(
      {
        status: "failed",
        error: `YELLOW_SETTLEMENT_WEBHOOK_URL is not configured. The app is in ${mode} mode, so it will not fake a live settlement.`,
        note: `Create a small server worker that signs and submits Yellow transfers, then set YELLOW_SETTLEMENT_WEBHOOK_URL to that endpoint. Requested asset: ${asset}.`,
      },
      { status: 501 }
    );
  }

  const upstream = await fetch(webhookUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      ...body,
      mode,
      asset,
    }),
    cache: "no-store",
  }).catch(() => null as Response | null);

  if (!upstream) {
    return NextResponse.json({
      status: "failed",
      error: "Could not reach the configured settlement webhook.",
    }, { status: 502 });
  }

  const text = await upstream.text();
  let payload: any = null;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = { raw: text };
  }

  return NextResponse.json(payload, { status: upstream.status });
}
