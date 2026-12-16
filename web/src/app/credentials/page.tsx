"use client";

import { VERITY_NETWORK_LABEL } from "@/lib/network";

import { useCallback, useEffect, useState } from "react";
import { SectionPage } from "@/components/section-page";
import { getVerityState, type Credential } from "@/lib/verity";
import { connectAdena, getAdena } from "@/lib/adena";

export default function Page() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");

  const loadCredentials = useCallback(async (address: string) => {
    setLoading(true);
    setError("");

    try {
      const state = await getVerityState();

      const mine = state.credentials.filter(
        (credential) =>
          credential.Subject.toLowerCase() === address.toLowerCase()
      );

      setCredentials(mine);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load credentials."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const detectWallet = useCallback(async () => {
    setLoading(true);

    try {
      const wallet = getAdena();

      if (!wallet) {
        setWalletAddress("");
        setCredentials([]);
        return;
      }

      const account = await wallet.GetAccount();

      if (account.code !== 0 || account.status !== "success") {
        setWalletAddress("");
        setCredentials([]);
        return;
      }

      const address = account.data.address;
      setWalletAddress(address);
      await loadCredentials(address);
    } catch {
      setWalletAddress("");
      setCredentials([]);
    } finally {
      setLoading(false);
    }
  }, [loadCredentials]);

  useEffect(() => {
    void detectWallet();
  }, [detectWallet]);

  async function handleConnect() {
    setConnecting(true);
    setError("");

    try {
      const result = await connectAdena();

      if (!result.isCorrectNetwork) {
        throw new Error(`Please switch Adena to ${VERITY_NETWORK_LABEL}.`);
      }

      const address = result.account.address;
      setWalletAddress(address);
      await loadCredentials(address);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Wallet connection failed."
      );
    } finally {
      setConnecting(false);
    }
  }

  const active = credentials.filter(
    (credential) =>
      !credential.ExpiresAt ||
      credential.ExpiresAt * 1000 > Date.now()
  );

  return (
    <SectionPage
      eyebrow="CREDENTIAL MANAGEMENT"
      title="My credentials"
      description="View credentials issued to your connected wallet."
      icon="◇"
    >
      {walletAddress && (
        <div className="mb-5 rounded-xl border border-violet-300/10 bg-violet-400/5 p-4">
          <p className="text-xs text-zinc-500">Connected wallet</p>
          <p className="mt-1 break-all text-sm text-violet-200">
            {walletAddress}
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "My credentials", value: credentials.length, icon: "◇" },
          { label: "Active credentials", value: active.length, icon: "✧" },
          { label: "Expired credentials", value: credentials.length - active.length, icon: "⊘" },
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
              My credential records
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Only credentials issued to your connected wallet are displayed.
            </p>
          </div>

          {walletAddress && (
            <button
              onClick={() => void loadCredentials(walletAddress)}
              className="rounded-full border border-violet-300/20 px-4 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-400/10"
            >
              Refresh
            </button>
          )}
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-zinc-400">
            Loading your credentials...
          </p>
        ) : !walletAddress ? (
          <div className="py-12 text-center">
            <div className="text-3xl text-violet-300/70">◇</div>
            <h3 className="mt-4 font-medium text-white">
              Connect your wallet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">
              Connect Adena to view credentials issued to your address.
            </p>
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="mt-5 rounded-full bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-50"
            >
              {connecting ? "Connecting..." : "Connect Adena"}
            </button>
          </div>
        ) : error ? (
          <div className="mt-6 rounded-xl border border-red-300/20 bg-red-400/5 p-5">
            <p className="text-sm text-red-200">{error}</p>
          </div>
        ) : credentials.length === 0 ? (
          <div className="py-12 text-center">
            <div className="text-3xl text-violet-300/70">◇</div>
            <h3 className="mt-4 font-medium text-white">
              No credentials found for this wallet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">
              Credentials issued to this wallet will appear here once registered on Verity.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {credentials.map((credential) => {
              const expired =
                credential.ExpiresAt > 0 &&
                credential.ExpiresAt * 1000 <= Date.now();

              return (
                <article
                  key={credential.ID}
                  className="rounded-xl border border-violet-300/10 bg-white/[0.02] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">
                        {credential.Title}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        ID: {credential.ID}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                        expired
                          ? "bg-amber-300/10 text-amber-200"
                          : "bg-emerald-300/10 text-emerald-200"
                      }`}
                    >
                      {expired ? "EXPIRED" : "RECORDED ON-CHAIN"}
                    </span>
                  </div>

                  {credential.Description && (
                    <p className="mt-4 text-sm leading-6 text-zinc-400">
                      {credential.Description}
                    </p>
                  )}

                  <div className="mt-5 grid gap-4 border-t border-white/5 pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-zinc-500">Issuer</p>
                      <p className="mt-1 break-all text-sm text-violet-200">
                        {credential.IssuerID}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-zinc-500">Recipient</p>
                      <p className="mt-1 break-all text-sm text-zinc-300">
                        {credential.Subject}
                      </p>
                    </div>
                    {credential.EvidenceURI && (
                      <div>
                        <p className="text-xs text-zinc-500">Evidence</p>
                        <a
                          href={credential.EvidenceURI}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 block break-all text-sm text-violet-300 underline"
                        >
                          View evidence
                        </a>
                      </div>
                    )}
                    {credential.EvidenceHash && (
                      <div>
                        <p className="text-xs text-zinc-500">Evidence hash</p>
                        <p className="mt-1 break-all text-xs text-zinc-400">
                          {credential.EvidenceHash}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </SectionPage>
  );
}
