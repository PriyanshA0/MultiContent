"use client";

import { LayoutDashboard, Link2, Settings2, UserCircle2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/connections", label: "Connections", icon: Link2 },
  { href: "/developer-apps", label: "Developer Apps", icon: Settings2 },
  { href: "/profile", label: "Profile", icon: UserCircle2 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full border-r border-zinc-800 bg-zinc-950/80 p-4 md:w-72">
      <div className="mb-6 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-blue-300">MultiContent</p>
        <h2 className="mt-1 text-lg font-semibold text-white">Cross-post studio</h2>
      </div>
      <nav className="space-y-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
