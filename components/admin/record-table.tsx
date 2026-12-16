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

export function SortHead({ href, children, dense }: { href: string; children: ReactNode; dense?: boolean }) {
  return (
    <th className={`text-start font-medium ${dense ? "whitespace-nowrap px-3 py-1.5" : "px-4 py-3"}`}>
      <Link href={href} className="hover:text-ink">
        {children}
      </Link>
    </th>
  );
}

export function PlainHead({ children, dense }: { children: ReactNode; dense?: boolean }) {
  return <th className={`text-start font-medium ${dense ? "whitespace-nowrap px-3 py-1.5" : "px-4 py-3"}`}>{children}</th>;
}

export function LinkedCell({
  href,
  children,
  muted,
  dense,
  className,
}: {
  href: string;
  children: ReactNode;
  muted?: boolean;
  dense?: boolean;
  className?: string;
}) {
  return (
    <td className={className}>
      <Link
        href={href}
        className={`block group-hover:bg-paper ${dense ? "whitespace-nowrap px-3 py-1.5" : "px-4 py-3"}${muted ? " text-muted" : ""}`}
      >
        {children}
      </Link>
    </td>
  );
}
