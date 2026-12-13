export type Credential = {
  id: string;
  title: string;
  description: string;
  evidenceURI: string;
  evidenceHash: string;
  status: "draft";
  createdAt: string;
};

const STORAGE_KEY = "verity.credentials";

export function getCredentials(): Credential[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as Credential[]) : [];
  } catch {
    return [];
  }
}

export function saveCredential(
  credential: Omit<Credential, "status" | "createdAt">,
): Credential {
  const record: Credential = {
    ...credential,
    status: "draft",
    createdAt: new Date().toISOString(),
  };

  const credentials = getCredentials();
  credentials.unshift(record);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));

  return record;
}

export function getCredential(id: string): Credential | undefined {
  return getCredentials().find((credential) => credential.id === id);
}

export function deleteCredential(id: string): void {
  const credentials = getCredentials().filter(
    (credential) => credential.id !== id,
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));
}
