"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";

export default function Page() {
  const [credentialID, setCredentialID] = useState("");
  const [attesterType, setAttesterType] = useState("peer");
  const [statement, setStatement] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const complete =
    credentialID.trim() !== "" &&
    statement.trim() !== "" &&
    issuedAt !== "" &&
    (!expiresAt || expiresAt >= issuedAt);

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center gap-2 text-xs text-zinc-500">
          <Link href="/" className="hover:text-violet-300">Dashboard</Link>
          <span>/</span>
          <Link href="/attestations" className="hover:text-violet-300">Attestations</Link>
          <span>/</span>
          <span className="text-violet-200">Issue attestation</span>
        </div>

        <div className="mb-10">
          <p className="text-[10px] font-semibold tracking-[0.24em] text-violet-300">
            ATTESTATION REGISTRATION
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Issue attestation
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
            Add a supporting statement to a credential. Attestations provide
            additional evidence without changing the original credential.
          </p>
        </div>

        <div className="glass rounded-2xl p-6 sm:p-8">
          <div className="mb-8 border-b border-white/[0.07] pb-5">
            <h2 className="font-medium text-white">Attestation details</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Complete the information associated with your attestation.
            </p>
          </div>

          <form onSubmit={(event) => event.preventDefault()} className="space-y-6">
            <div>
              <label htmlFor="credential-id" className="mb-2 block text-sm font-medium text-zinc-200">
                Credential ID
              </label>
              <input
                id="credential-id"
                value={credentialID}
                onChange={(event) => setCredentialID(event.target.value)}
                placeholder="Enter the ID of the credential"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-zinc-200">
                Attestation type
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setAttesterType("peer")}
                  className={`rounded-xl border p-4 text-left transition ${
                    attesterType === "peer"
                      ? "border-violet-300/40 bg-violet-500/[0.12]"
                      : "border-white/10 bg-black/20 hover:border-violet-300/20"
                  }`}
                >
                  <span className="text-sm font-medium text-white">Peer attestation</span>
                  <p className="mt-2 text-xs leading-5 text-zinc-400">
                    Supporting evidence from another eligible account.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setAttesterType("official")}
                  className={`rounded-xl border p-4 text-left transition ${
                    attesterType === "official"
                      ? "border-violet-300/40 bg-violet-500/[0.12]"
                      : "border-white/10 bg-black/20 hover:border-violet-300/20"
                  }`}
                >
                  <span className="text-sm font-medium text-white">Official attestation</span>
                  <p className="mt-2 text-xs leading-5 text-zinc-400">
                    Formal attestation from an authorised issuer.
                  </p>
                </button>
              </div>
              <p className="mt-3 text-xs leading-5 text-zinc-500">
                {attesterType === "official"
                  ? "Official attestations require an active issuer registration in the Verity realm."
                  : "Peer attestations are subject to the credential's applicable trust policy."}
              </p>
            </div>

            <div>
              <label htmlFor="statement" className="mb-2 block text-sm font-medium text-zinc-200">
                Attestation statement
              </label>
              <textarea
                id="statement"
                value={statement}
                onChange={(event) => setStatement(event.target.value)}
                placeholder="Describe what you are attesting to..."
                rows={5}
                maxLength={2000}
                className="w-full resize-y rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
              <p className="mt-2 text-right text-[10px] text-zinc-600">
                {statement.length}/2000
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="issued-at" className="mb-2 block text-sm font-medium text-zinc-200">
                  Issue date
                </label>
                <input
                  id="issued-at"
                  type="date"
                  value={issuedAt}
                  onChange={(event) => setIssuedAt(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/50"
                />
              </div>

              <div>
                <label htmlFor="expires-at" className="mb-2 block text-sm font-medium text-zinc-200">
                  Expiry date <span className="text-zinc-600">(optional)</span>
                </label>
                <input
                  id="expires-at"
                  type="date"
                  min={issuedAt || undefined}
                  value={expiresAt}
                  onChange={(event) => setExpiresAt(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/50"
                />
              </div>
            </div>

            {expiresAt && issuedAt && expiresAt < issuedAt && (
              <p className="text-xs text-red-300">
                Expiry date cannot be earlier than the issue date.
              </p>
            )}

            <div className="rounded-xl border border-violet-300/10 bg-violet-500/[0.045] p-4">
              <p className="text-sm font-medium text-violet-100">
                On-chain attestation is not enabled yet
              </p>
              <p className="mt-1 text-xs leading-6 text-zinc-400">
                This form is a local draft. Wallet integration and connection
                to the Verity Gno realm are required before an attestation
                can be recorded.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/attestations"
                className="rounded-xl border border-white/10 px-5 py-3 text-center text-sm text-zinc-300 transition hover:bg-white/[0.04]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={!complete}
                title="Gno integration is not enabled yet"
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white opacity-50 shadow-lg shadow-violet-950/30"
              >
                Submission unavailable
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
