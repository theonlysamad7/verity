"use client";

import { VERITY_NETWORK_LABEL } from "@/lib/network";

import { useCallback, useEffect, useState } from "react";
import { SectionPage } from "@/components/section-page";
import {
  getVerityState,
  submitOfficialAttestation,
  submitPeerAttestation,
  revokeAttestation,
  type Attestation,
  type Credential,
} from "@/lib/verity";
import { connectAdena, getAdena } from "@/lib/adena";

export default function Page() {
  const [attestations, setAttestations] = useState<Attestation[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [walletAddress, setWalletAddress] = useState("");
  const [credentialID, setCredentialID] = useState("");
  const [statement, setStatement] = useState("");
  const [attestationType, setAttestationType] = useState<"peer" | "official">("peer");
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [revokingID, setRevokingID] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const state = await getVerityState();
      setAttestations(state.attestations);
      setCredentials(state.credentials);
      setCredentialID((current) =>
        current || state.credentials[0]?.ID || ""
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load attestations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const detectWallet = useCallback(async () => {
    const wallet = getAdena();

    if (!wallet) {
      setWalletAddress("");
      return;
    }

    try {
      const account = await wallet.GetAccount();

      if (account.code === 0 && account.status === "success") {
        setWalletAddress(account.data.address);
      }
    } catch {
      setWalletAddress("");
    }
  }, []);

  useEffect(() => {
    void loadRecords();
    void detectWallet();
  }, [loadRecords, detectWallet]);

  async function handleConnect() {
    setConnecting(true);
    setError("");
    setNotice("");

    try {
      const result = await connectAdena();

      if (!result.isCorrectNetwork) {
        throw new Error(`Please switch Adena to ${VERITY_NETWORK_LABEL}.`);
      }

      setWalletAddress(result.account.address);
      setNotice(`Wallet connected to ${VERITY_NETWORK_LABEL}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet connection failed.");
    } finally {
      setConnecting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      if (!walletAddress) {
        throw new Error("Connect your Adena wallet first.");
      }

      if (attestationType === "official") {
        await submitOfficialAttestation(
          credentialID,
          statement,
          Math.floor(Date.now() / 1000),
          0
        );
      } else {
        await submitPeerAttestation(credentialID, statement);
      }

      setStatement("");
      setNotice("Attestation submitted successfully. Refreshing on-chain records...");
      await loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Attestation submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRevoke(id: string) {
    setRevokingID(id);
    setError("");
    setNotice("");

    try {
      await revokeAttestation(id);
      setNotice("Revocation submitted. Refreshing on-chain records...");
      await loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to revoke attestation.");
    } finally {
      setRevokingID("");
    }
  }

  const officialCount = attestations.filter(
    (item) => item.AttesterType === "official"
  ).length;

  const peerCount = attestations.filter(
    (item) => item.AttesterType === "peer"
  ).length;

  const activeCount = attestations.filter(
    (item) =>
      !item.Revoked &&
      (!item.ExpiresAt || item.ExpiresAt * 1000 > Date.now())
  ).length;

  return (
    <SectionPage
      eyebrow="ON-CHAIN TRUST RECORDS"
      title="Attestations"
      description="Official issuer and peer confirmations recorded on the Verity Gno realm."
      icon="✳"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-300/10 bg-violet-400/5 p-4">
        <div>
          <p className="text-xs text-zinc-500">Connected wallet</p>
          <p className="mt-1 break-all text-sm text-violet-200">
            {walletAddress || "No wallet connected"}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total attestations", value: attestations.length, icon: "✳" },
          { label: "Official attestations", value: officialCount, icon: "✧" },
          { label: "Peer attestations", value: peerCount, icon: "◇" },
        ].map((item) => (
          <div key={item.label} className="glass rounded-2xl border border-violet-300/10 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">{item.label}</span>
              <span className="text-xl text-violet-300">{item.icon}</span>
            </div>
            <p className="mt-5 text-3xl font-semibold text-white">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-white">Create an attestation</h2>
        <p className="mt-1 text-sm leading-6 text-zinc-400">
          Submit a peer confirmation or an independent official issuer verification.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-400">
              Attestation type
            </label>
            <select
              value={attestationType}
              onChange={(event) =>
                setAttestationType(event.target.value as "peer" | "official")
              }
              className="w-full rounded-xl border border-violet-300/15 bg-[#171321] px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
            >
              <option value="peer">Peer attestation</option>
              <option value="official">Official issuer attestation</option>
            </select>
            {attestationType === "official" && (
              <p className="mt-2 text-xs leading-5 text-amber-200/80">
                Requires an active approved issuer wallet. The issuer must be independent of the credential's original issuer.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-400">
              Credential
            </label>
            <select
              required
              value={credentialID}
              onChange={(event) => setCredentialID(event.target.value)}
              className="w-full rounded-xl border border-violet-300/15 bg-[#171321] px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
            >
              <option value="">Select a credential</option>
              {credentials.map((credential) => (
                <option key={credential.ID} value={credential.ID}>
                  {credential.Title} — {credential.ID}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-400">
              Attestation statement
            </label>
            <textarea
              required
              rows={4}
              value={statement}
              onChange={(event) => setStatement(event.target.value)}
              placeholder="Describe what you are confirming about this credential..."
              className="w-full rounded-xl border border-violet-300/15 bg-[#171321] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !walletAddress || credentials.length === 0}
            className="rounded-full bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit attestation"}
          </button>
        </form>
      </div>

      {(error || notice) && (
        <div className={`mt-5 rounded-xl border p-4 ${
          error
            ? "border-red-300/20 bg-red-400/5 text-red-200"
            : "border-emerald-300/20 bg-emerald-400/5 text-emerald-200"
        }`}>
          <p className="text-sm">{error || notice}</p>
        </div>
      )}

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Attestation history</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Records read directly from the deployed Verity realm.
            </p>
          </div>
          <button
            onClick={() => void loadRecords()}
            disabled={loading}
            className="rounded-full border border-violet-300/20 px-4 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-400/10 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh records"}
          </button>
        </div>

        <p className="mt-5 text-xs text-zinc-500">
          {activeCount} active records · {attestations.length - activeCount} revoked or expired
        </p>

        {loading ? (
          <p className="py-12 text-center text-sm text-zinc-400">Loading on-chain attestations...</p>
        ) : attestations.length === 0 ? (
          <div className="py-12 text-center">
            <div className="text-3xl text-violet-300/70">◈</div>
            <h3 className="mt-4 font-medium text-white">No attestations recorded yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
              Submitted official and peer attestations will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {attestations.map((item) => {
              const expired = item.ExpiresAt > 0 && item.ExpiresAt * 1000 <= Date.now();
              const canRevoke =
                walletAddress.toLowerCase() === item.Attester.toLowerCase();

              return (
                <article key={item.ID} className="rounded-xl border border-violet-300/10 bg-white/[0.02] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">
                        {item.AttesterType === "official" ? "Official attestation" : "Peer attestation"}
                      </h3>
                      <p className="mt-1 break-all text-xs text-zinc-500">{item.ID}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                      item.Revoked
                        ? "bg-red-300/10 text-red-200"
                        : expired
                          ? "bg-amber-300/10 text-amber-200"
                          : "bg-emerald-300/10 text-emerald-200"
                    }`}>
                      {item.Revoked ? "REVOKED" : expired ? "EXPIRED" : "ACTIVE"}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-zinc-300">{item.Statement}</p>

                  <div className="mt-5 grid gap-4 border-t border-white/5 pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-zinc-500">Credential ID</p>
                      <p className="mt-1 break-all text-sm text-violet-200">{item.CredentialID}</p>
                    </div>
                    <div>
                      <p className="text-xs text-zinc-500">Attester</p>
                      <p className="mt-1 break-all text-sm text-zinc-300">{item.Attester}</p>
                    </div>
                    {item.IssuerID && (
                      <div>
                        <p className="text-xs text-zinc-500">Issuer</p>
                        <p className="mt-1 text-sm text-zinc-300">{item.IssuerID}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-zinc-500">Issued</p>
                      <p className="mt-1 text-sm text-zinc-300">
                        {item.IssuedAt ? new Date(item.IssuedAt * 1000).toLocaleString() : "—"}
                      </p>
                    </div>
                  </div>

                  {canRevoke && !item.Revoked && (
                    <button
                      onClick={() => void handleRevoke(item.ID)}
                      disabled={revokingID === item.ID}
                      className="mt-5 rounded-full border border-red-300/20 px-4 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-400/10 disabled:opacity-50"
                    >
                      {revokingID === item.ID ? "Revoking..." : "Revoke attestation"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </SectionPage>
  );
}
