"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-500/15 ring-1 ring-gold-500/25">
            <Zap className="h-5 w-5 text-gold-200" />
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-wide">Instantly</span>
              <Badge variant="gold">Yellow</Badge>
            </div>
            <div className="text-xs text-white/50">Real-time AI + instant settlement</div>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/demo"
            className={cn(
              "rounded-xl px-3 py-2 text-sm text-white/70 transition hover:text-white",
              pathname === "/demo" && "text-white"
            )}
          >
            Demo
          </Link>
          <a
            href="https://docs.yellow.org/"
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-xl px-3 py-2 text-sm text-white/70 transition hover:text-white sm:block"
          >
            Yellow Docs
          </a>
          <Link href="/demo">
            <Button size="md" className="gap-2">
              Launch demo <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
