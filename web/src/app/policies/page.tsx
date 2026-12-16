"use client";

import { VERITY_NETWORK_LABEL } from "@/lib/network";

import { useCallback, useEffect, useState } from "react";
import { SectionPage } from "@/components/section-page";
import {
  getVerityState,
  createTrustPolicy,
  evaluateCredentialTrust,
  type TrustPolicy,
  type Credential,
} from "@/lib/verity";
import { connectAdena, getAdena } from "@/lib/adena";

export default function Page() {
  const [policies, setPolicies] = useState<TrustPolicy[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [admin, setAdmin] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [policyID, setPolicyID] = useState("");
  const [policyName, setPolicyName] = useState("");
  const [minOfficial, setMinOfficial] = useState("1");
  const [minPeer, setMinPeer] = useState("0");
  const [allowPeer, setAllowPeer] = useState(true);
  const [selectedCredential, setSelectedCredential] = useState("");
  const [selectedPolicy, setSelectedPolicy] = useState("");
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [creating, setCreating] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const state = await getVerityState();
      setPolicies(state.policies);
      setCredentials(state.credentials);
      setAdmin(state.admin);
      setSelectedPolicy((current) =>
        current || state.policies[0]?.ID || ""
      );
      setSelectedCredential((current) =>
        current || state.credentials[0]?.ID || ""
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load trust policies.");
    } finally {
      setLoading(false);
    }
  }, []);

  const detectWallet = useCallback(async () => {
    const wallet = getAdena();
    if (!wallet) return;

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
      const connection = await connectAdena();
      if (!connection.isCorrectNetwork) {
        throw new Error(`Switch Adena to ${VERITY_NETWORK_LABEL}.`);
      }
      setWalletAddress(connection.account.address);
      setNotice(`Connected to ${VERITY_NETWORK_LABEL}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet connection failed.");
    } finally {
      setConnecting(false);
    }
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setError("");
    setNotice("");
    setResult(null);

    try {
      if (walletAddress !== admin) {
        throw new Error("Connect the Verity administrator wallet to create policies.");
      }

      await createTrustPolicy(
        policyID,
        policyName,
        Number(minOfficial),
        Number(minPeer),
        allowPeer
      );

      setNotice("Policy creation submitted. Refreshing on-chain records...");
      setPolicyID("");
      setPolicyName("");
      await loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Policy creation failed.");
    } finally {
      setCreating(false);
    }
  }

  async function handleEvaluate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEvaluating(true);
    setError("");
    setNotice("");
    setResult(null);

    try {
      const credential = credentials.find(
        (item) => item.ID === selectedCredential
      );

      if (!credential) {
        throw new Error("Select a valid credential.");
      }

      const evaluation = await evaluateCredentialTrust(
        credential.Subject,
        credential.ID,
        selectedPolicy
      );

      setResult(evaluation.accepted);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Trust evaluation failed.");
    } finally {
      setEvaluating(false);
    }
  }

  return (
    <SectionPage
      eyebrow="ON-CHAIN TRUST CONFIGURATION"
      title="Trust policies"
      description="Create trust requirements and evaluate credentials against attestations recorded on Verity."
      icon="◎"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-300/10 bg-violet-400/5 p-4">
        <div className="min-w-0">
          <p className="text-xs text-zinc-500">Connected wallet</p>
          <p className="mt-1 break-all text-sm text-violet-200">
            {walletAddress || "No wallet connected"}
          </p>
          <p className="mt-1 text-xs text-zinc-600">
            Administrator: {admin ? `${admin.slice(0, 12)}...${admin.slice(-8)}` : "Loading"}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
          {error}
        </div>
      )}
      {notice && (
        <div className="mb-5 rounded-xl border border-violet-300/20 bg-violet-400/5 p-4 text-sm text-violet-200">
          {notice}
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="glass rounded-2xl border border-violet-300/10 p-5">
          <p className="text-xs text-zinc-500">Registered policies</p>
          <p className="mt-2 text-3xl font-semibold text-white">{policies.length}</p>
        </div>
        <div className="glass rounded-2xl border border-violet-300/10 p-5">
          <p className="text-xs text-zinc-500">Credentials available</p>
          <p className="mt-2 text-3xl font-semibold text-white">{credentials.length}</p>
        </div>
        <div className="glass rounded-2xl border border-violet-300/10 p-5">
          <p className="text-xs text-zinc-500">Evaluation method</p>
          <p className="mt-2 text-lg font-semibold text-violet-200">Read-only Gno</p>
        </div>
      </div>

      <div className="glass rounded-2xl border border-violet-300/10 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Policy configuration</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Policies are stored on-chain and can only be created by the administrator.
            </p>
          </div>
          <button
            onClick={() => void loadRecords()}
            disabled={loading}
            className="rounded-full border border-violet-300/15 px-4 py-2 text-xs text-violet-200 hover:bg-violet-400/10 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-zinc-500">Loading on-chain policies...</p>
        ) : policies.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500">No policies have been created yet.</p>
        ) : (
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {policies.map((policy) => (
              <div key={policy.ID} className="rounded-xl border border-violet-300/10 bg-violet-500/[0.04] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">{policy.Name}</h3>
                    <p className="mt-1 break-all font-mono text-xs text-zinc-500">{policy.ID}</p>
                  </div>
                  <span className="rounded-full border border-emerald-300/15 bg-emerald-300/5 px-2.5 py-1 text-[10px] text-emerald-200">
                    ON-CHAIN
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-black/20 p-3">
                    <p className="text-xs text-zinc-500">Minimum official</p>
                    <p className="mt-1 text-lg text-white">{policy.MinOfficial}</p>
                  </div>
                  <div className="rounded-lg bg-black/20 p-3">
                    <p className="text-xs text-zinc-500">Minimum peer</p>
                    <p className="mt-1 text-lg text-white">{policy.MinPeer}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-[10px] text-zinc-400">
                  <span className="rounded-full border border-violet-300/10 px-2.5 py-1">
                    Peer {policy.AllowPeer ? "allowed" : "disabled"}
                  </span>
                  <span className="rounded-full border border-violet-300/10 px-2.5 py-1">
                    {policy.RequireUnexpired ? "Valid attestations only" : "Expiry not required"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {walletAddress === admin && admin && (
        <form onSubmit={handleCreate} className="glass mt-6 rounded-2xl border border-violet-300/10 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-white">Create a trust policy</h2>
          <p className="mt-1 text-sm text-zinc-400">Administrator access confirmed.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-zinc-400">
              Policy ID
              <input
                required
                value={policyID}
                onChange={(event) => setPolicyID(event.target.value)}
                placeholder="e.g. hiring-standard"
                className="mt-2 w-full rounded-xl border border-violet-300/15 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
              />
            </label>
            <label className="text-xs text-zinc-400">
              Policy name
              <input
                required
                value={policyName}
                onChange={(event) => setPolicyName(event.target.value)}
                placeholder="e.g. Hiring verification"
                className="mt-2 w-full rounded-xl border border-violet-300/15 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
              />
            </label>
            <label className="text-xs text-zinc-400">
              Minimum official attestations
              <input
                required
                type="number"
                min="0"
                step="1"
                value={minOfficial}
                onChange={(event) => setMinOfficial(event.target.value)}
                className="mt-2 w-full rounded-xl border border-violet-300/15 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
              />
            </label>
            <label className="text-xs text-zinc-400">
              Minimum peer attestations
              <input
                required
                type="number"
                min="0"
                step="1"
                value={minPeer}
                onChange={(event) => setMinPeer(event.target.value)}
                className="mt-2 w-full rounded-xl border border-violet-300/15 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
              />
            </label>
          </div>

          <label className="mt-5 flex items-center gap-3 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={allowPeer}
              onChange={(event) => setAllowPeer(event.target.checked)}
              className="accent-violet-500"
            />
            Allow peer attestations to contribute to trust
          </label>

          <button
            type="submit"
            disabled={creating || !policyID.trim() || !policyName.trim()}
            className="mt-6 rounded-full bg-violet-500 px-6 py-3 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-50"
          >
            {creating ? "Submitting..." : "Create on-chain policy"}
          </button>
        </form>
      )}

      <form onSubmit={handleEvaluate} className="glass mt-6 rounded-2xl border border-violet-300/10 p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-white">Trust evaluation</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Run the deployed Gno EvaluateTrust function without submitting a transaction.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-zinc-400">
            Credential
            <select
              required
              value={selectedCredential}
              onChange={(event) => setSelectedCredential(event.target.value)}
              className="mt-2 w-full rounded-xl border border-violet-300/15 bg-[#171321] px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
            >
              <option value="">Select a credential</option>
              {credentials.map((credential) => (
                <option key={credential.ID} value={credential.ID}>
                  {credential.Title} — {credential.ID}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs text-zinc-400">
            Trust policy
            <select
              required
              value={selectedPolicy}
              onChange={(event) => setSelectedPolicy(event.target.value)}
              className="mt-2 w-full rounded-xl border border-violet-300/15 bg-[#171321] px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
            >
              <option value="">Select a policy</option>
              {policies.map((policy) => (
                <option key={policy.ID} value={policy.ID}>{policy.Name}</option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={evaluating || !selectedCredential || !selectedPolicy}
          className="mt-6 rounded-full bg-violet-500 px-6 py-3 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-50"
        >
          {evaluating ? "Evaluating..." : "Evaluate credential trust"}
        </button>

        {result !== null && (
          <div className={`mt-6 rounded-xl border p-5 ${result ? "border-emerald-300/20 bg-emerald-300/5" : "border-amber-300/20 bg-amber-300/5"}`}>
            <p className={`text-xs font-semibold tracking-widest ${result ? "text-emerald-300" : "text-amber-300"}`}>
              {result ? "TRUST REQUIREMENTS SATISFIED" : "TRUST REQUIREMENTS NOT SATISFIED"}
            </p>
            <p className="mt-2 text-sm text-zinc-300">
              {result
                ? "The credential meets the selected on-chain policy."
                : "The credential does not currently meet the selected on-chain policy."}
            </p>
          </div>
        )}
      </form>
    </SectionPage>
  );
}
