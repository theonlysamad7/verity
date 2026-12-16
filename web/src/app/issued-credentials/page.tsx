"use client";

import { VERITY_NETWORK_LABEL } from "@/lib/network";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { connectAdena, getAdena } from "@/lib/adena";
import { getVerityState, type Credential } from "@/lib/verity";
import { SectionPage } from "@/components/section-page";

export default function IssuedCredentialsPage() {
  const [address, setAddress] = useState("");
  const [issuerId, setIssuerId] = useState("");
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);

  const load = useCallback(async (walletAddress?: string) => {
    setLoading(true);
    setError("");

    try {
      const wallet = getAdena();
      const account = walletAddress || address || (await wallet?.GetAccount())?.data?.address;

      if (!account) {
        setAddress("");
        setRegistered(false);
        setCredentials([]);
        return;
      }

      setAddress(account);

      const state = await getVerityState();
      const issuer = state.issuers.find(
        (item: { Account: string; Active: boolean }) =>
          item.Account.toLowerCase() === account.toLowerCase() && item.Active
      );

      if (!issuer) {
        setRegistered(false);
        setIssuerId("");
        setCredentials([]);
        return;
      }

      setRegistered(true);
      setIssuerId(issuer.ID);

      setCredentials(
        state.credentials.filter(
          (credential: Credential) => credential.IssuerID === issuer.ID
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load issued credentials.");
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleConnect() {
    setConnecting(true);
    setError("");

    try {
      const result = await connectAdena();

      if (!result.isCorrectNetwork) {
        setError(`Please switch Adena to ${VERITY_NETWORK_LABEL}.`);
        return;
      }

      await load(result.account.address);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet connection failed.");
    } finally {
      setConnecting(false);
    }
  }

  return (
    <SectionPage
      eyebrow="ISSUER PORTAL"
      icon="✧"
      title="Issued credentials"
      description="Manage and review credentials issued by your registered institution."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Connected wallet</p>
            <p className="mt-2 break-all text-sm text-zinc-200">
              {address || "No wallet connected"}
            </p>
            {issuerId && (
              <p className="mt-1 text-xs text-violet-300">Issuer ID: {issuerId}</p>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => void load()}
              disabled={loading}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/10 disabled:opacity-50"
            >
              Refresh
            </button>
            {!address && (
              <button
                onClick={handleConnect}
                disabled={connecting}
                className="rounded-xl bg-violet-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-400 disabled:opacity-50"
              >
                {connecting ? "Connecting..." : "Connect Adena"}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-sm text-zinc-400">
            Loading issuer records...
          </div>
        ) : !address ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
            <p className="text-zinc-200">Connect your Adena wallet to continue.</p>
            <p className="mt-2 text-sm text-zinc-500">Use the wallet registered to your issuer account.</p>
          </div>
        ) : !registered ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
            <p className="text-zinc-200">This wallet is not registered as an active issuer.</p>
            <Link href="/issuers" className="mt-3 inline-block text-sm text-violet-300 hover:text-violet-200">
              View issuer registration →
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-sm text-zinc-500">Total issued</p>
                <p className="mt-2 text-3xl font-semibold text-white">{credentials.length}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-sm text-zinc-500">Active credentials</p>
                <p className="mt-2 text-3xl font-semibold text-white">
                  {credentials.filter(c => !c.ExpiresAt || c.ExpiresAt * 1000 > Date.now()).length}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-sm text-zinc-500">Expired credentials</p>
                <p className="mt-2 text-3xl font-semibold text-white">
                  {credentials.filter(c => c.ExpiresAt && c.ExpiresAt * 1000 <= Date.now()).length}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Your issued records</h2>
                <p className="mt-1 text-sm text-zinc-500">Credentials associated with this issuer account.</p>
              </div>

              {credentials.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
                  <p className="text-zinc-200">No credentials issued yet.</p>
                  <Link href="/credentials/new" className="mt-3 inline-block text-sm text-violet-300 hover:text-violet-200">
                    Issue your first credential →
                  </Link>
                </div>
              ) : (
                credentials.map((credential) => (
                  <article
                    key={credential.ID}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-white">{credential.Title}</h3>
                        <p className="mt-1 text-xs text-zinc-500">Credential ID: {credential.ID}</p>
                      </div>
                      <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs text-violet-300">
                        {credential.ExpiresAt && credential.ExpiresAt * 1000 <= Date.now() ? "Expired" : "Active"}
                      </span>
                    </div>

                    <p className="mt-4 text-sm text-zinc-400">{credential.Description}</p>

                    <div className="mt-4 grid gap-3 border-t border-white/[0.07] pt-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-zinc-500">Recipient</p>
                        <p className="mt-1 break-all text-sm text-zinc-300">{credential.Subject}</p>
                      </div>
                      <div>
                        <p className="text-xs text-zinc-500">Evidence URI</p>
                        <p className="mt-1 break-all text-sm text-zinc-300">{credential.EvidenceURI || "—"}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="text-xs text-zinc-500">Evidence hash</p>
                        <p className="mt-1 break-all font-mono text-xs text-zinc-400">{credential.EvidenceHash || "—"}</p>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </SectionPage>
  );
}
