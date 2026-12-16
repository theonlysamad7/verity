"use client";

import { VERITY_CHAIN_ID } from "@/lib/network";

export interface AdenaAccount {
  address: string;
  coins?: string;
  chainId?: string;
  status?: string;
  publicKey?: string | null;
}

export interface AdenaResponse<T> {
  status: string;
  data: T;
  code: number;
  message: string;
  type: string;
}

export interface AdenaNetwork {
  chainId: string;
  networkName: string;
  addressPrefix: string;
  rpcUrl: string;
  indexerUrl: string;
}

export interface AdenaTransactionResult {
  hash?: string;
  height?: string;
  checkTx?: Record<string, unknown>;
  deliverTx?: Record<string, unknown>;
}

export interface AdenaContractMessage {
  type: "/vm.m_call";
  value: {
    caller: string;
    send: string;
    pkg_path: string;
    func: string;
    args: string[];
  };
}

export interface AdenaWallet {
  AddEstablish: (name: string) => Promise<AdenaResponse<Record<string, never>>>;
  GetAccount: () => Promise<AdenaResponse<AdenaAccount>>;
  GetNetwork: () => Promise<AdenaResponse<AdenaNetwork>>;
  DoContract: (request: {
    messages: AdenaContractMessage[];
    memo?: string;
    isNotification?: boolean;
  }) => Promise<AdenaResponse<AdenaTransactionResult>>;
}

declare global {
  interface Window {
    adena?: AdenaWallet;
  }
}

export function getAdena(): AdenaWallet | null {
  if (typeof window === "undefined") return null;
  return window.adena ?? null;
}

export async function connectAdena() {
  const wallet = getAdena();

  if (!wallet) {
    throw new Error("Adena wallet was not detected in this browser.");
  }

  const approval = await wallet.AddEstablish("Verity");

  const alreadyConnected =
    approval.type === "ALREADY_CONNECTED" ||
    (approval.code === 4001 &&
      approval.message?.toLowerCase().includes("already connected"));

  if (approval.code !== 0 && !alreadyConnected) {
    throw new Error(
      approval.message || "Wallet connection was not approved."
    );
  }

  const [account, network] = await Promise.all([
    wallet.GetAccount(),
    wallet.GetNetwork(),
  ]);

  if (
    account.code !== 0 ||
    account.status !== "success" ||
    network.code !== 0 ||
    network.status !== "success"
  ) {
    throw new Error(
      account.message ||
      network.message ||
      "Could not retrieve wallet information from Adena."
    );
  }

  return {
    account: account.data,
    network: network.data,
    isCorrectNetwork: network.data.chainId === VERITY_CHAIN_ID,
  };
}
