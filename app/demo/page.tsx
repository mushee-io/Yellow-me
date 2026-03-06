"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { formatToken } from "@/lib/utils";
import type { DemoState, TxItem, YellowMode } from "@/lib/types";
import { AlertCircle, ArrowRight, CheckCircle2, Copy, Droplets, ExternalLink, Loader2, Sparkles, Wallet, Zap } from "lucide-react";

const STORAGE_KEY = "instantly.demo.state.v2";

type YellowConfig = {
  mode: YellowMode;
  asset: string;
  canSettleLive: boolean;
  webhookConfigured: boolean;
  walletConfigured: boolean;
};

function useDemoState() {
  const [state, setState] = React.useState<DemoState | null>(null);

  React.useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setState(JSON.parse(raw));
      } catch {
        // ignore
      }
    }
  }, []);

  React.useEffect(() => {
    if (state) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  return { state, setState };
}

function StatusPill({ tx }: { tx: TxItem }) {
  if (tx.status === "settled") return <Badge variant="ok" className="gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" /> Settled</Badge>;
  if (tx.status === "failed") return <Badge className="gap-1.5"><AlertCircle className="h-3.5 w-3.5" /> Failed</Badge>;
  return <Badge className="gap-1.5"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Pending</Badge>;
}

export default function DemoPage() {
  const { state, setState } = useDemoState();

  const [config, setConfig] = React.useState<YellowConfig | null>(null);
  const [price, setPrice] = React.useState("0.05");
  const [prompt, setPrompt] = React.useState("");
  const [answer, setAnswer] = React.useState("");
  const [walletAddress, setWalletAddress] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [faucetBusy, setFaucetBusy] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/yellow/config", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setConfig(data))
      .catch(() => null);
  }, []);

  const balance = state?.balance ?? 0;
  const mode = state?.mode || config?.mode || "demo";
  const asset = state?.asset || config?.asset || "ytest.usd";

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }

  async function createSession() {
    const res = await fetch("/api/demo/create-session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ walletAddress, mode: config?.mode || "demo" }),
    });
    if (!res.ok) return;
    const data = (await res.json()) as DemoState;
    setState(data);
    if (data.walletAddress) setWalletAddress(data.walletAddress);
    showToast(`${data.mode === "demo" ? "Demo" : "Yellow"} session created.`);
  }

  async function requestFaucet() {
    if (!walletAddress.trim()) {
      showToast("Add a wallet address first.");
      return;
    }
    setFaucetBusy(true);
    const res = await fetch("/api/yellow/faucet", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ walletAddress }),
    });
    setFaucetBusy(false);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(String(err?.error || "Faucet request failed."));
      return;
    }
    showToast("Sandbox faucet request sent.");
  }

  async function reset() {
    localStorage.removeItem(STORAGE_KEY);
    setState(null);
    setPrompt("");
    setAnswer("");
  }

  async function runPrompt() {
    if (!state || busy) return;
    const amount = Number(price);
    if (!Number.isFinite(amount) || amount <= 0) return;
    if (!prompt.trim()) return;

    setBusy(true);
    setAnswer("");

    const res = await fetch("/api/demo/charge-and-generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sessionId: state.sessionId,
        amount,
        prompt,
        state,
        walletAddress,
        mode,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setBusy(false);
      showToast(String(data?.error || "Something went wrong."));
      return;
    }

    setState(data.state as DemoState);
    setAnswer(String(data.answer ?? ""));
    if (data.settlement?.note) showToast(String(data.settlement.note));
    setBusy(false);
  }

  function copySession() {
    if (!state) return;
    navigator.clipboard.writeText(state.sessionId);
    showToast("Copied session id.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-semibold tracking-tight">Instantly</h2>
            <Badge variant="gold" className="gap-1.5"><Zap className="h-3.5 w-3.5" /> {mode === "demo" ? "Demo settlement" : `Yellow ${mode}`}</Badge>
            <Badge>{asset}</Badge>
            {config?.canSettleLive ? <Badge variant="ok">Live webhook ready</Badge> : <Badge>Needs settlement worker</Badge>}
          </div>
          <p className="mt-1 text-sm text-white/65">
            Pay-per-prompt AI with a cleaner path from demo mode to Yellow sandbox or mainnet.
          </p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {!state ? (
            <Button onClick={createSession} className="gap-2">
              <Wallet className="h-4 w-4" /> Create session
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={reset}>
                Reset
              </Button>
              <Button onClick={runPrompt} disabled={busy} className="gap-2">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Run prompt <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {toast ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/75">
          {toast}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="text-sm font-medium text-white/85">Ask AI</div>
                <div className="text-xs text-white/55">Try: “Write a sharp tweet about instant settlement for AI usage.”</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xs text-white/55">Price per action</div>
                <Input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="h-10 w-28"
                  inputMode="decimal"
                />
                <Badge>{asset}</Badge>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-[1fr_auto]">
              <Input
                placeholder="Wallet address for sandbox/mainnet"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
              />
              <Button
                variant="outline"
                className="gap-2"
                onClick={requestFaucet}
                disabled={faucetBusy || mode !== "sandbox"}
              >
                {faucetBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Droplets className="h-4 w-4" />}
                Get sandbox funds
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              placeholder="Type your prompt…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="rounded-2xl border border-white/10 bg-ink-950/50 p-4">
              <div className="text-xs text-white/55">Response</div>
              <div className="mt-2 whitespace-pre-wrap text-sm text-white/80">
                {answer || (busy ? "Generating…" : "Your AI answer will appear here.")}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-white/85">Session</div>
              <Badge>{mode}</Badge>
            </div>

            {state ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-xs text-white/55">Balance</div>
                <div className="mt-1 text-3xl font-semibold tracking-tight">{formatToken(balance)} <span className="text-base text-white/50">{asset}</span></div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="text-xs text-white/55">Session</div>
                  <button
                    onClick={copySession}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-white/75 transition hover:border-white/20 hover:bg-white/[0.05]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
                </div>

                <div className="mt-2 truncate rounded-xl bg-ink-950/60 px-3 py-2 font-mono text-[11px] text-white/60">
                  {state.sessionId}
                </div>

                {state.walletAddress ? (
                  <div className="mt-3">
                    <div className="text-xs text-white/55">Wallet</div>
                    <div className="mt-1 truncate rounded-xl bg-ink-950/60 px-3 py-2 font-mono text-[11px] text-white/60">
                      {state.walletAddress}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/65">
                Create a session to start running prompts and settlement attempts.
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="text-sm font-medium text-white/85">Settlement log</div>
            <div className="space-y-2">
              {(state?.txs ?? []).slice(0, 10).map((tx) => (
                <div
                  key={tx.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm text-white/80">{tx.label}</div>
                      <div className="mt-0.5 text-xs text-white/50">
                        {new Date(tx.createdAt).toLocaleString()}
                      </div>
                      {tx.note ? <div className="mt-2 text-xs text-white/55">{tx.note}</div> : null}
                      {tx.txHash ? (
                        <div className="mt-2 text-xs text-gold-200 break-all">
                          Tx hash: {tx.txHash}
                        </div>
                      ) : null}
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-sm font-medium text-gold-200">-{formatToken(tx.amount)} {tx.asset || asset}</div>
                      <div className="mt-1"><StatusPill tx={tx} /></div>
                    </div>
                  </div>
                </div>
              ))}
              {state && (state.txs?.length ?? 0) === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/65">
                  No transactions yet. Run a prompt to create a settlement event.
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-white/10 bg-ink-950/50 p-4 text-xs text-white/55 space-y-2">
              <div><span className="text-white/75">Mode:</span> {mode === "demo" ? "Local simulation" : `Yellow ${mode}`}</div>
              <div><span className="text-white/75">Webhook:</span> {config?.webhookConfigured ? "Configured" : "Missing"}</div>
              <a href="https://docs.yellow.org/docs/learn/getting-started/prerequisites/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-gold-200 hover:text-gold-100">
                Yellow setup guide <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
