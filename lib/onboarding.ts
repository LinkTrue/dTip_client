import { getAddress, isAddress, ZeroAddress, Interface } from "ethers";
import { z } from "zod";

export const PROFILE_NETWORK = {
  chainId: 43114,
  name: "Avalanche C-Chain",
  symbol: "AVAX",
  rpcUrl: "https://api.avax.network/ext/bc/C/rpc",
  explorerUrl: "https://snowtrace.io",
  chainIdHex: "0xa86a",
} as const;

// Avalanche deployment recorded in commit 7602e38; never substitute an address from another chain.
export const PROFILE_CONTRACT_ADDRESS = "0x8faC1b937a41cE91E51569451afBFbD5998c1CEC";
export const RECEIVING_NETWORKS = [
  { id: 56, name: "BNB Smart Chain", icon: "/icons/chains/bnb.svg" },
  { id: 1, name: "Ethereum", icon: "/icons/chains/eth.svg" },
  { id: 137, name: "Polygon", icon: "/icons/chains/matic.svg" },
  { id: 42161, name: "Arbitrum One", icon: "/icons/chains/arb.svg" },
  { id: 10, name: "Optimism", icon: "/icons/chains/op.svg" },
  { id: 43114, name: "Avalanche C-Chain", icon: "/icons/chains/avax.svg" },
  { id: 1868, name: "Soneium", icon: "/icons/chains/soneium.svg" },
] as const;

export const profileSchema = z.object({
  username: z.string().max(30),
  avatar: z.string().max(2048),
  web2Items: z.array(z.object({ iconUrl: z.string().max(256), fullURL: z.string().max(2048) })).max(50),
  web3Items: z.array(z.object({ icon: z.string().max(256), walletAddress: z.string().max(256) })).max(50),
});
export type ProfileDraft = z.infer<typeof profileSchema>;
export type Web2Item = ProfileDraft["web2Items"][number];
export type Web3Item = ProfileDraft["web3Items"][number] & { chainName?: string; chainId?: string; explorerAddress?: string };
export const EMPTY_PROFILE: ProfileDraft = { username: "", avatar: "", web2Items: [], web3Items: [] };
export const DRAFT_KEY = "dtip:draft:v1";
export const PENDING_KEY = "dtip:pending-registration:v1";
export const pendingSchema = z.object({
  hash: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
  owner: z.string().refine(isAddress),
  username: z.string().regex(/^[a-z]{3,30}$/),
  chainId: z.literal(PROFILE_NETWORK.chainId),
});
export type PendingRegistration = z.infer<typeof pendingSchema>;

export function validateUsername(username: string): string | null {
  return /^[a-z]{3,30}$/.test(username) ? null : "Use 3–30 lowercase letters (a–z), without spaces";
}

export function normalizeLink(input: string): string {
  const value = input.trim();
  if (!value || value.length > 2048) throw new Error("Enter a link of up to 2,048 characters");
  if (/^mailto:/i.test(value)) {
    const email = value.slice(7);
    if (!/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(email)) throw new Error("Enter a complete email address after mailto:");
    return `mailto:${email}`;
  }
  let url: URL;
  try { url = new URL(value); } catch { throw new Error("Enter a complete link beginning with https:// or http://"); }
  if (!["https:", "http:"].includes(url.protocol) || !url.hostname || url.username || url.password) {
    throw new Error("Use an http:// or https:// link without embedded credentials");
  }
  return url.href;
}

export function safeLink(input: string): string | null {
  try { return normalizeLink(input); } catch { return null; }
}

export function getNetworkName(icon: string): string {
  return RECEIVING_NETWORKS.find(network => network.icon === icon)?.name ?? "Unsupported network";
}

export function normalizeReceivingAddress(icon: string, input: string): string {
  if (!RECEIVING_NETWORKS.some(network => network.icon === icon)) throw new Error("Choose a supported receiving network");
  const value = input.trim();
  if (!isAddress(value) || getAddress(value) === ZeroAddress) throw new Error("Enter a valid, nonzero EVM wallet address for this network");
  return getAddress(value);
}

export function validateProfile(profile: ProfileDraft): string | null {
  if (!profileSchema.safeParse(profile).success) return "This draft is invalid or exceeds the supported size";
  const usernameError = validateUsername(profile.username);
  if (usernameError) return usernameError;
  if (!profile.web3Items.length) return "Add at least one receiving wallet";
  const networks = new Set<string>();
  try {
    for (const item of profile.web2Items) {
      if (!/^\/icons\/social\/[^/]+\.svg$/.test(item.iconUrl) && !/^\/icons\/[^/]+\/[^/]+\.svg$/.test(item.iconUrl)) {
        return "Choose an icon for each payment or social link";
      }
      normalizeLink(item.fullURL);
    }
    for (const item of profile.web3Items) {
      normalizeReceivingAddress(item.icon, item.walletAddress);
      if (networks.has(item.icon)) return "Use one receiving address per network";
      networks.add(item.icon);
    }
  } catch (error) { return error instanceof Error ? error.message : "Check your profile details"; }
  return null;
}

export function profileEntries(profile: ProfileDraft): { keys: string[]; values: string[] } {
  const error = validateProfile(profile);
  if (error) throw new Error(error);
  const pairs = [
    ...profile.web2Items.map(item => [item.iconUrl, normalizeLink(item.fullURL)]),
    ...profile.web3Items.map(item => [item.icon, normalizeReceivingAddress(item.icon, item.walletAddress)]),
  ];
  if (new Set(pairs.map(([key]) => key)).size !== pairs.length) throw new Error("Use one link per service and one wallet per network");
  return { keys: pairs.map(([key]) => key), values: pairs.map(([, value]) => value) };
}

export function walletError(error: unknown): string {
  const value = error as { code?: string | number; reason?: string; message?: string; info?: { error?: { code?: number } } };
  if (value?.code === 4001 || value?.code === "ACTION_REJECTED" || value?.info?.error?.code === 4001) {
    return "Request cancelled. Nothing was published; your draft is still here.";
  }
  if (value?.code === "INSUFFICIENT_FUNDS") return "Not enough AVAX to cover the network fee. Your draft is still here.";
  if (["NETWORK_ERROR", "SERVER_ERROR", "TIMEOUT", "BAD_DATA"].includes(String(value?.code))) return "Could not reach Avalanche C-Chain. Try again; your draft is still here.";
  return value?.reason || value?.message || "The request failed. Please try again; your draft is still here.";
}

export function parseProfileData(result: readonly string[]): ProfileDraft {
  const profile: ProfileDraft = { ...EMPTY_PROFILE, web2Items: [], web3Items: [], username: result.at(-1) ?? "" };
  for (let index = 0; index + 1 < result.length - 1; index += 2) {
    const [key, value] = [result[index], result[index + 1]];
    if (safeLink(value)) profile.web2Items.push({ iconUrl: key, fullURL: value });
    else if (isAddress(value) && getAddress(value) !== ZeroAddress) profile.web3Items.push({ icon: key, walletAddress: value });
  }
  return profile;
}

const registrationInterface = new Interface(["function registerUserProfile(string username, string[] keys, string[] values)"]);
export function isRegistrationTransaction(transaction: { from: string; to: string | null; data: string }, pending: PendingRegistration, contractAddress: string): boolean {
  try {
    if (pending.chainId !== PROFILE_NETWORK.chainId) return false;
    if (!isAddress(contractAddress) || !transaction.to || getAddress(transaction.to) !== getAddress(contractAddress) || getAddress(transaction.from) !== getAddress(pending.owner)) return false;
    return registrationInterface.decodeFunctionData("registerUserProfile", transaction.data)[0] === pending.username;
  } catch { return false; }
}
