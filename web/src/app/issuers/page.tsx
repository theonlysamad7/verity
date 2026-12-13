import { SectionPage } from "@/components/section-page";

export default function Page() {
  return (
    <SectionPage
      eyebrow="ISSUER MANAGEMENT"
      title="Issuer centre"
      description="Discover authorised issuers and manage applications to become a trusted credential issuer."
      icon="⌘"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Registered issuers", value: "—", icon: "⌘" },
          { label: "Pending applications", value: "—", icon: "◷" },
          { label: "Approved applications", value: "—", icon: "✧" },
        ].map((item) => (
          <div
            key={item.label}
            className="glass rounded-2xl border border-violet-300/10 p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">{item.label}</span>
              <span className="text-xl text-violet-300">{item.icon}</span>
            </div>
            <p className="mt-5 text-3xl font-semibold text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Authorised issuers
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Organisations authorised to issue credentials on Verity.
            </p>
          </div>
          <span className="rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-amber-200">
            AWAITING GNO CONNECTION
          </span>
        </div>

        <div className="mt-7 rounded-xl border border-dashed border-violet-300/15 px-5 py-10 text-center">
          <div className="text-3xl text-violet-300/70">⌘</div>
          <h3 className="mt-4 font-medium text-white">
            Issuer directory unavailable
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
            Registered issuer profiles and authorisation statuses will
            appear here when connected to the Verity Gno realm.
          </p>
        </div>
      </div>

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-500/10 text-xl text-violet-200">
            ✧
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">
              Become an issuer
            </h2>
            <p className="text-sm text-zinc-400">
              Apply to issue trusted digital credentials.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-violet-300/10 bg-violet-500/[0.04] p-5">
          <h3 className="font-medium text-white">
            Issuer applications
          </h3>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Organisations can submit applications for review. Approved
            applications can be registered as authorised issuers through
            Verity&apos;s on-chain issuer management system.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-amber-200">
              WALLET INTEGRATION PENDING
            </span>
            <span className="text-xs text-zinc-500">
              Application actions will be enabled after integration.
            </span>
          </div>
        </div>
      </div>
    </SectionPage>
  );
}
