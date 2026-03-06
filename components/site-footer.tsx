import { Badge } from "@/components/ui/badge";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-ink-950/40">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-white/55 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="font-medium text-white/80">Instantly</span>
            <Badge>Demo</Badge>
            <span className="text-white/35">•</span>
            <span>Built for Yellow Acceleration</span>
          </div>
          <div className="text-white/40">
            Tip: wire Yellow API keys in <code className="rounded bg-white/5 px-1.5 py-0.5">.env.local</code>
          </div>
        </div>
      </div>
    </footer>
  );
}
