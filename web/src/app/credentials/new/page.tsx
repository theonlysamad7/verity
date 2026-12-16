"use client";

import { VERITY_NETWORK_LABEL } from "@/lib/network";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { submitCredential } from "@/lib/verity";

export default function Page() {
  const [recipient, setRecipient] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceURI, setEvidenceURI] = useState("");
  const [evidenceHash, setEvidenceHash] = useState("");
  const [fileName, setFileName] = useState("");
  const [hashing, setHashing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    credentialID: string;
    issuerID: string;
    transactionHash: string;
  } | null>(null);

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setEvidenceHash("");
    setFileName("");
    setError("");

    if (!file) return;

    if (!globalThis.crypto?.subtle) {
      setError("Secure SHA-256 hashing is unavailable in this browser.");
      event.target.value = "";
      return;
    }

    setHashing(true);

    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buffer);

      const hash = Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");

      setEvidenceHash(hash);
      setFileName(file.name);
    } catch {
      setError("Unable to calculate the document hash.");
      event.target.value = "";
    } finally {
      setHashing(false);
    }
  }

  async function handleSubmit() {
    setError("");
    setResult(null);
    setSubmitting(true);

    try {
      const submitted = await submitCredential(
        recipient,
        title,
        description,
        evidenceURI,
        evidenceHash
      );

      setResult({
        credentialID: submitted.credentialID,
        issuerID: submitted.issuerID,
        transactionHash: submitted.transactionHash,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Credential submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const fieldsComplete =
    recipient.trim() !== "" &&
    title.trim() !== "" &&
    description.trim() !== "";

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center gap-2 text-xs text-zinc-500">
          <Link href="/" className="hover:text-violet-300">Dashboard</Link>
          <span>/</span>
          <Link href="/credentials" className="hover:text-violet-300">Credentials</Link>
          <span>/</span>
          <span className="text-violet-200">Submit credential</span>
        </div>

        <div className="mb-10">
          <p className="text-[10px] font-semibold tracking-[0.24em] text-violet-300">
            NEW CREDENTIAL
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Submit credential
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
            Create a structured record of an achievement, qualification or
            claim, together with evidence that can be independently examined.
          </p>
        </div>

        <div className="glass rounded-2xl p-6 sm:p-8">
          <div className="mb-8 flex items-center justify-between border-b border-white/[0.07] pb-5">
            <div>
              <h2 className="font-medium text-white">Credential details</h2>
              <p className="mt-1 text-xs text-zinc-500">
                Provide the information for your credential record.
              </p>
            </div>
            <span className="rounded-full border border-violet-300/15 bg-violet-400/[0.06] px-3 py-1.5 text-[10px] tracking-wider text-violet-200">
              DRAFT
            </span>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleSubmit();
            }}
            className="space-y-6"
          >
            <div>
              <label htmlFor="credential-recipient" className="mb-2 block text-sm font-medium text-zinc-200">
                Recipient Gno address
              </label>
              <input
                id="credential-recipient"
                value={recipient}
                onChange={(event) => setRecipient(event.target.value)}
                placeholder="g1..."
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 font-mono text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
              <p className="mt-2 text-xs leading-5 text-zinc-500">
                The wallet address of the person receiving this credential.
              </p>
            </div>

            <div>
              <label htmlFor="credential-title" className="mb-2 block text-sm font-medium text-zinc-200">
                Credential title
              </label>
              <input
                id="credential-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Bachelor of Engineering"
                maxLength={120}
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
            </div>

            <div>
              <label htmlFor="credential-description" className="mb-2 block text-sm font-medium text-zinc-200">
                Description
              </label>
              <textarea
                id="credential-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the achievement or qualification..."
                rows={4}
                maxLength={2000}
                className="w-full resize-y rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
              <p className="mt-2 text-right text-[10px] text-zinc-600">
                {description.length}/2000
              </p>
            </div>

            <div>
              <label htmlFor="evidence-file" className="mb-2 block text-sm font-medium text-zinc-200">
                Supporting document <span className="text-zinc-500">(optional)</span>
              </label>
              <input
                id="evidence-file"
                type="file"
                onChange={handleFileChange}
                disabled={hashing || submitting}
                className="block w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-violet-500/15 file:px-4 file:py-2 file:text-xs file:font-medium file:text-violet-200 hover:file:bg-violet-500/25"
              />
              <p className="mt-2 text-xs leading-5 text-zinc-500">
                Select a document to calculate its SHA-256 fingerprint locally.
                The file itself is not uploaded.
              </p>

              {hashing && (
                <p className="mt-3 text-xs text-violet-300">
                  Calculating document hash...
                </p>
              )}

              {fileName && evidenceHash && (
                <div className="mt-3 rounded-xl border border-violet-300/15 bg-violet-500/[0.05] p-4">
                  <p className="text-xs font-medium text-violet-200">
                    Document fingerprint generated
                  </p>
                  <p className="mt-2 break-all font-mono text-[11px] leading-5 text-zinc-300">
                    {evidenceHash}
                  </p>
                  <p className="mt-2 text-[10px] text-zinc-500">
                    File: {fileName}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="evidence-uri" className="mb-2 block text-sm font-medium text-zinc-200">
                Evidence URI <span className="text-zinc-500">(optional)</span>
              </label>
              <input
                id="evidence-uri"
                type="url"
                value={evidenceURI}
                onChange={(event) => setEvidenceURI(event.target.value)}
                placeholder="https://example.com/evidence"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
              <p className="mt-2 text-xs leading-5 text-zinc-500">
                Link to an externally hosted copy of the supporting document.
              </p>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/[0.06] p-4">
                <p className="text-sm font-medium text-red-200">
                  Submission failed
                </p>
                <p className="mt-1 break-words text-xs leading-6 text-red-200/80">
                  {error}
                </p>
              </div>
            )}

            {result && (
              <div role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4">
                <p className="text-sm font-semibold text-emerald-200">
                  Credential submitted successfully
                </p>
                <div className="mt-3 space-y-2 text-xs text-zinc-300">
                  <p>
                    Credential ID:{" "}
                    <span className="break-all font-mono text-white">
                      {result.credentialID}
                    </span>
                  </p>
                  <p>
                    Issuer ID:{" "}
                    <span className="font-mono text-white">
                      {result.issuerID}
                    </span>
                  </p>
                  <p>
                    Transaction:{" "}
                    <span className="break-all font-mono text-white">
                      {result.transactionHash || "Confirmed by wallet"}
                    </span>
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-violet-300/10 bg-violet-500/[0.045] p-4">
              <p className="text-sm font-medium text-violet-100">
                Issuer authorization required
              </p>
              <p className="mt-1 text-xs leading-6 text-zinc-400">
                Connect the Adena wallet registered to an active approved
                issuer on {VERITY_NETWORK_LABEL}. The credential will be issued to the
                recipient address above.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/credentials"
                className="rounded-xl border border-white/10 px-5 py-3 text-center text-sm text-zinc-300 transition hover:bg-white/[0.04]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={!fieldsComplete || hashing || submitting}
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {hashing
                  ? "Calculating hash..."
                  : submitting
                    ? "Waiting for Adena..."
                    : "Submit credential"}
              </button>
            </div>
          </form>
        </div>

        <p className="mt-5 text-center text-[10px] tracking-wide text-zinc-600">
          VERITY · CREDENTIAL REGISTRATION
        </p>
      </div>
    </AppShell>
  );
}
