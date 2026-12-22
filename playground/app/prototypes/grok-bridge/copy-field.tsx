"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 pl-3">
      <code className="min-w-0 flex-1 font-mono text-sm break-all">{value || "…"}</code>
      <Button variant="ghost" size="icon" aria-label={label} onClick={copy} disabled={!value}>
        {copied ? <Check /> : <Copy />}
      </Button>
    </div>
  );
}
