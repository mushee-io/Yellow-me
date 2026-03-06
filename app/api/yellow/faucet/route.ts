import { NextResponse } from "next/server";
import { YELLOW_ENVIRONMENTS } from "@/lib/yellow";

export const runtime = "nodejs";

type Body = {
  walletAddress?: string;
};

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const walletAddress = body.walletAddress?.trim();

  if (!walletAddress) {
    return NextResponse.json({ error: "walletAddress is required" }, { status: 400 });
  }

  const response = await fetch(YELLOW_ENVIRONMENTS.sandbox.faucetUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userAddress: walletAddress }),
    cache: "no-store",
  }).catch(() => null as Response | null);

  if (!response) {
    return NextResponse.json({ error: "Could not reach Yellow sandbox faucet" }, { status: 502 });
  }

  const text = await response.text();
  let payload: any = null;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = { raw: text };
  }

  return NextResponse.json({
    ok: response.ok,
    status: response.status,
    faucet: payload,
  }, { status: response.ok ? 200 : response.status });
}
