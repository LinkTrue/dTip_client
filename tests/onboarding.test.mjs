import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { Interface } from "ethers";
import {
  PROFILE_NETWORK, PROFILE_CONTRACT_ADDRESS, EMPTY_PROFILE, RECEIVING_NETWORKS, validateUsername, normalizeLink, safeLink,
  normalizeReceivingAddress, validateProfile, profileEntries, parseProfileData,
  profileSchema, pendingSchema, isRegistrationTransaction, walletError,
} from "../lib/onboarding.ts";
const owner = "0x1111111111111111111111111111111111111111";
const other = "0x2222222222222222222222222222222222222222";
const icon = "/icons/chains/bnb.svg";
const valid = () => ({ ...EMPTY_PROFILE, username: "creator", web2Items: [{ iconUrl: "/icons/social/email.svg", fullURL: "mailto:creator@example.com" }], web3Items: [{ icon, walletAddress: owner }] });

test("username rules reject spaces, punctuation, uppercase, and invalid lengths", () => {
  assert.equal(validateUsername("creator"), null);
  for (const value of ["", "ab", "a b", "Creator", "user1", "a".repeat(31)]) assert.ok(validateUsername(value));
});
test("links normalize safe URLs and reject unsupported protocols and incomplete email", () => {
  assert.equal(normalizeLink(" https://example.com "), "https://example.com/");
  assert.equal(normalizeLink("mailto:creator@example.com"), "mailto:creator@example.com");
  for (const value of ["", "example.com", "javascript:void(0)", "data:text/plain,test", "https://user:pass@example.com", "mailto:", "mailto:bad", "mailto:a@b.com?subject=x"]) {
    assert.throws(() => normalizeLink(value)); assert.equal(safeLink(value), null);
  }
});
test("receiving networks are explicit EVM networks with real local icons", () => {
  assert.equal(PROFILE_NETWORK.chainId, 43114); assert.equal(PROFILE_NETWORK.symbol, "AVAX");
  assert.equal(PROFILE_NETWORK.chainIdHex, "0xa86a");
  assert.equal(PROFILE_CONTRACT_ADDRESS, "0x8faC1b937a41cE91E51569451afBFbD5998c1CEC");
  assert.equal(new Set(RECEIVING_NETWORKS.map(network => network.id)).size, RECEIVING_NETWORKS.length);
  for (const network of RECEIVING_NETWORKS) assert.ok(existsSync(new URL(`../public${network.icon}`, import.meta.url)));
  assert.equal(normalizeReceivingAddress(icon, ` ${owner} `), owner);
  for (const address of ["", "0x1234", "0x0000000000000000000000000000000000000000"]) assert.throws(() => normalizeReceivingAddress(icon, address));
  assert.throws(() => normalizeReceivingAddress("/icons/chains/sol.svg", owner));
});
test("registration keys and values stay paired and round-trip all accepted destinations", () => {
  const profile = valid();
  assert.equal(validateProfile(profile), null);
  const { keys, values } = profileEntries(profile);
  assert.deepEqual(parseProfileData([...keys.flatMap((key, index) => [key, values[index]]), profile.username]), profile);
  assert.deepEqual(parseProfileData([]), EMPTY_PROFILE);
  assert.equal(parseProfileData(["/icons/social/email.svg", "javascript:void(0)", "creator"]).web2Items.length, 0);
});
test("duplicates, missing destinations, unknown networks, unsafe links, and oversized drafts cannot publish", () => {
  const profile = valid();
  for (const invalid of [
    { ...profile, web3Items: [] },
    { ...profile, web3Items: [...profile.web3Items, { icon, walletAddress: other }] },
    { ...profile, web2Items: [...profile.web2Items, ...profile.web2Items] },
    { ...profile, web2Items: [{ iconUrl: "/icons/social/email.svg", fullURL: "mailto:" }] },
    { ...profile, web3Items: [{ icon: "/icons/chains/usdt.svg", walletAddress: owner }] },
    { ...profile, web2Items: Array(51).fill(profile.web2Items[0]) },
  ]) assert.throws(() => profileEntries(invalid));
});
test("persisted browser data and transaction references are treated as untrusted", () => {
  assert.equal(profileSchema.safeParse(valid()).success, true);
  assert.equal(profileSchema.safeParse({ username: 42 }).success, false);
  assert.equal(pendingSchema.safeParse({ hash: "0x" + "a".repeat(64), owner, username: "creator", chainId: 43114 }).success, true);
  for (const record of [{ hash: "bad", owner, username: "creator", chainId: 43114 }, { hash: "0x" + "a".repeat(64), owner, username: "creator", chainId: 1946 }, { hash: "0x" + "a".repeat(64), owner, username: "creator", chainId: 56 }]) {
    assert.equal(pendingSchema.safeParse(record).success, false);
  }
});
test("a pending transaction can only confirm the expected owner, contract, method, and username", () => {
  const abi = new Interface(["function registerUserProfile(string username,string[] keys,string[] values)"]);
  const pending = { hash: "0x" + "a".repeat(64), owner, username: "creator", chainId: 43114 };
  const tx = { from: owner, to: other, data: abi.encodeFunctionData("registerUserProfile", ["creator", [icon], [owner]]) };
  assert.equal(isRegistrationTransaction(tx, pending, other), true);
  assert.equal(isRegistrationTransaction(tx, { ...pending, chainId: 56 }, other), false);
  for (const invalid of [{ ...tx, from: other }, { ...tx, to: owner }, { ...tx, data: "0x" }, { ...tx, data: abi.encodeFunctionData("registerUserProfile", ["someoneelse", [], []]) }]) {
    assert.equal(isRegistrationTransaction(invalid, pending, other), false);
  }
});
test("wallet cancellation preserves an actionable, non-pressuring message", () => {
  assert.match(walletError({ code: "ACTION_REJECTED" }), /cancelled.*draft is still here/i);
  assert.match(walletError({ code: 4001 }), /cancelled/i);
});
