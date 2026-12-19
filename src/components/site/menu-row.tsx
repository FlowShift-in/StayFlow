import type { Feature } from "@/content/copy";

export function MenuList({ items, level = "h4" }: { items: Feature[]; level?: "h3" | "h4" }) {
  const Name = level;
  return (
    <ul className="space-y-6">
      {items.map((item) => (
        <li key={item.name}>
          <div className="flex items-baseline gap-2">
            <Name className="font-semibold">{item.name}</Name>
            <span className="leader" aria-hidden="true" />
            <span className="shrink-0">{item.ready}</span>
          </div>
          <p className="mt-1 max-w-[42ch]">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}
