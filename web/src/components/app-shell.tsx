"use client";

import {
  VERITY_CHAIN_ID,
  VERITY_NETWORK_LABEL,
} from "@/lib/network";

import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "./sidebar";
import {
  connectAdena,
  getAdena,
  type AdenaAccount,
  type AdenaNetwork,
} from "@/lib/adena";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [account, setAccount] = useState<AdenaAccount | null>(null);
  const [network, setNetwork] = useState<AdenaNetwork | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);

  const restoreWallet = useCallback(async () => {
    const wallet = getAdena();
    if (!wallet) return;

    try {
      const [accountResult, networkResult] = await Promise.all([
        wallet.GetAccount(),
        wallet.GetNetwork(),
      ]);

      if (
        accountResult.code === 0 &&
        accountResult.status === "success" &&
        networkResult.code === 0 &&
        networkResult.status === "success" &&
        accountResult.data?.address
      ) {
        setAccount(accountResult.data);
        setNetwork(networkResult.data);
      }
    } catch (err) {
      console.warn("[Verity] Could not restore Adena session:", err);
    }
  }, []);

  useEffect(() => {
    void restoreWallet();

    const refresh = () => {
      if (document.visibilityState === "visible") {
        void restoreWallet();
      }
    };

    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [restoreWallet]);

  const connected = Boolean(account && network);

  async function handleConnect() {
    setLoading(true);
    setError("");

    try {
      const wallet = getAdena();

      if (!wallet) {
        throw new Error("Adena was not detected in this browser.");
      }

      const result = await connectAdena();

      setAccount(result.account);
      setNetwork(result.network);

      if (!result.isCorrectNetwork) {
        setError(
          `Wrong network: ${result.network.networkName}. Please select ${VERITY_NETWORK_LABEL} in Adena.`
        );
      }
    } catch (err: unknown) {
      console.error("[Verity] Wallet connection error:", err);

      let message = "Wallet connection failed.";

      if (err instanceof Error) {
        message = err.message;
      } else if (typeof err === "string") {
        message = err;
      } else if (err && typeof err === "object") {
        const walletError = err as {
          message?: string;
          data?: { message?: string };
          type?: string;
        };

        message =
          walletError.message ||
          walletError.data?.message ||
          walletError.type ||
          JSON.stringify(err);
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function handleDisconnect() {
    setAccount(null);
    setNetwork(null);
    setError("");
    setWalletMenuOpen(false);
  }

  const shortAddress = account?.address
    ? `${account.address.slice(0, 7)}...${account.address.slice(-5)}`
    : "";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#08070D] text-[#F5F2FA]">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="ambient-grid absolute inset-0 opacity-60" />
        <div className="ambient-stripes absolute inset-0 opacity-70" />
        <div className="ambient-orbit ambient-float absolute -right-64 top-20 h-[620px] w-[620px] opacity-60" />
        <div className="ambient-orbit absolute -right-40 top-44 h-[430px] w-[430px] opacity-40" />
        <div className="absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-violet-700/[0.09] blur-[130px]" />
        <div className="absolute -left-52 top-[42%] h-[460px] w-[460px] rounded-full bg-purple-900/[0.12] blur-[140px]" />
      </div>

      <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-3 border-b border-white/[0.07] bg-[#08070D]/80 px-4 backdrop-blur-2xl sm:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={menuOpen}
            aria-controls="verity-sidebar"
            className="menu-button flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-xl"
          >
            <span className="h-[1.5px] w-[17px] rounded-full bg-violet-200" />
            <span className="h-[1.5px] w-[17px] rounded-full bg-violet-200" />
            <span className="h-[1.5px] w-[17px] rounded-full bg-violet-200" />
          </button>

          <div className="flex items-center gap-3">
            <img
              src="/verity-logo.png"
              alt="Verity"
              className="h-10 w-10 shrink-0 rounded-2xl object-contain drop-shadow-[0_0_12px_rgba(139,92,246,0.35)]"
            />
            <div>
              <p className="text-[10px] font-semibold tracking-[0.23em] text-violet-300/80">
                VERITY WORKSPACE
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                Trust, backed by evidence.
              </p>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2 sm:gap-3">
          {!connected ? (
            <button
              type="button"
              onClick={handleConnect}
              disabled={loading}
              className="rounded-xl border border-violet-300/20 bg-violet-500/[0.12] px-3 py-2.5 text-xs font-semibold text-violet-100 transition hover:bg-violet-500/20 disabled:opacity-50 sm:px-4"
            >
              {loading ? "Connecting..." : "Connect wallet"}
            </button>
          ) : (
            <>
              <span
                className={`hidden rounded-full border px-3 py-2 text-[10px] font-semibold tracking-[0.12em] sm:inline-flex ${
                  network?.chainId === VERITY_CHAIN_ID
                    ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-300"
                    : "border-amber-400/20 bg-amber-400/[0.06] text-amber-300"
                }`}
              >
                {network?.networkName ?? "Unknown network"}
              </span>

              <button
                type="button"
                onClick={() => setWalletMenuOpen((open) => !open)}
                aria-expanded={walletMenuOpen}
                aria-label="Wallet details"
                className="flex items-center gap-2 rounded-xl border border-violet-300/20 bg-violet-500/[0.12] px-3 py-2.5 text-xs font-semibold text-violet-100 transition hover:bg-violet-500/20"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {shortAddress}
                <span className="text-violet-300">⌄</span>
              </button>

              {walletMenuOpen && (
                <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(300px,calc(100vw-32px))] rounded-2xl border border-violet-300/15 bg-[#15111F]/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-2xl">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold tracking-wider text-violet-200">
                      WALLET DETAILS
                    </p>
                    <span className="flex items-center gap-1.5 text-[10px] text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Connected
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Wallet address
                    </p>
                    <p className="mt-1 break-all text-xs leading-5 text-violet-100">
                      {account?.address}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-white/[0.07] pt-3">
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Network
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {network?.networkName ?? "Unknown"}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Chain ID: {network?.chainId ?? "Unavailable"}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-white/[0.07] pt-3">
                    <p className="text-[10px] text-zinc-500">
                      Connected through Adena
                    </p>
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      className="mt-3 w-full rounded-xl border border-red-400/20 bg-red-400/[0.06] px-3 py-2.5 text-left text-xs font-medium text-red-300 transition hover:bg-red-400/[0.12]"
                    >
                      Disconnect from Verity
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="relative z-20 mx-4 mt-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-xs text-amber-200 sm:mx-8"
        >
          {error}
        </div>
      )}

      <main className="relative z-10 min-h-[calc(100vh-76px)] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
