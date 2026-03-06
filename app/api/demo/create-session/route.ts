import { NextResponse } from "next/server";
import { uid } from "@/lib/utils";
import type { DemoState, YellowMode } from "@/lib/types";
import { getYellowAsset, getYellowMode } from "@/lib/yellow";

export const runtime = "nodejs";

type Body = {
  walletAddress?: string;
  mode?: YellowMode;
};

export async function POST(req: Request) {
  let body: Body = {};
  try {
    body = (await req.json()) as Body;
  } catch {
    body = {};
  }

  const envMode = getYellowMode();
  const requestedMode = body.mode && ["demo", "sandbox", "mainnet"].includes(body.mode) ? body.mode : envMode;

  const state: DemoState = {
    sessionId: uid("sess"),
    balance: requestedMode === "demo" ? 10.0 : 0,
    txs: [],
    walletAddress: body.walletAddress?.trim() || undefined,
    mode: requestedMode,
    asset: getYellowAsset(requestedMode),
  };

  return NextResponse.json(state);
}
