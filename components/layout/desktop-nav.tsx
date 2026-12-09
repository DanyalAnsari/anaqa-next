"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function DesktopNav({
  navigation,
}: {
  navigation: { name: string; href: string }[];
}) {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
      {navigation.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="link-underline pb-0.5 text-[12px] font-medium uppercase tracking-[0.16em] text-foreground/75 transition-colors hover:text-foreground aria-[current=page]:text-foreground"
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
