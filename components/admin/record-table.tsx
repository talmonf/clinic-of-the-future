import Link from "next/link";
import type { ReactNode } from "react";
import type { SortDir } from "@/lib/list-query";

export function sortMark(active: boolean, dir: SortDir) {
  return active ? (dir === "asc" ? " ↑" : " ↓") : "";
}

export function RecordTable({ minWidth, head, children }: { minWidth: string; head: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className={`w-full border-collapse text-sm ${minWidth}`}>
        <thead>
          <tr className="border-b border-line text-muted">{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function SortHead({ href, children }: { href: string; children: ReactNode }) {
  return (
    <th className="px-4 py-3 text-start font-medium">
      <Link href={href} className="hover:text-ink">
        {children}
      </Link>
    </th>
  );
}

export function PlainHead({ children }: { children: ReactNode }) {
  return <th className="px-4 py-3 text-start font-medium">{children}</th>;
}

export function LinkedCell({
  href,
  children,
  muted,
  className,
}: {
  href: string;
  children: ReactNode;
  muted?: boolean;
  className?: string;
}) {
  return (
    <td className={className}>
      <Link href={href} className={`block px-4 py-3 group-hover:bg-paper${muted ? " text-muted" : ""}`}>
        {children}
      </Link>
    </td>
  );
}
