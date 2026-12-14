"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";

export default function Page() {
  const [recipient, setRecipient] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceURI, setEvidenceURI] = useState("");
  const [evidenceHash, setEvidenceHash] = useState("");

  const fieldsComplete =
    recipient.trim() !== "" &&
    title.trim() !== "" &&
    description.trim() !== "" &&
    evidenceURI.trim() !== "" &&
    evidenceHash.trim() !== "";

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

          <form onSubmit={(event) => event.preventDefault()} className="space-y-6">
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
              <label htmlFor="evidence-uri" className="mb-2 block text-sm font-medium text-zinc-200">
                Evidence URI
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
                A link to the supporting document or evidence location.
              </p>
            </div>

            <div>
              <label htmlFor="evidence-hash" className="mb-2 block text-sm font-medium text-zinc-200">
                Evidence hash
              </label>
              <input
                id="evidence-hash"
                value={evidenceHash}
                onChange={(event) => setEvidenceHash(event.target.value)}
                placeholder="Enter the evidence content hash"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 font-mono text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
              <p className="mt-2 text-xs leading-5 text-zinc-500">
                A content hash used to check whether the evidence has changed.
              </p>
            </div>

            <div className="rounded-xl border border-violet-300/10 bg-violet-500/[0.045] p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 text-violet-300">◇</span>
                <div>
                  <p className="text-sm font-medium text-violet-100">
                    Issuance is pending the Verity contract upgrade
                  </p>
                  <p className="mt-1 text-xs leading-6 text-zinc-400">
                    This form is currently a local draft. The upgraded Verity
                    Gno realm must be deployed before issuer-authorized
                    credential submissions can be enabled.
                  </p>
                </div>
              </div>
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
                disabled={!fieldsComplete}
                title="Gno integration is not enabled yet"
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white opacity-50 shadow-lg shadow-violet-950/30"
              >
                Submission unavailable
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
