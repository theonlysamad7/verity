import { SectionPage } from "@/components/section-page";

export default function Page() {
  return (
    <SectionPage
      eyebrow="CREDENTIAL MANAGEMENT"
      title="My credentials"
      description="View and manage credentials associated with your account."
      icon="◇"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total credentials", value: "0", icon: "◇" },
          { label: "Active credentials", value: "0", icon: "✧" },
          { label: "Revoked credentials", value: "0", icon: "⊘" },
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
              Credential records
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Credentials registered to your account.
            </p>
          </div>
          <span className="rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-amber-200">
            GNO CONNECTION PENDING
          </span>
        </div>

        <div className="mt-8 rounded-xl border border-dashed border-violet-300/15 px-5 py-12 text-center">
          <div className="text-3xl text-violet-300/70">◇</div>
          <h3 className="mt-4 font-medium text-white">
            No credentials found
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
            Your registered credentials will appear here after connecting
            your wallet to the Verity Gno realm.
          </p>
        </div>
      </div>
    </SectionPage>
  );
}
