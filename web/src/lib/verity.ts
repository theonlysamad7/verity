"use client";

import { getAdena } from "@/lib/adena";

export const VERITY_REALM =
  "gno.land/r/g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn/verity/v3";

const VERITY_RPC = "https://onyx.rpc.onbloc.xyz";
const ADMIN_ADDRESS =
  "g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn";

export interface IssuerApplication {
  ID: string;
  Applicant: string;
  Organization: string;
  Description: string;
  Status: string;
}


export interface Credential {
  ID: string;
  IssuerID: string;
  Subject: string;
  Title: string;
  Description: string;
  EvidenceURI: string;
  EvidenceHash: string;
  CreatedAt: number;
  IssuedAt: number;
  ExpiresAt: number;
}

export interface Issuer {
  ID: string;
  Account: string;
  Active: boolean;
}

export interface Attestation {
  ID: string;
  CredentialID: string;
  Subject: string;
  Attester: string;
  AttesterType: string;
  IssuerID: string;
  Statement: string;
  IssuedAt: number;
  ExpiresAt: number;
  Revoked: boolean;
}

interface GnoValue {
  T?: Record<string, unknown>;
  V?: Record<string, unknown>;
  N?: string;
}

function decodeBase64JSON(data: string) {
  const binary = atob(data);
  const bytes = Uint8Array.from(binary, (char) =>
    char.charCodeAt(0)
  );
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function queryGno(path: string, value: string) {
  const response = await fetch(VERITY_RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "abci_query",
      params: {
        path,
        data: btoa(value),
        prove: false,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Onyx RPC returned HTTP ${response.status}`);
  }

  const result = await response.json();
  const base = result?.result?.response?.ResponseBase;

  if (!base || base.Error) {
    throw new Error(base?.Error || "Onyx RPC query failed.");
  }

  if (!base.Data) {
    throw new Error("Onyx RPC returned empty data.");
  }

  return decodeBase64JSON(base.Data);
}

function getValue(value: GnoValue): unknown {
  if (typeof value?.N === "string") {
    const bytes = Uint8Array.from(atob(value.N), (char) =>
      char.charCodeAt(0)
    );
    return bytes.some((byte) => byte !== 0);
  }

  const v = value?.V;

  if (!v) return undefined;

  if ("value" in v) return v.value;
  if ("ObjectID" in v) return v.ObjectID;

  return undefined;
}

async function readMap(objectID: string) {
  const object = await queryGno("vm/qobject_json", objectID);
  const entries = object?.value?.List?.List;

  if (!Array.isArray(entries)) {
    throw new Error("Unexpected Gno map response.");
  }

  return entries.map((entry: {
    Key: GnoValue;
    Value: GnoValue;
  }) => ({
    key: String(getValue(entry.Key) ?? ""),
    objectID: String(getValue(entry.Value) ?? ""),
  }));
}

async function readStruct<T>(objectID: string): Promise<T> {
  const object = await queryGno("vm/qobject_json", objectID);
  const fields = object?.value?.Fields;

  if (!Array.isArray(fields)) {
    throw new Error("Unexpected Gno struct response.");
  }

  return Object.fromEntries(
    fields.map((field: GnoValue, index: number) => [
      index,
      getValue(field),
    ])
  ) as T;
}

async function readStructFields(objectID: string) {
  const object = await queryGno("vm/qobject_json", objectID);
  const fields = object?.value?.Fields;

  if (!Array.isArray(fields)) {
    throw new Error("Unexpected Gno struct response.");
  }

  return fields.map((field: GnoValue) => getValue(field));
}

export async function getVerityState() {
  const pkg = await queryGno("vm/qpkg_json", VERITY_REALM);

  const names: string[] = pkg.names;
  const values: GnoValue[] = pkg.values;

  const packageValue = (name: string) => {
    const index = names.indexOf(name);
    if (index === -1) {
      throw new Error(`Deployed realm is missing ${name}.`);
    }
    return getValue(values[index]);
  };

  const admin = String(packageValue("admin") ?? "");
  const issuerMapID = String(packageValue("issuers") ?? "");
  const applicationMapID = String(packageValue("issuerApplications") ?? "");
  const credentialMapID = String(packageValue("credentials") ?? "");
  const attestationMapID = String(packageValue("attestations") ?? "");
  const policyMapID = String(packageValue("policies") ?? "");

  const [
    issuerEntries,
    applicationEntries,
    credentialEntries,
    attestationEntries,
    policyEntries,
  ] = await Promise.all([
    readMap(issuerMapID),
    readMap(applicationMapID),
    readMap(credentialMapID),
    readMap(attestationMapID),
    readMap(policyMapID),
  ]);

  const [issuers, applications] = await Promise.all([
    Promise.all(
      issuerEntries.map(async ({ objectID }) => {
        const fields = await readStructFields(objectID);
        return {
          ID: String(fields[0] ?? ""),
          Account: String(fields[1] ?? ""),
          Active: Boolean(fields[2]),
        } satisfies Issuer;
      })
    ),
    Promise.all(
      applicationEntries.map(async ({ objectID }) => {
        const fields = await readStructFields(objectID);
        return {
          ID: String(fields[0] ?? ""),
          Applicant: String(fields[1] ?? ""),
          Organization: String(fields[2] ?? ""),
          Description: String(fields[3] ?? ""),
          Status: String(fields[4] ?? ""),
        } satisfies IssuerApplication;
      })
    ),
  ]);

  const credentials = await Promise.all(
    credentialEntries.map(async ({ objectID }) => {
      const fields = await readStructFields(objectID);
      return {
        ID: String(fields[0] ?? ""),
        IssuerID: String(fields[1] ?? ""),
        Subject: String(fields[2] ?? ""),
        Title: String(fields[3] ?? ""),
        Description: String(fields[4] ?? ""),
        EvidenceURI: String(fields[5] ?? ""),
        EvidenceHash: String(fields[6] ?? ""),
        CreatedAt: Number(fields[7] ?? 0),
        IssuedAt: Number(fields[8] ?? 0),
        ExpiresAt: Number(fields[9] ?? 0),
      } satisfies Credential;
    })
  );

  const attestations = await Promise.all(
    attestationEntries.map(async ({ objectID }) => {
      const fields = await readStructFields(objectID);
      return {
        ID: String(fields[0] ?? ""),
        CredentialID: String(fields[1] ?? ""),
        Subject: String(fields[2] ?? ""),
        Attester: String(fields[3] ?? ""),
        AttesterType: String(fields[4] ?? ""),
        IssuerID: String(fields[5] ?? ""),
        Statement: String(fields[6] ?? ""),
        IssuedAt: Number(fields[7] ?? 0),
        ExpiresAt: Number(fields[8] ?? 0),
        Revoked: Boolean(fields[9]),
      } satisfies Attestation;
    })
  );

  const policies = await Promise.all(
    policyEntries.map(async ({ objectID }) => {
      const fields = await readStructFields(objectID);
      return {
        ID: String(fields[0] ?? ""),
        Name: String(fields[1] ?? ""),
        MinOfficial: Number(fields[2] ?? 0),
        MinPeer: Number(fields[3] ?? 0),
        RequireOfficial: Boolean(fields[4]),
        AllowPeer: Boolean(fields[5]),
        RequireUnexpired: Boolean(fields[6]),
      } satisfies TrustPolicy;
    })
  );

  return {
    admin,
    isAdminAddress: admin === ADMIN_ADDRESS,
    issuers,
    applications,
    credentials,
    attestations,
    policies,
  };
}

async function getWalletContext() {
  const wallet = getAdena();

  if (!wallet) {
    throw new Error("Please install or unlock Adena.");
  }

  const [account, network] = await Promise.all([
    wallet.GetAccount(),
    wallet.GetNetwork(),
  ]);

  if (
    account.code !== 0 ||
    network.code !== 0 ||
    account.status !== "success" ||
    network.status !== "success"
  ) {
    throw new Error("Unable to retrieve wallet information.");
  }

  if (network.data.chainId !== "onyx-1") {
    throw new Error("Please switch Adena to Gno Onyx.");
  }

  return { wallet, account: account.data };
}

export async function submitCredential(
  subject: string,
  title: string,
  description: string,
  evidenceURI: string,
  evidenceHash: string
) {
  const recipient = subject.trim();

  if (!recipient || !title.trim() || !description.trim()) {
    throw new Error("Recipient, title, and description are required.");
  }

  const { wallet, account } = await getWalletContext();
  const state = await getVerityState();

  const issuer = state.issuers.find(
    (item) => item.Account === account.address && item.Active
  );

  if (!issuer) {
    throw new Error("Your connected wallet is not an active approved issuer.");
  }

  const credentialID = `verity-${crypto.randomUUID()}`;

  const response = await wallet.DoContract({
    messages: [{
      type: "/vm.m_call",
      value: {
        caller: account.address,
        send: "",
        pkg_path: VERITY_REALM,
        func: "SubmitCredential",
        args: [
          credentialID,
          recipient,
          title.trim(),
          description.trim(),
          evidenceURI.trim(),
          evidenceHash.trim(),
        ],
      },
    }],
    memo: "Verity credential issuance",
    isNotification: true,
  });

  if (response.code !== 0 || response.status !== "success") {
    throw new Error(response.message || "Credential submission failed.");
  }

  return {
    credentialID,
    issuerID: issuer.ID,
    issuer: account.address,
    subject: recipient,
    transactionHash: response.data?.hash ?? "",
    height: response.data?.height ?? "",
  };
}

export async function submitOfficialAttestation(
  credentialID: string,
  statement: string,
  issuedAt: number,
  expiresAt: number
) {
  const targetCredential = credentialID.trim();
  const attestationStatement = statement.trim();

  if (!targetCredential || !attestationStatement) {
    throw new Error("Credential ID and statement are required.");
  }

  if (!issuedAt || (expiresAt > 0 && expiresAt <= issuedAt)) {
    throw new Error("Please provide valid issuance and expiry dates.");
  }

  const { wallet, account } = await getWalletContext();
  const state = await getVerityState();

  const issuer = state.issuers.find(
    (item) => item.Account === account.address && item.Active
  );

  if (!issuer) {
    throw new Error("Your connected wallet is not an active approved issuer.");
  }

  const attestationID = `verity-attestation-${crypto.randomUUID()}`;

  const response = await wallet.DoContract({
    messages: [{
      type: "/vm.m_call",
      value: {
        caller: account.address,
        send: "",
        pkg_path: VERITY_REALM,
        func: "SubmitOfficialAttestation",
        args: [
          attestationID,
          targetCredential,
          attestationStatement,

          String(issuedAt),
          String(expiresAt),
        ],
      },
    }],
    memo: "Verity official attestation",
    isNotification: true,
  });

  if (response.code !== 0 || response.status !== "success") {
    throw new Error(response.message || "Official attestation failed.");
  }

  return {
    attestationID,
    credentialID: targetCredential,
    issuerID: issuer.ID,
    attester: account.address,
    transactionHash: response.data?.hash ?? "",
    height: response.data?.height ?? "",
  };
}

export async function submitPeerAttestation(
  credentialID: string,
  statement: string
) {
  const targetCredential = credentialID.trim();
  const attestationStatement = statement.trim();

  if (!targetCredential || !attestationStatement) {
    throw new Error("Credential and statement are required.");
  }

  const { wallet, account } = await getWalletContext();
  const attestationID = `verity-attestation-${crypto.randomUUID()}`;
  const issuedAt = Math.floor(Date.now() / 1000);

  const response = await wallet.DoContract({
    messages: [{
      type: "/vm.m_call",
      value: {
        caller: account.address,
        send: "",
        pkg_path: VERITY_REALM,
        func: "SubmitPeerAttestation",
        args: [
          attestationID,
          targetCredential,
          attestationStatement,
          String(issuedAt),
          "0",
        ],
      },
    }],
    memo: "Verity peer attestation",
    isNotification: true,
  });

  if (response.code !== 0 || response.status !== "success") {
    throw new Error(response.message || "Peer attestation failed.");
  }

  return {
    attestationID,
    transactionHash: response.data?.hash ?? "",
    height: response.data?.height ?? "",
  };
}

export async function revokeAttestation(attestationID: string) {
  const { wallet, account } = await getWalletContext();

  const response = await wallet.DoContract({
    messages: [{
      type: "/vm.m_call",
      value: {
        caller: account.address,
        send: "",
        pkg_path: VERITY_REALM,
        func: "RevokeAttestation",
        args: [attestationID],
      },
    }],
    memo: "Verity attestation revocation",
    isNotification: true,
  });

  if (response.code !== 0 || response.status !== "success") {
    throw new Error(response.message || "Attestation revocation failed.");
  }

  return {
    transactionHash: response.data?.hash ?? "",
    height: response.data?.height ?? "",
  };
}

export async function submitIssuerApplication(
  organization: string,
  description: string
) {
  if (!organization.trim() || !description.trim()) {
    throw new Error("Organization and description are required.");
  }

  const { wallet, account } = await getWalletContext();
  const applicationID = `verity-${crypto.randomUUID()}`;

  const response = await wallet.DoContract({
    messages: [{
      type: "/vm.m_call",
      value: {
        caller: account.address,
        send: "",
        pkg_path: VERITY_REALM,
        func: "SubmitIssuerApplication",
        args: [
          applicationID,
          organization.trim(),
          description.trim(),
        ],
      },
    }],
    memo: "Verity issuer application",
    isNotification: true,
  });

  if (response.code !== 0 || response.status !== "success") {
    throw new Error(
      response.message || "Issuer application transaction failed."
    );
  }

  return {
    applicationID,
    applicant: account.address,
    transactionHash: response.data?.hash ?? "",
    height: response.data?.height ?? "",
  };
}

export async function reviewIssuerApplication(
  applicationID: string,
  action: "approve" | "reject",
  issuerID?: string
) {
  const { wallet, account } = await getWalletContext();

  const state = await getVerityState();

  if (account.address !== state.admin) {
    throw new Error("Only the Verity administrator can review applications.");
  }

  if (action === "approve" && !issuerID?.trim()) {
    throw new Error("An issuer ID is required for approval.");
  }

  const response = await wallet.DoContract({
    messages: [{
      type: "/vm.m_call",
      value: {
        caller: account.address,
        send: "",
        pkg_path: VERITY_REALM,
        func: action === "approve"
          ? "ApproveIssuerApplication"
          : "RejectIssuerApplication",
        args: action === "approve"
          ? [applicationID, issuerID!.trim()]
          : [applicationID],
      },
    }],
    memo: `Verity issuer application ${action}`,
    isNotification: true,
  });

  if (response.code !== 0 || response.status !== "success") {
    throw new Error(response.message || "Application review failed.");
  }

  return {
    transactionHash: response.data?.hash ?? "",
    height: response.data?.height ?? "",
  };
}

export interface TrustPolicy {
  ID: string;
  Name: string;
  MinOfficial: number;
  MinPeer: number;
  RequireOfficial: boolean;
  AllowPeer: boolean;
  RequireUnexpired: boolean;
}

export async function createTrustPolicy(
  id: string,
  name: string,
  minOfficial: number,
  minPeer: number,
  allowPeer: boolean
) {
  const policyID = id.trim();
  const policyName = name.trim();

  if (!policyID || !policyName) {
    throw new Error("Policy ID and name are required.");
  }

  if (
    minOfficial < 0 ||
    minPeer < 0 ||
    !Number.isInteger(minOfficial) ||
    !Number.isInteger(minPeer) ||
    (!allowPeer && minPeer > 0)
  ) {
    throw new Error("Please provide valid policy requirements.");
  }

  const { wallet, account } = await getWalletContext();
  const state = await getVerityState();

  if (account.address !== state.admin) {
    throw new Error("Only the Verity administrator can create policies.");
  }

  const response = await wallet.DoContract({
    messages: [{
      type: "/vm.m_call",
      value: {
        caller: account.address,
        send: "",
        pkg_path: VERITY_REALM,
        func: "CreatePolicy",
        args: [
          policyID,
          policyName,
          String(minOfficial),
          String(minPeer),
          String(allowPeer),
        ],
      },
    }],
    memo: "Verity trust policy creation",
    isNotification: true,
  });

  if (response.code !== 0 || response.status !== "success") {
    throw new Error(response.message || "Policy creation failed.");
  }

  return {
    policyID,
    transactionHash: response.data?.hash ?? "",
    height: response.data?.height ?? "",
  };
}

export async function evaluateCredentialTrust(
  subject: string,
  credentialID: string,
  policyID: string,
  now = Math.floor(Date.now() / 1000)
) {
  const targetSubject = subject.trim();
  const targetCredential = credentialID.trim();
  const targetPolicy = policyID.trim();

  if (!targetSubject || !targetCredential || !targetPolicy) {
    throw new Error("Subject, credential, and policy are required.");
  }

  if (!Number.isSafeInteger(now) || now < 0) {
    throw new Error("Invalid evaluation timestamp.");
  }

  const expression =
    `${VERITY_REALM}.EvaluateTrust(` +
    `${JSON.stringify(targetSubject)}, ` +
    `${JSON.stringify(targetCredential)}, ` +
    `${JSON.stringify(targetPolicy)}, ` +
    `${now})`;

  const response = await queryGno("vm/qeval_json", expression);
  const results = Array.isArray(response)
    ? response
    : response?.results;

  if (!Array.isArray(results) || results.length !== 1) {
    throw new Error("Unexpected trust evaluation response.");
  }

  const typed = results[0] as GnoValue & {
    T?: { value?: string };
  };

  if (typed.T?.value !== "4") {
    throw new Error("Trust evaluation did not return a Gno boolean.");
  }

  const accepted =
    typeof typed.N === "string" &&
    Uint8Array.from(atob(typed.N), char => char.charCodeAt(0))
      .some(byte => byte !== 0);

  return { accepted };
}
