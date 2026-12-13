import { SectionPage } from "@/components/section-page";

export default function Page() {
  return (
    <SectionPage
      eyebrow="TRUST CONFIGURATION"
      title="Trust policies"
      description="Explore the rules that determine how official and peer attestations contribute to credential trust."
      icon="◎"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass rounded-2xl border border-violet-300/10 p-6">
          <div className="text-2xl text-violet-300">✧</div>
          <h2 className="mt-4 text-lg font-semibold text-white">
            Official attestations
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Trust signals from authorised organisations that issue and
            verify digital credentials.
          </p>
          <span className="mt-5 inline-flex rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-amber-200">
            POLICY DATA PENDING
          </span>
        </div>

        <div className="glass rounded-2xl border border-violet-300/10 p-6">
          <div className="text-2xl text-violet-300">◇</div>
          <h2 className="mt-4 text-lg font-semibold text-white">
            Peer attestations
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Additional trust signals contributed by other credential
            holders and community participants.
          </p>
          <span className="mt-5 inline-flex rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-amber-200">
            POLICY DATA PENDING
          </span>
        </div>
      </div>

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Policy configuration
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Rules used by Verity when evaluating credential trust.
            </p>
          </div>
          <span className="rounded-full border border-amber-300/15 bg-amber-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-amber-200">
            GNO CONNECTION PENDING
          </span>
        </div>

        <div className="mt-7 rounded-xl border border-dashed border-violet-300/15 px-5 py-10 text-center">
          <div className="text-3xl text-violet-300/70">◎</div>
          <h3 className="mt-4 font-medium text-white">
            No policy data loaded
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
            Trust policy configurations will appear here when the
            frontend connects to the Verity Gno trust-policy package.
          </p>
        </div>
      </div>

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-white">
          Trust evaluation
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Verity evaluates credentials using their associated attestations
          and the selected trust policy.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { number: "01", title: "Credential", description: "Identify the credential to evaluate." },
            { number: "02", title: "Policy", description: "Apply the selected trust rules." },
            { number: "03", title: "Evaluation", description: "Determine the resulting trust status." },
          ].map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-violet-300/10 bg-violet-500/[0.04] p-4"
            >
              <span className="text-xs font-semibold tracking-widest text-violet-300">
                STEP {step.number}
              </span>
              <h3 className="mt-3 font-medium text-white">{step.title}</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-500">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SectionPage>
  );
}
