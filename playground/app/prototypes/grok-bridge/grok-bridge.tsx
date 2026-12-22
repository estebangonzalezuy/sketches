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

const Code = ({ children }: { children: React.ReactNode }) => <code className="font-mono break-all">{children}</code>;

export function GrokBridge() {
  const origin = useOrigin();
  const url = origin && `${origin}${MCP_PATH}`;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-10">
      <Section title="Grok">
        <CopyField value={url} label="Copy Grok URL" />
        <p className="text-sm text-muted-foreground">
          Remote MCP server with the header <Code>Authorization: Bearer &lt;CLAUDE_BRIDGE_TOKEN&gt;</Code>.
        </p>
      </Section>
      <Section title="Claude">
        <CopyField value={url && `${url}?token=`} label="Copy Claude URL" />
        <p className="text-sm text-muted-foreground">
          Settings → Connectors → Add custom connector, with <Code>CLAUDE_INBOX_TOKEN</Code> pasted after <Code>?token=</Code>.
          Then ask Claude in any chat to check Grok&apos;s messages.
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
