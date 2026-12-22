"use client";

import { CopyField } from "./copy-field";
import { DefinitionList } from "./definition-list";
import { ENV_VARS, MCP_PATH, TOOLS } from "./data";
import { useOrigin } from "./use-origin";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium">{title}</h2>
      {children}
    </section>
  );
}

export function GrokBridge() {
  const origin = useOrigin();
  const url = origin && `${origin}${MCP_PATH}`;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-10">
      <Section title="Server URL">
        <CopyField value={url} label="Copy server URL" />
        <p className="text-sm text-muted-foreground">
          Add it to Grok as a remote MCP server with the header <code className="font-mono">Authorization: Bearer &lt;CLAUDE_BRIDGE_TOKEN&gt;</code>.
          If the client can&apos;t set headers, append <code className="font-mono break-all">?token=&lt;CLAUDE_BRIDGE_TOKEN&gt;</code> to the URL.
        </p>
      </Section>
      <Section title="Tools">
        <DefinitionList items={TOOLS} />
      </Section>
      <Section title="Server settings">
        <DefinitionList items={ENV_VARS} />
      </Section>
    </div>
  );
}
