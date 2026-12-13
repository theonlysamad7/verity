"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";

export default function Page() {
  const [credentialID, setCredentialID] = useState("");
  const [policyID, setPolicyID] = useState("");
  const [checked, setChecked] = useState(false);

  const complete =
    credentialID.trim() !== "" && policyID.trim() !== "";

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center gap-2 text-xs text-zinc-500">
          <Link href="/" className="transition hover:text-violet-300">
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-violet-200">Verify credential</span>
        </div>

        <div className="relative mb-10 overflow-hidden rounded-3xl border border-violet-300/10 bg-gradient-to-br from-violet-500/[0.09] via-transparent to-purple-900/[0.08] p-6 sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet-500/[0.12] blur-[90px]" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-500/10 text-2xl text-violet-200">
                ⌕
              </div>
              <span className="text-[10px] font-semibold tracking-[0.24em] text-violet-300">
                INDEPENDENT VERIFICATION
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Verify a credential
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
              Verify digital credentials through transparent, on-chain
              trust evaluation. Examine issuer authority, supporting
              attestations and credential validity.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {["Credential integrity", "Issuer status", "Trust evaluation"].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-violet-300/15 bg-black/20 px-3 py-1.5 text-[10px] text-violet-200"
                  >
                    ◈ {item}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="glass rounded-2xl border border-violet-300/10 p-6 sm:p-8">
            <div className="mb-7">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-violet-300">
                VERIFICATION REQUEST
              </p>
              <h2 className="mt-2 text-xl font-semibold text-white">
                Evaluation details
              </h2>
              <p className="mt-2 text-xs leading-6 text-zinc-500">
                Provide the identifiers required to prepare a trust
                evaluation.
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (complete) setChecked(true);
              }}
              className="space-y-6"
            >
              <div>
                <label
                  htmlFor="credential-id"
                  className="mb-2 block text-sm font-medium text-zinc-200"
                >
                  Credential ID
                </label>

                <input
                  id="credential-id"
                  value={credentialID}
                  onChange={(event) => {
                    setCredentialID(event.target.value);
                    setChecked(false);
                  }}
                  placeholder="Enter credential ID"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                />

                <p className="mt-2 text-[11px] text-zinc-600">
                  The unique identifier of the credential being verified.
                </p>
              </div>

              <div>
                <label
                  htmlFor="policy-id"
                  className="mb-2 block text-sm font-medium text-zinc-200"
                >
                  Trust policy ID
                </label>

                <input
                  id="policy-id"
                  value={policyID}
                  onChange={(event) => {
                    setPolicyID(event.target.value);
                    setChecked(false);
                  }}
                  placeholder="Enter trust policy ID"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                />

                <p className="mt-2 text-[11px] text-zinc-600">
                  Determines the official and peer attestation requirements.
                </p>
              </div>

              <div className="rounded-xl border border-violet-300/10 bg-violet-500/[0.04] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-zinc-400">
                    Evaluation timestamp
                  </span>
                  <span className="text-xs text-violet-200">
                    Request time
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-zinc-600">
                  The Gno realm uses the evaluation timestamp to determine
                  whether supporting attestations are still valid.
                </p>
              </div>

              <button
                type="submit"
                disabled={!complete}
                className={`w-full rounded-xl px-5 py-4 text-sm font-semibold transition ${
                  complete
                    ? "gradient-button shadow-lg shadow-violet-950/30 hover:brightness-110"
                    : "cursor-not-allowed border border-white/[0.06] bg-white/[0.04] text-zinc-600"
                }`}
              >
                Prepare verification <span className="ml-2">→</span>
              </button>

              <p className="text-center text-[10px] leading-5 text-zinc-600">
                Preparing a request does not execute an on-chain evaluation.
              </p>
            </form>
          </section>

          <section className="glass rounded-2xl border border-violet-300/10 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-violet-300">
                  RESULTS
                </p>
                <h2 className="mt-2 text-xl font-semibold text-white">
                  Trust assessment
                </h2>
              </div>

              <span className="rounded-full border border-amber-300/15 bg-amber-300/[0.06] px-3 py-1.5 text-[10px] font-semibold tracking-wide text-amber-200">
                NOT EVALUATED
              </span>
            </div>

            <div className="my-7 flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-violet-300/15 bg-violet-500/[0.035] px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/15 bg-violet-500/10 text-3xl text-violet-200">
                ◈
              </div>

              <h3 className="mt-5 text-sm font-medium text-white">
                {checked ? "Request prepared" : "Awaiting evaluation"}
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-zinc-500">
                {checked
                  ? "Your verification details have been prepared. An on-chain evaluation is still required."
                  : "The trust assessment will appear here after connection to the Verity Gno realm."}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
                <span className="text-xs text-zinc-500">Credential</span>
                <span className="max-w-[60%] truncate text-xs text-zinc-300">
                  {credentialID || "Not provided"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
                <span className="text-xs text-zinc-500">Trust policy</span>
                <span className="max-w-[60%] truncate text-xs text-zinc-300">
                  {policyID || "Not provided"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500">On-chain status</span>
                <span className="text-xs text-amber-200">
                  Awaiting connection
                </span>
              </div>
            </div>

            <div className="mt-7 rounded-xl border border-violet-300/10 bg-violet-500/[0.045] p-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-300" />
                <p className="text-sm font-medium text-violet-100">
                  Gno connection pending
                </p>
              </div>

              <p className="mt-2 text-xs leading-6 text-zinc-400">
                Verity will obtain the authoritative trust result from
                the realm&apos;s EvaluateTrust function. No validity claim
                is made before that evaluation.
              </p>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
