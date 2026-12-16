"use client";

import { VERITY_NETWORK_LABEL } from "@/lib/network";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { submitOfficialAttestation } from "@/lib/verity";

export default function Page() {
  const [credentialID, setCredentialID] = useState("");
  const [attesterType, setAttesterType] = useState("official");
  const [statement, setStatement] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    attestationID: string;
    transactionHash: string;
    height: string | number;
  } | null>(null);

  const complete =
    credentialID.trim() !== "" &&
    statement.trim() !== "" &&
    issuedAt !== "" &&
    (!expiresAt || expiresAt >= issuedAt);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (attesterType !== "official") {
      setError("Peer attestation submission is not connected yet. Select Official attestation.");
      return;
    }

    if (!complete) {
      setError("Please complete all required fields and check the dates.");
      return;
    }

    setSubmitting(true);

    try {
      const issuedTimestamp = Math.floor(
        new Date(`${issuedAt}T00:00:00Z`).getTime() / 1000
      );

      const expiryTimestamp = expiresAt
        ? Math.floor(new Date(`${expiresAt}T23:59:59Z`).getTime() / 1000)
        : 0;

      const response = await submitOfficialAttestation(
        credentialID,
        statement,
        issuedTimestamp,
        expiryTimestamp
      );

      setResult({
        attestationID: response.attestationID,
        transactionHash: response.transactionHash,
        height: response.height,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Attestation submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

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

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="credential-id" className="mb-2 block text-sm font-medium text-zinc-200">
                Credential ID
              </label>
              <input
                id="credential-id"
                value={credentialID}
                onChange={(event) => setCredentialID(event.target.value)}
                placeholder="Enter the ID of the credential"
                required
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
                  ? `Requires an active issuer registration and an Adena wallet connected to ${VERITY_NETWORK_LABEL}.`
                  : "Peer attestation submission is not connected yet."}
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
                required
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
                  required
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

            {error && (
              <div className="rounded-xl border border-red-400/20 bg-red-500/[0.07] p-4 text-sm text-red-200">
                {error}
              </div>
            )}

            {result && (
              <div className="space-y-2 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4">
                <p className="text-sm font-semibold text-emerald-200">
                  Attestation submitted successfully
                </p>
                <p className="break-all text-xs text-zinc-300">
                  Attestation ID: {result.attestationID}
                </p>
                <p className="break-all text-xs text-zinc-400">
                  Transaction: {result.transactionHash || "Hash not returned"}
                </p>
                <p className="text-xs text-zinc-400">
                  Block height: {result.height || "Not returned"}
                </p>
              </div>
            )}

            <div className="rounded-xl border border-violet-300/10 bg-violet-500/[0.045] p-4">
              <p className="text-sm font-medium text-violet-100">
                On-chain official attestation
              </p>
              <p className="mt-1 text-xs leading-6 text-zinc-400">
                Submission requires an active approved issuer wallet connected
                to {VERITY_NETWORK_LABEL}. Confirm the credential ID and statement before
                approving the transaction in Adena.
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
                disabled={!complete || submitting || attesterType !== "official"}
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? "Submitting..." : "Submit official attestation"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
