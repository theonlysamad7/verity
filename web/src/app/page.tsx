"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { getAdena } from "@/lib/adena";
import { getVerityState } from "@/lib/verity";

const actions = [
  {
    number: "01",
    title: "Submit a credential",
    description: "Create a verifiable record of an achievement or qualification.",
    href: "/credentials/new",
    icon: "◇",
  },
  {
    number: "02",
    title: "Issue an attestation",
    description: "Support another person's credential with official or peer evidence.",
    href: "/attestations/new",
    icon: "✳",
  },
  {
    number: "03",
    title: "Verify a credential",
    description: "Evaluate a credential against a trust policy.",
    href: "/verify",
    icon: "⌕",
  },
];

export default function Home() {
  const [dashboardMetrics, setDashboardMetrics] = useState({
    credentials: "Loading",
    attestations: "Loading",
    policies: "Loading",
    issuerStatus: "Loading",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const state = await getVerityState();
        const wallet = getAdena();
        let address = "";

        if (wallet) {
          const account = await wallet.GetAccount();
          if (
            account.code === 0 &&
            account.status === "success" &&
            account.data?.address
          ) {
            address = account.data.address;
          }
        }

        if (cancelled) return;

        if (!address) {
          setDashboardMetrics({
            credentials: "Connect",
            attestations: "Connect",
            policies: String(state.policies.length),
            issuerStatus: "Connect",
          });
          return;
        }

        const normalizedAddress = address.toLowerCase();

        const credentials = state.credentials.filter(
          (item) => item.Subject.toLowerCase() === normalizedAddress
        ).length;

        const attestations = state.attestations.filter(
          (item) => item.Attester.toLowerCase() === normalizedAddress
        ).length;

        const issuer = state.issuers.find(
          (item) => item.Account.toLowerCase() === normalizedAddress
        );

        setDashboardMetrics({
          credentials: String(credentials),
          attestations: String(attestations),
          policies: String(state.policies.length),
          issuerStatus: issuer
            ? issuer.Active
              ? "Approved"
              : "Inactive"
            : "Not registered",
        });
      } catch (error) {
        console.error("Unable to load dashboard metrics:", error);
        if (!cancelled) {
          setDashboardMetrics({
            credentials: "Unavailable",
            attestations: "Unavailable",
            policies: "Unavailable",
            issuerStatus: "Unavailable",
          });
        }
      }
    }

    // Initial asynchronous realm read.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDashboard();

    const handleFocus = () => void loadDashboard();
    window.addEventListener("focus", handleFocus);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const metrics = [
    {
      label: "My credentials",
      value: dashboardMetrics.credentials,
      note: "Credentials linked to your wallet",
      icon: "◇",
      href: "/credentials",
    },
    {
      label: "Attestations",
      value: dashboardMetrics.attestations,
      note: "Submitted by your wallet",
      icon: "✳",
      href: "/attestations",
    },
    {
      label: "Trust policies",
      value: dashboardMetrics.policies,
      note: "Evaluation frameworks on Verity",
      icon: "◎",
      href: "/policies",
    },
    {
      label: "Issuer status",
      value: dashboardMetrics.issuerStatus,
      note: "Your issuer registration",
      icon: "⌘",
      href: "/issuers",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-10">
        <section className="relative overflow-hidden rounded-[28px] border border-violet-300/15 bg-gradient-to-br from-[#302044] via-[#21182F] to-[#171421] p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-36 h-80 w-80 rounded-full border border-violet-300/10" />
          <div className="pointer-events-none absolute -right-8 -top-28 h-64 w-64 rounded-full border border-violet-300/10" />
          <div className="pointer-events-none absolute right-10 top-0 h-64 w-64 rounded-full bg-violet-500/20 blur-[90px]" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200/15 bg-white/[0.05] px-3 py-1.5 text-[10px] font-semibold tracking-[0.2em] text-violet-200">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
              YOUR TRUST WORKSPACE
            </span>

            <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              Trust begins with{" "}
              <span className="gradient-text">evidence.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-300/75 sm:text-base">
              Manage credentials, provide attestations and independently
              evaluate trust, all in one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/credentials/new"
                className="gradient-button rounded-xl px-5 py-3 text-sm font-semibold"
              >
                Create credential <span className="ml-2">↗</span>
              </Link>
              <Link
                href="/verify"
                className="rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Verify a record
              </Link>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-[-110px] right-[12%] hidden h-64 w-64 rounded-full border border-violet-300/10 lg:block" />
          <div className="pointer-events-none absolute bottom-[-80px] right-[16%] hidden h-48 w-48 rounded-full border border-violet-300/10 lg:block" />
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] text-violet-300">
                YOUR OVERVIEW
              </p>
              <h2 className="mt-2 text-xl font-semibold text-white">
                Workspace at a glance
              </h2>
            </div>
            <span className="text-[11px] text-zinc-600">
              Live counts from the Verity realm
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <Link
                key={metric.label}
                href={metric.href}
                className="glass group rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-300/30"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-400/10 text-xl text-violet-200">
                    {metric.icon}
                  </span>
                  <span className="text-zinc-600 transition group-hover:text-violet-300">
                    ↗
                  </span>
                </div>
                <p className="mt-5 text-sm text-zinc-400">{metric.label}</p>
                <p className="mt-1 text-3xl font-semibold text-white">
                  {metric.value}
                </p>
                <p className="mt-2 text-xs text-zinc-600">{metric.note}</p>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-5">
            <p className="text-[10px] font-semibold tracking-[0.22em] text-violet-300">
              QUICK ACCESS
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">
              What would you like to do?
            </h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {actions.map((action) => (
              <Link
                key={action.number}
                href={action.href}
                className="glass group rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-300/30 hover:bg-violet-400/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/20 to-purple-500/5 text-2xl text-violet-200">
                    {action.icon}
                  </span>
                  <span className="text-xs text-zinc-600">{action.number}</span>
                </div>
                <h3 className="mt-7 text-base font-semibold text-white">
                  {action.title}
                </h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-zinc-400">
                  {action.description}
                </p>
                <p className="mt-5 text-xs font-medium text-violet-300">
                  Open workspace <span className="ml-1">→</span>
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="glass rounded-2xl p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-violet-300">
                  ACTIVITY
                </p>
                <h2 className="mt-2 text-lg font-semibold text-white">
                  Recent records
                </h2>
              </div>
              <span className="text-xl text-violet-300">⌁</span>
            </div>

            <div className="mt-7 flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-5 text-center">
              <span className="text-2xl text-violet-300/70">◇</span>
              <p className="mt-3 text-sm font-medium text-zinc-300">
                Your activity will appear here
              </p>
              <p className="mt-1 text-xs leading-5 text-zinc-600">
                Credential submissions and attestations will be displayed
                when connected to the Verity realm.
              </p>
            </div>
          </div>

          <div className="glass relative overflow-hidden rounded-2xl p-6 sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple-500/10 blur-[70px]" />
            <div className="relative">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-violet-300">
                TRUST ENGINE
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                Policy-driven verification
              </h2>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                Trust is evaluated through evidence and defined requirements,
                not a universal reputation score.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                  <span className="text-xs text-zinc-400">
                    Official attestations
                  </span>
                  <span className="text-xs text-violet-200">Policy-based</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                  <span className="text-xs text-zinc-400">
                    Peer attestations
                  </span>
                  <span className="text-xs text-violet-200">Optional</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                  <span className="text-xs text-zinc-400">
                    Expiry and revocation
                  </span>
                  <span className="text-xs text-violet-200">Respected</span>
                </div>
              </div>

              <Link
                href="/policies"
                className="mt-5 inline-flex text-xs font-medium text-violet-300 hover:text-violet-200"
              >
                Explore trust policies <span className="ml-2">→</span>
              </Link>
            </div>
          </div>
        </section>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] py-6 text-[11px] text-zinc-600 sm:flex-row">
          <span>© {2026} Verity · Gno.land</span>
          <span>Evidence you can verify. Trust you can define.</span>
        </footer>
      </div>
    </AppShell>
  );
}
