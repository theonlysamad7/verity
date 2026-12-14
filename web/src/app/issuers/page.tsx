"use client";

import { useCallback, useEffect, useState } from "react";
import { SectionPage } from "@/components/section-page";
import { IssuerApplicationForm } from "@/components/issuer-application-form";
import { connectAdena, getAdena } from "@/lib/adena";
import {
  getVerityState,
  reviewIssuerApplication,
  type Issuer,
  type IssuerApplication,
} from "@/lib/verity";

export default function Page() {
  const [issuers, setIssuers] = useState<Issuer[]>([]);
  const [applications, setApplications] = useState<IssuerApplication[]>([]);
  const [admin, setAdmin] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [issuerIDs, setIssuerIDs] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState("");

  const loadState = useCallback(async () => {
    try {
      setError("");
      const state = await getVerityState();

      setIssuers(state.issuers);
      setApplications(state.applications);
      setAdmin(state.admin);

      const wallet = getAdena();

      if (wallet) {
        const [account, network] = await Promise.all([
          wallet.GetAccount(),
          wallet.GetNetwork(),
        ]);

        if (
          account.code === 0 &&
          network.code === 0 &&
          network.data.chainId === "onyx-1"
        ) {
          setWalletAddress(account.data.address);
          setIsAdmin(account.data.address === state.admin);
        } else {
          setWalletAddress("");
          setIsAdmin(false);
        }
      } else {
        setWalletAddress("");
        setIsAdmin(false);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Verity's on-chain data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  async function handleConnect() {
    setConnecting(true);
    setError("");
    setMessage("");

    try {
      const connection = await connectAdena();

      if (!connection.isCorrectNetwork) {
        throw new Error("Please switch Adena to Gno Onyx.");
      }

      setWalletAddress(connection.account.address);
      setIsAdmin(connection.account.address === admin);

      if (connection.account.address === admin) {
        setMessage("Administrator wallet connected.");
      } else {
        setMessage("Wallet connected. Administrator permissions are not available for this account.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet connection failed.");
    } finally {
      setConnecting(false);
    }
  }

  async function handleReview(
    applicationID: string,
    action: "approve" | "reject"
  ) {
    const issuerID = issuerIDs[applicationID]?.trim();

    if (action === "approve" && !issuerID) {
      setError("Enter an issuer ID before approving this application.");
      return;
    }

    const confirmed = window.confirm(
      action === "approve"
        ? `Approve ${applicationID} and register issuer "${issuerID}"?`
        : `Reject application ${applicationID}?`
    );

    if (!confirmed) return;

    setProcessing(applicationID);
    setError("");
    setMessage("");

    try {
      await reviewIssuerApplication(applicationID, action, issuerID);

      setMessage(
        `The ${action} transaction was submitted. Refreshing on-chain state...`
      );

      await new Promise((resolve) => setTimeout(resolve, 2500));
      await loadState();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Application review failed."
      );
    } finally {
      setProcessing("");
    }
  }

  const pendingCount = applications.filter(
    (application) => application.Status.toLowerCase() === "pending"
  ).length;

  return (
    <SectionPage
      eyebrow="ISSUER MANAGEMENT"
      title="Issuer centre"
      description="Discover authorised issuers and apply to become a trusted credential issuer."
      icon="⌘"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Registered issuers",
            value: loading ? "..." : String(issuers.filter((issuer) => issuer.Active).length),
            icon: "⌘",
          },
          {
            label: "Pending applications",
            value: loading ? "..." : String(pendingCount),
            icon: "◷",
          },
          {
            label: "Network",
            value: "Gno Onyx",
            icon: "✧",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="glass rounded-2xl border border-violet-300/10 p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">{item.label}</span>
              <span className="text-xl text-violet-300">{item.icon}</span>
            </div>
            <p className="mt-5 text-xl font-semibold text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Authorised issuers
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Organisations authorised to issue credentials on Verity.
            </p>
          </div>

          <span className="rounded-full border border-emerald-300/15 bg-emerald-300/5 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-emerald-200">
            LIVE ON-CHAIN DATA
          </span>
        </div>

        {loading ? (
          <p className="mt-7 text-sm text-zinc-500">Loading issuer directory...</p>
        ) : issuers.length === 0 ? (
          <div className="mt-7 rounded-xl border border-dashed border-violet-300/15 px-5 py-8 text-center">
            <div className="text-3xl text-violet-300/70">⌘</div>
            <h3 className="mt-4 font-medium text-white">No issuers registered</h3>
            <p className="mt-2 text-sm text-zinc-500">
              Approved organisations will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {issuers.map((issuer) => (
              <div
                key={issuer.ID}
                className="flex flex-col justify-between gap-3 rounded-xl border border-violet-300/10 bg-black/10 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <h3 className="font-medium text-white">{issuer.ID}</h3>
                  <p className="mt-1 break-all text-xs text-zinc-500">
                    {issuer.Account}
                  </p>
                </div>
                <span className={`w-fit rounded-full border px-3 py-1 text-xs ${
                  issuer.Active
                    ? "border-emerald-300/20 bg-emerald-300/5 text-emerald-200"
                    : "border-red-300/20 bg-red-300/5 text-red-200"
                }`}>
                  {issuer.Active ? "Active" : "Revoked"}
                </span>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => void loadState()}
          disabled={loading}
          className="mt-5 rounded-xl border border-violet-300/15 px-4 py-2 text-xs font-medium text-violet-200 transition hover:bg-violet-300/10 disabled:opacity-50"
        >
          Refresh directory
        </button>
      </div>

      <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Issuer applications
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Applications and their current on-chain review status.
            </p>
          </div>

          <button
            onClick={handleConnect}
            disabled={connecting}
            className="gradient-button rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            {connecting
              ? "Connecting..."
              : isAdmin
                ? "Administrator connected"
                : "Connect Adena"}
          </button>
        </div>

        {walletAddress && (
          <p className="mt-3 break-all text-xs text-zinc-500">
            Wallet: {walletAddress}
          </p>
        )}

        {isAdmin && (
          <p className="mt-2 text-xs text-emerald-300">
            Administrator access detected.
          </p>
        )}

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm text-emerald-200">
            {message}
          </div>
        )}

        {loading ? (
          <p className="mt-7 text-sm text-zinc-500">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="mt-7 text-sm text-zinc-500">
            No issuer applications have been submitted.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {applications.map((application) => {
              const pending = application.Status.toLowerCase() === "pending";

              return (
                <div
                  key={application.ID}
                  className="rounded-xl border border-violet-300/10 bg-black/10 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">
                        {application.Organization}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        {application.ID}
                      </p>
                    </div>

                    <span className={`rounded-full border px-3 py-1 text-xs ${
                      application.Status.toLowerCase() === "approved"
                        ? "border-emerald-300/20 bg-emerald-300/5 text-emerald-200"
                        : pending
                          ? "border-amber-300/20 bg-amber-300/5 text-amber-200"
                          : "border-red-300/20 bg-red-300/5 text-red-200"
                    }`}>
                      {application.Status}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-zinc-400">
                    {application.Description}
                  </p>

                  <p className="mt-3 break-all text-xs text-zinc-600">
                    Applicant: {application.Applicant}
                  </p>

                  {pending && isAdmin && (
                    <div className="mt-5 border-t border-violet-300/10 pt-5">
                      <label className="mb-2 block text-xs font-medium text-zinc-300">
                        Issuer ID for approval
                      </label>

                      <input
                        value={issuerIDs[application.ID] ?? ""}
                        onChange={(event) =>
                          setIssuerIDs((current) => ({
                            ...current,
                            [application.ID]: event.target.value,
                          }))
                        }
                        placeholder="e.g. verity-example-academy"
                        className="w-full rounded-xl border border-violet-300/15 bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
                      />

                      <div className="mt-3 flex flex-wrap gap-3">
                        <button
                          onClick={() => void handleReview(application.ID, "approve")}
                          disabled={processing === application.ID}
                          className="rounded-xl bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50"
                        >
                          {processing === application.ID ? "Processing..." : "Approve application"}
                        </button>

                        <button
                          onClick={() => void handleReview(application.ID, "reject")}
                          disabled={processing === application.ID}
                          className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-2.5 text-xs font-semibold text-red-200 transition hover:bg-red-400/10 disabled:opacity-50"
                        >
                          Reject application
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-5 text-xs leading-5 text-zinc-600">
          Application approval and rejection are signed through Adena. The Gno
          realm remains responsible for enforcing administrator permissions.
        </p>
      </div>

      <IssuerApplicationForm />
    </SectionPage>
  );
}
