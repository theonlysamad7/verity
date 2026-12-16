const requestedNetwork =
  process.env.NEXT_PUBLIC_VERITY_NETWORK ?? "testnet";

if (requestedNetwork !== "testnet" && requestedNetwork !== "mainnet") {
  throw new Error(
    `Invalid NEXT_PUBLIC_VERITY_NETWORK value: ${requestedNetwork}`
  );
}

export const VERITY_NETWORK = requestedNetwork;

export const VERITY_NETWORK_LABEL =
  requestedNetwork === "mainnet" ? "Gno Mainnet" : "Gno Onyx Testnet";

export const VERITY_CHAIN_ID =
  requestedNetwork === "mainnet" ? "gnoland-1" : "onyx-1";

export const VERITY_RPC =
  requestedNetwork === "mainnet"
    ? "https://rpc.gno.land:443/"
    : "https://onyx.rpc.onbloc.xyz";

export const VERITY_REALM =
  "gno.land/r/g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn/verity/v3";
