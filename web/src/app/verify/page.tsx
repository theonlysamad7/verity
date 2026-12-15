"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import {
  getVerityState,
  evaluateCredentialTrust,
  type Credential,
  type Issuer,
  type TrustPolicy,
} from "@/lib/verity";

type VerificationResult = {
  status: "accepted" | "rejected" | "expired" | "not-found" | "issuer-inactive";
  message: string;
  credential?: Credential;
  accepted?: boolean;
};

export default function Page() {
  const [credentialID, setCredentialID] = useState("");
  const [policyID, setPolicyID] = useState("");
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);
  const [policies, setPolicies] = useState<TrustPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<VerificationResult | null>(null);

  async function loadRecords() {
    setLoading(true);
    setError("");

    try {
      const state = await getVerityState();

      setCredentials(state.credentials);
      setIssuers(state.issuers);
      setPolicies(state.policies);

      if (state.policies.length > 0 && !policyID) {
        setPolicyID(state.policies[0].ID);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load Verity records."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRecords();
    // Load records once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleVerify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const id = credentialID.trim();
    const selectedPolicy = policies.find((item) => item.ID === policyID);

    if (!id || !selectedPolicy) {
      setError("Enter a credential ID and select a trust policy.");
      return;
    }

    setVerifying(true);
    setError("");
    setResult(null);

    try {
      const credential = credentials.find((item) => item.ID === id);

      if (!credential) {
        setResult({
          status: "not-found",
          message: "No matching credential was found on the Verity Gno realm.",
        });
        return;
      }

      const now = Math.floor(Date.now() / 1000);

      if (credential.ExpiresAt > 0 && credential.ExpiresAt <= now) {
        setResult({
          status: "expired",
          message: "This credential has expired and is no longer valid.",
          credential,
          accepted: false,
        });
        return;
      }

      const issuer = issuers.find(
        (item) => item.ID === credential.IssuerID
      );

      if (!issuer || !issuer.Active) {
        setResult({
          status: "issuer-inactive",
          message: "The credential's issuing institution is not active.",
          credential,
          accepted: false,
        });
        return;
      }

      const evaluation = await evaluateCredentialTrust(
        credential.Subject,
        credential.ID,
        selectedPolicy.ID,
        now
      );

      setResult({
        status: evaluation.accepted ? "accepted" : "rejected",
        message: evaluation.accepted
          ? "Trust requirements satisfied. This credential passed the selected on-chain policy."
          : "This credential does not currently satisfy the selected on-chain policy.",
        credential,
        accepted: evaluation.accepted,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Credential verification failed."
      );
    } finally {
      setVerifying(false);
    }
  }

  const statusStyles: Record<VerificationResult["status"], string> = {
    accepted:
      "border-emerald-300/20 bg-emerald-400/10 text-emerald-300",
    rejected:
      "border-amber-300/20 bg-amber-400/10 text-amber-200",
    expired:
      "border-red-300/20 bg-red-400/10 text-red-300",
    "not-found":
      "border-red-300/20 bg-red-400/10 text-red-300",
    "issuer-inactive":
      "border-red-300/20 bg-red-400/10 text-red-300",
  };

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
              Verify credentials against records stored on the Verity Gno
              realm. Examine issuer authority, expiration and supporting
              attestations through on-chain trust evaluation.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {["On-chain records", "Issuer status", "Trust evaluation"].map(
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
                Enter a credential ID and choose the trust standard to apply.
              </p>
            </div>

            {loading ? (
              <p className="py-8 text-sm text-violet-200">
                Loading on-chain Verity records...
              </p>
            ) : (
              <form onSubmit={handleVerify} className="space-y-6">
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
                      setResult(null);
                      setError("");
                    }}
                    placeholder="Enter credential ID"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
                  />

                  <p className="mt-2 text-[11px] text-zinc-600">
                    {credentials.length} credential record(s) loaded from Gno.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="policy-id"
                    className="mb-2 block text-sm font-medium text-zinc-200"
                  >
                    Trust policy
                  </label>

                  <select
                    id="policy-id"
                    value={policyID}
                    onChange={(event) => {
                      setPolicyID(event.target.value);
                      setResult(null);
                    }}
                    required
                    disabled={policies.length === 0}
                    className="w-full rounded-xl border border-white/10 bg-[#171321] px-4 py-3.5 text-sm text-white outline-none transition focus:border-violet-400/50"
                  >
                    <option value="">Select a trust policy</option>
                    {policies.map((policy) => (
                      <option key={policy.ID} value={policy.ID}>
                        {policy.Name} ({policy.ID})
                      </option>
                    ))}
                  </select>

                  <p className="mt-2 text-[11px] text-zinc-600">
                    {policies.length} trust policy/policies available on Gno.
                  </p>
                </div>

                <div className="rounded-xl border border-violet-300/10 bg-violet-500/[0.04] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-zinc-400">
                      Evaluation timestamp
                    </span>
                    <span className="text-xs text-violet-200">
                      Current time
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-zinc-600">
                    The Gno realm evaluates attestation validity using the
                    current Unix timestamp.
                  </p>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-300/20 bg-red-400/[0.06] p-4 text-xs leading-6 text-red-200">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    verifying ||
                    !credentialID.trim() ||
                    !policyID ||
                    policies.length === 0
                  }
                  className={`w-full rounded-xl px-5 py-4 text-sm font-semibold transition ${
                    !verifying && credentialID.trim() && policyID
                      ? "gradient-button shadow-lg shadow-violet-950/30 hover:brightness-110"
                      : "cursor-not-allowed border border-white/[0.06] bg-white/[0.04] text-zinc-600"
                  }`}
                >
                  {verifying
                    ? "Evaluating on Gno..."
                    : "Verify credential →"}
                </button>

                <p className="text-center text-[10px] leading-5 text-zinc-600">
                  Verification reads on-chain records and does not require a
                  wallet transaction.
                </p>
              </form>
            )}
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

              <span
                className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold tracking-wide ${
                  result
                    ? statusStyles[result.status]
                    : "border-amber-300/15 bg-amber-300/[0.06] text-amber-200"
                }`}
              >
                {result
                  ? result.status.replace("-", " ").toUpperCase()
                  : "NOT EVALUATED"}
              </span>
            </div>

            <div className="my-7 flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-violet-300/15 bg-violet-500/[0.035] px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/15 bg-violet-500/10 text-3xl text-violet-200">
                {result?.status === "accepted"
                  ? "✓"
                  : result
                    ? "!"
                    : "◈"}
              </div>

              <h3 className="mt-5 text-sm font-medium text-white">
                {result
                  ? result.status === "accepted"
                    ? "Credential verified"
                    : "Verification unsuccessful"
                  : "Awaiting verification"}
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-zinc-500">
                {result
                  ? result.message
                  : "Submit a credential ID to retrieve its record and evaluate its trust against the selected policy."}
              </p>
            </div>

            {result?.credential && (
              <div className="mb-5 space-y-3 rounded-xl border border-violet-300/10 bg-violet-500/[0.035] p-4">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-violet-300">
                  CREDENTIAL RECORD
                </p>
                <div>
                  <p className="text-xs text-zinc-500">Title</p>
                  <p className="mt-1 text-sm text-white">
                    {result.credential.Title}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Subject</p>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-300">
                    {result.credential.Subject}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Issuer ID</p>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-300">
                    {result.credential.IssuerID}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Evidence hash</p>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-400">
                    {result.credential.EvidenceHash || "—"}
                  </p>
                </div>
              </div>
            )}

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
                  {policies.find((item) => item.ID === policyID)?.Name ||
                    policyID ||
                    "Not selected"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500">On-chain status</span>
                <span
                  className={`text-xs ${
                    result?.status === "accepted"
                      ? "text-emerald-300"
                      : result
                        ? "text-amber-200"
                        : "text-zinc-500"
                  }`}
                >
                  {result ? "Evaluated" : "Awaiting evaluation"}
                </span>
              </div>
            </div>

            <div className="mt-7 rounded-xl border border-violet-300/10 bg-violet-500/[0.045] p-4">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    result?.status === "accepted"
                      ? "bg-emerald-300"
                      : result
                        ? "bg-amber-300"
                        : "bg-violet-300"
                  }`}
                />
                <p className="text-sm font-medium text-violet-100">
                  {result ? "Gno evaluation completed" : "Gno connection ready"}
                </p>
              </div>

              <p className="mt-2 text-xs leading-6 text-zinc-400">
                {result
                  ? "The displayed trust decision came from Verity's on-chain EvaluateTrust function."
                  : "Credential records, issuer records and trust policies are loaded directly from the Verity Gno realm."}
              </p>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
