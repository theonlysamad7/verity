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
      { label: "Issued credentials", href: "/issued-credentials", icon: "✧" },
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
  {
    label: "INFORMATION",
    items: [{ label: "About", href: "/about", icon: "ⓘ" }],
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
            <img
              src="/verity-logo.png"
              alt="Verity logo"
              className="h-11 w-11 rounded-xl object-contain"
            />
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
                      className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                        active
                          ? "border border-violet-300/15 bg-violet-500/15 text-violet-200 shadow-lg shadow-violet-950/10"
                          : "border border-transparent text-zinc-400 hover:border-violet-300/10 hover:bg-violet-500/[0.07] hover:text-white"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg text-base ${
                          active
                            ? "bg-violet-400/15 text-violet-200"
                            : "bg-white/[0.03] text-zinc-500 group-hover:text-violet-300"
                        }`}
                      >
                        {item.icon}
                      </span>

                      <span>{item.label}</span>

                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_8px_rgba(196,181,253,0.8)]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/[0.07] p-5">
          <p className="text-[10px] font-medium tracking-[0.15em] text-zinc-600">
            POWERED BY GNO
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Trust, backed by evidence.
          </p>
        </div>
      </aside>
    </>
  );
}
