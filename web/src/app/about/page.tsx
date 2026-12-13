import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Verifiable credentials",
    description:
      "Represent achievements, qualifications and claims through structured credentials that can be independently verified.",
    icon: "◇",
  },
  {
    number: "02",
    title: "Trusted attestations",
    description:
      "Allow authorised issuers and peers to provide attestations that support the credibility of submitted credentials.",
    icon: "✳",
  },
  {
    number: "03",
    title: "Independent trust evaluation",
    description:
      "Let applications evaluate credentials using their own policies instead of relying on one universal reputation score.",
    icon: "⌘",
  },
];

const steps = [
  {
    number: "01",
    title: "Submit",
    description: "Present a credential or achievement for verification.",
  },
  {
    number: "02",
    title: "Attest",
    description: "Receive supporting attestations from trusted issuers or peers.",
  },
  {
    number: "03",
    title: "Verify",
    description: "Evaluate the available evidence against your own trust policy.",
  },
];

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-300/25 bg-gradient-to-br from-violet-500 to-purple-800 shadow-lg shadow-violet-500/20">
        <span className="text-lg font-semibold text-white">V</span>
      </div>
      <span className="text-lg font-semibold tracking-[0.18em] text-white">
        VERITY
      </span>
    </Link>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08070D]">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="ambient-grid absolute inset-0 opacity-60" />
        <div className="ambient-stripes absolute inset-0 opacity-70" />
        <div className="ambient-orbit ambient-float absolute -right-64 top-24 h-[620px] w-[620px] opacity-50" />
        <div className="ambient-orbit absolute -right-40 top-48 h-[430px] w-[430px] opacity-30" />
        <div className="glow-orb absolute -left-40 top-40 h-96 w-96 rounded-full" />
        <div className="glow-orb absolute -right-40 top-20 h-96 w-96 rounded-full" />
      </div>

      {/* Navigation */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Brand />

        <nav className="hidden items-center gap-9 text-sm text-zinc-400 md:flex">
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
          <a href="#how-it-works" className="transition hover:text-white">
            How it works
          </a>
          <a href="#about" className="transition hover:text-white">
            About
          </a>
        </nav>

        <Link
          href="/"
          className="gradient-button inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
        >
          <span>←</span> Back to dashboard
        </Link>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-6 pb-28 pt-20 lg:grid-cols-2 lg:px-10 lg:pb-36 lg:pt-28">
        <div>
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/[0.07] px-4 py-2 text-xs tracking-wide text-violet-200 backdrop-blur-xl">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_12px_#A78BFA]" />
            COMPOSABLE TRUST INFRASTRUCTURE
          </div>

          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Trust, backed by{" "}
            <span className="gradient-text">evidence.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-zinc-400 sm:text-lg">
            A foundation for verifiable credentials, meaningful attestations,
            and independent trust evaluation. Evidence you can verify.
            Trust you can define.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/"
              className="gradient-button inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-sm font-semibold"
            >
              Explore Verity <span>→</span>
            </Link>
            <a
              href="#how-it-works"
              className="rounded-full border border-white/10 bg-white/[0.04] px-7 py-3.5 text-sm font-medium text-zinc-200 backdrop-blur-xl transition hover:border-violet-300/30 hover:bg-white/[0.08]"
            >
              Discover how it works
            </a>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-zinc-500">
            <span className="flex items-center gap-2">
              <span className="text-violet-400">✦</span>
              Evidence-based trust
            </span>
            <span className="flex items-center gap-2">
              <span className="text-violet-400">✦</span>
              Composable by design
            </span>
            <span className="flex items-center gap-2">
              <span className="text-violet-400">✦</span>
              Policy-driven evaluation
            </span>
          </div>
        </div>

        {/* Product preview */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="glow-orb absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full" />

          <div className="glass relative rounded-3xl p-5 shadow-2xl shadow-purple-950/40 sm:p-7">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
              <div>
                <p className="text-xs text-zinc-500">VERITY / OVERVIEW</p>
                <p className="mt-1 text-sm font-medium text-white">
                  Trust evaluation
                </p>
              </div>
              <div className="rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1.5 text-[10px] text-violet-200">
                DEMONSTRATION
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/[0.13] via-purple-500/[0.06] to-transparent p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-400">
                  Credential record
                </span>
                <span className="text-xs text-violet-300">#VRT-001</span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-2xl text-violet-200">
                  ◈
                </div>
                <div>
                  <p className="font-medium text-white">
                    Academic achievement
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Example credential
                  </p>
                </div>
              </div>

              <div className="mt-6 h-px bg-white/[0.08]" />

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-zinc-500">Attestations</p>
                  <p className="mt-1 text-2xl font-semibold text-white">02</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Policy</p>
                  <p className="mt-1 text-sm font-medium text-violet-200">
                    Independent
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
                    ◇
                  </div>
                  <div>
                    <p className="text-sm text-zinc-200">
                      Credential evidence
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Structured record
                    </p>
                  </div>
                </div>
                <span className="text-xs text-violet-300">Available</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-400/10 text-purple-300">
                    ✳
                  </div>
                  <div>
                    <p className="text-sm text-zinc-200">Issuer attestations</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Supporting evidence
                    </p>
                  </div>
                </div>
                <span className="text-xs text-violet-300">Recorded</span>
              </div>
            </div>

            <p className="mt-5 text-center text-[10px] text-zinc-600">
              Illustrative interface · Not live verification data
            </p>
          </div>

          <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-violet-300/20 bg-[#211A30]/90 px-5 py-3 shadow-xl backdrop-blur-xl sm:block">
            <p className="text-xs text-zinc-400">Trust model</p>
            <p className="mt-1 text-sm font-medium text-violet-200">
              Defined by policy
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="relative border-t border-white/[0.06] bg-white/[0.012] px-6 py-24 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-violet-300">
              THE FOUNDATION
            </p>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Trust is more than a score.
            </h2>
            <p className="mt-5 leading-7 text-zinc-400">
              Verity provides the building blocks for applications to establish
              trust through evidence, attestations and their own evaluation
              rules.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="glass group rounded-2xl p-7 transition duration-300 hover:-translate-y-1 hover:border-violet-300/30 hover:bg-violet-400/[0.045]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/20 to-purple-500/5 text-2xl text-violet-200">
                    {feature.icon}
                  </span>
                  <span className="text-xs text-zinc-600">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-8 text-lg font-medium text-white">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-400">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.22em] text-violet-300">
              THE PROCESS
            </p>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              A clearer path to trust.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400">
              A simple process that keeps evidence, attestations and evaluation
              distinct.
            </p>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.number} className="relative">
                <div className="glass h-full rounded-2xl p-7">
                  <span className="text-sm font-medium text-violet-300">
                    {step.number}
                  </span>
                  <h3 className="mt-5 text-xl font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-zinc-400">
                    {step.description}
                  </p>
                </div>
                {index !== 2 && (
                  <span className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-xl text-violet-300 md:block">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / CTA */}
      <section id="about" className="px-6 pb-24 lg:px-10">
        <div className="glass relative mx-auto max-w-7xl overflow-hidden rounded-3xl p-9 text-center sm:p-16">
          <div className="glow-orb absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full" />
          <div className="relative">
            <p className="text-xs font-semibold tracking-[0.22em] text-violet-300">
              BUILT FOR INDEPENDENT TRUST
            </p>
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Let evidence speak for itself.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400">
              Explore a more flexible approach to credentials and trust
              verification.
            </p>
            <Link
              href="/"
              className="gradient-button mt-9 inline-flex rounded-full px-8 py-3.5 text-sm font-semibold"
            >
              Explore Verity <span className="ml-2">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] px-6 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
          <Brand />
          <p className="text-xs text-zinc-600">
            © {2026} Verity. Trust, backed by evidence.
          </p>
          <a
            href="#features"
            className="text-xs text-zinc-500 transition hover:text-violet-300"
          >
            Explore the foundation ↑
          </a>
        </div>
      </footer>
    </main>
  );
}
