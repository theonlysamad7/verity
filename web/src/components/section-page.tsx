import Link from "next/link";
import { AppShell } from "./app-shell";

type SectionPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon: string;
  children?: React.ReactNode;
};

export function SectionPage({
  eyebrow,
  title,
  description,
  icon,
  children,
}: SectionPageProps) {
  return (
    <AppShell>
      <div className="relative">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
          <Link href="/" className="transition hover:text-violet-300">
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-violet-200">{title}</span>
        </div>

        <div className="mb-10 flex items-start gap-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet-300/20 bg-gradient-to-br from-violet-500/20 to-purple-900/20 text-2xl text-violet-200 shadow-lg shadow-purple-950/20">
            {icon}
          </div>

          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-violet-300">
              {eyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
              {description}
            </p>
          </div>
        </div>

        {children ?? (
          <div className="glass relative overflow-hidden rounded-2xl p-7 sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-600/[0.08] blur-[90px]" />

            <div className="relative mx-auto flex max-w-lg flex-col items-center py-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/15 bg-violet-500/[0.08] text-2xl text-violet-200">
                ◈
              </div>

              <span className="mt-6 rounded-full border border-amber-300/15 bg-amber-300/[0.05] px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-amber-200">
                GNO CONNECTION PENDING
              </span>

              <h2 className="mt-5 text-xl font-semibold text-white">
                This workspace is being prepared.
              </h2>

              <p className="mt-3 text-sm leading-7 text-zinc-400">
                The interface is ready for this feature. Live records and
                on-chain actions will appear here once the Verity frontend is
                connected to its Gno realm.
              </p>

              <Link
                href="/"
                className="gradient-button mt-7 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
              >
                Return to dashboard <span>→</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
