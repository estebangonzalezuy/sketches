export function DefinitionList({ items }: { items: readonly { name: string; does: string }[] }) {
  return (
    <dl className="divide-y divide-border rounded-lg border border-border">
      {items.map((item) => (
        <div key={item.name} className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:gap-4">
          <dt className="shrink-0 font-mono text-sm sm:w-56">{item.name}</dt>
          <dd className="text-sm text-muted-foreground">{item.does}</dd>
        </div>
      ))}
    </dl>
  );
}
