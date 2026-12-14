"use client";

import { useState } from "react";
import { submitIssuerApplication } from "@/lib/verity";

export function IssuerApplicationForm() {
  const [organization, setOrganization] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    applicationID: string;
    applicant: string;
    transactionHash: string;
  } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const submission = await submitIssuerApplication(
        organization,
        description
      );

      setResult(submission);
      setOrganization("");
      setDescription("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting your application."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass mt-6 rounded-2xl p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-500/10 text-xl text-violet-200">
          ✧
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Become an issuer</h2>
          <p className="text-sm text-zinc-400">
            Apply to issue trusted digital credentials.
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-6 text-zinc-400">
        Submit your organisation's details for review by Verity
        administrators. Your application is recorded on the Gno realm.
        Approval is a separate administrative action.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="organization"
            className="mb-2 block text-sm font-medium text-zinc-200"
          >
            Organisation name
          </label>
          <input
            id="organization"
            value={organization}
            onChange={(event) => setOrganization(event.target.value)}
            placeholder="e.g. Verity Demo Academy"
            required
            maxLength={100}
            className="w-full rounded-xl border border-violet-300/15 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50"
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-medium text-zinc-200"
          >
            Organisation description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe your organisation and the credentials you intend to issue..."
            required
            minLength={10}
            maxLength={1000}
            rows={5}
            className="w-full resize-y rounded-xl border border-violet-300/15 bg-black/20 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50"
          />
          <p className="mt-2 text-right text-xs text-zinc-600">
            {description.length}/1000
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        {result && (
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
            <p className="font-medium text-emerald-200">
              Application transaction submitted
            </p>
            <div className="mt-3 space-y-2 text-xs text-zinc-400">
              <p>
                Application ID:
                <span className="ml-2 break-all text-zinc-200">
                  {result.applicationID}
                </span>
              </p>
              <p>
                Applicant:
                <span className="ml-2 break-all text-zinc-200">
                  {result.applicant}
                </span>
              </p>
              {result.transactionHash && (
                <p>
                  Transaction:
                  <span className="ml-2 break-all text-violet-200">
                    {result.transactionHash}
                  </span>
                </p>
              )}
            </div>
            <p className="mt-3 text-xs leading-5 text-zinc-500">
              Submission does not mean approval. Check the transaction and
              application status on-chain.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="gradient-button inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {loading ? "Waiting for Adena..." : "Submit issuer application"}
          {!loading && <span>→</span>}
        </button>
      </form>
    </div>
  );
}
