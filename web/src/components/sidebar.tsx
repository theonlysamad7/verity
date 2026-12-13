"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

const sections = [
  {
    label: "OVERVIEW",
    items: [{ label: "Dashboard", href: "/", icon: "◫" }],
  },
  {
    label: "CREDENTIALS",
    items: [
      { label: "My credentials", href: "/credentials", icon: "◇" },
      { label: "Submit credential", href: "/credentials/new", icon: "+" },
    ],
  },
  {
    label: "ATTESTATIONS",
    items: [
      { label: "Attestations", href: "/attestations", icon: "✳" },
      { label: "Issue attestation", href: "/attestations/new", icon: "↗" },
    ],
  },
  {
    label: "TRUST",
    items: [
      { label: "Verify credential", href: "/verify", icon: "⌕" },
      { label: "Trust policies", href: "/policies", icon: "◎" },
    ],
  },
  {
    label: "ISSUERS",
    items: [{ label: "Issuer centre", href: "/issuers", icon: "⌘" }],
  },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="drawer-backdrop fixed inset-0 z-40 cursor-default"
        />
      )}

      <aside
        id="verity-sidebar"
        aria-hidden={!open}
        className={`drawer-panel fixed inset-y-0 left-0 z-50 flex w-[285px] max-w-[86vw] flex-col border-r border-violet-300/[0.13] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
          <Link
            href="/"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            className="flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/25 bg-gradient-to-br from-violet-500 via-purple-700 to-[#25133F] text-xl font-semibold text-white shadow-lg shadow-violet-950/40">
              V
            </span>
            <span className="text-lg font-semibold tracking-[0.2em] text-white">
              VERITY
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            tabIndex={open ? 0 : -1}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.07] text-xl text-zinc-400 transition hover:border-violet-300/20 hover:bg-violet-500/10 hover:text-white"
          >
            ×
          </button>
        </div>

        <div className="pointer-events-none absolute left-0 right-0 top-[76px] h-32 bg-gradient-to-b from-violet-600/[0.07] to-transparent" />

        <nav className="relative flex-1 space-y-7 overflow-y-auto px-3 py-7">
          {sections.map((section) => (
            <div key={section.label}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.2em] text-zinc-600">
                {section.label}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      tabIndex={open ? 0 : -1}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 overflow-hidden rounded-xl border px-3 py-3 text-sm transition-all duration-200 ${
                        active
                          ? "border-violet-300/20 bg-gradient-to-r from-violet-500/[0.18] to-purple-500/[0.05] text-violet-100 shadow-[inset_0_0_22px_rgba(139,92,246,0.05)]"
                          : "border-transparent text-zinc-400 hover:border-white/[0.06] hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      {active && (
                        <span className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-violet-300 shadow-[0_0_12px_#A78BFA]" />
                      )}

                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-lg ${
                          active
                            ? "bg-violet-400/10 text-violet-200"
                            : "text-zinc-500 group-hover:text-violet-200"
                        }`}
                      >
                        {item.icon}
                      </span>

                      <span>{item.label}</span>

                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_10px_#A78BFA]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="relative space-y-3 border-t border-white/[0.07] p-4">
          <Link
            href="/about"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            className="flex items-center gap-3 rounded-xl border border-violet-300/[0.08] bg-violet-500/[0.045] px-3 py-3 text-sm text-violet-200 transition hover:border-violet-300/20 hover:bg-violet-500/10"
          >
            <span className="flex h-7 w-7 items-center justify-center text-lg">
              ↗
            </span>
            Learn more
          </Link>

          <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-3 text-sm text-zinc-600">
            <span className="flex h-7 w-7 items-center justify-center text-lg">
              ◉
            </span>
            Wallet integration
            <span className="ml-auto text-[9px] uppercase tracking-wider text-zinc-700">
              Soon
            </span>
          </div>

          <p className="px-3 pb-1 text-[10px] tracking-[0.16em] text-zinc-700">
            VERITY · GNOLAND
          </p>
        </div>
      </aside>
    </>
  );
}
