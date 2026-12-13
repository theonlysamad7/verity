import { SectionPage } from "@/components/section-page";

export default function Page() {
  return (
    <SectionPage
      eyebrow="ATTESTATION RECORDS"
      title="Attestations"
      description="Explore official issuer and peer attestations associated with credentials."
      icon="✳"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="glass rounded-2xl border border-violet-300/10 p-6">
          <div className="text-2xl text-violet-300">✧</div>
          <h2 className="mt-4 text-lg font-semibold text-white">
            Official attestations
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Verifications issued by approved organizations and trusted
            credential providers.
          </p>
          <span className="mt-5 inline-flex rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-amber-200">
            AWAITING GNO CONNECTION
          </span>
        </div>

        <div className="glass rounded-2xl border border-violet-300/10 p-6">
          <div className="text-2xl text-violet-300">◇</div>
          <h2 className="mt-4 text-lg font-semibold text-white">
            Peer attestations
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Community confirmations that provide additional trust signals
            for credential holders.
          </p>
          <span className="mt-5 inline-flex rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-amber-200">
            AWAITING GNO CONNECTION
          </span>
        </div>
      </div>

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Attestation history
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              A record of attestations linked to your credentials.
            </p>
          </div>
          <span className="rounded-full border border-violet-300/15 bg-violet-500/10 px-3 py-1 text-xs text-violet-200">
            0 records
          </span>
        </div>

        <div className="mt-8 rounded-xl border border-dashed border-violet-300/15 px-5 py-10 text-center">
          <div className="text-3xl text-violet-300/70">◈</div>
          <h3 className="mt-4 font-medium text-white">
            No attestations yet
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
            Official and peer attestation records will appear here once
            your wallet is connected to the Verity Gno realm.
          </p>
        </div>
      </div>
    </SectionPage>
  );
}
