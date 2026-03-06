import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="text-sm text-white/55">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.02] p-7 shadow-soft sm:p-10">
        <div className="absolute inset-0 opacity-60 [background:radial-gradient(600px_circle_at_30%_10%,rgba(242,169,0,.22),transparent_60%)]" />
        <div className="relative grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold" className="gap-1.5">
                <Zap className="h-3.5 w-3.5" />
                Yellow-ready
              </Badge>
              <Badge>Sandbox faucet</Badge>
              <Badge>Mainnet worker path</Badge>
            </div>

            <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Instantly: pay-per-prompt AI with a proper path to Yellow mainnet.
            </h1>

            <p className="max-w-xl text-pretty text-base text-white/70 sm:text-lg">
              This version keeps the clean AI demo, adds sandbox funding support, and swaps the fake Yellow route for a real server integration point you can wire to a settlement worker.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/demo">
                <Button size="lg" className="w-full sm:w-auto">
                  Open the app <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a
                href="https://docs.yellow.org/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-white/80 transition hover:border-white/20 hover:bg-white/[0.05] sm:w-auto"
              >
                Read Yellow docs
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <Stat label="Demo mode" value="Works now" />
              <Stat label="Sandbox" value="Faucet ready" />
              <Stat label="Mainnet" value="Worker hook" />
            </div>
          </div>

          <div className="grid gap-4">
            <Card className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-white/85">What changed</div>
                  <div className="text-xs text-white/55">A more honest Yellow starter</div>
                </div>
                <Badge variant="ok" className="gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Better scope
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { icon: <Sparkles className="h-4 w-4" />, t: "Prompt flow stays simple", d: "Keep the AI UX that already looked good." },
                  { icon: <Zap className="h-4 w-4" />, t: "Sandbox support added", d: "Request Yellow test funds from inside the app." },
                  { icon: <ShieldCheck className="h-4 w-4" />, t: "Mainnet path is explicit", d: "Use a settlement worker instead of pretending a local stub is live." },
                ].map((x) => (
                  <div key={x.t} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-500/15 ring-1 ring-gold-500/20 text-gold-200">
                      {x.icon}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white/85">{x.t}</div>
                      <div className="text-sm text-white/60">{x.d}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="rounded-[28px] border border-white/10 bg-white/[0.02] p-6">
              <div className="text-sm font-medium text-white/85">What you still need for a real Yellow review</div>
              <p className="mt-2 text-sm text-white/65">
                Point the app at a server endpoint that actually signs and submits Yellow transfers in sandbox or mainnet. This repo now has a clear place to plug that in.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
