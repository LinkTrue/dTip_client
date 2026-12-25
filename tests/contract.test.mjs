import assert from "node:assert/strict";
import { test } from "node:test";
import { registerHooks } from "node:module";
import { JsonRpcSigner } from "ethers";
// Node's native TS runner requires file extensions; Next resolves these imports itself.
registerHooks({ resolve(specifier, context, next) {
  if (specifier === "./onboarding" && context.parentURL?.endsWith("/lib/SmartContractService.ts")) return next(new URL("./onboarding.ts", context.parentURL).href, context);
  return next(specifier, context);
} });
const { SmartContractService } = await import("../lib/SmartContractService.ts");
const { PROFILE_CONTRACT_ADDRESS } = await import("../lib/onboarding.ts");
const owner = "0x1111111111111111111111111111111111111111";
const args = ["creator", ["/icons/chains/bnb.svg"], [owner]];
function fixture({ chain = 43114, account = owner, balance = 1000000n, bytecode = "0x6000", receipt = { status: 1 }, rejection, wait } = {}) {
  let sent = 0;
  const provider = {
    send: async method => method === "eth_chainId" ? `0x${chain.toString(16)}` : [account],
    getCode: async () => bytecode,
    getBalance: async () => balance,
    getTransactionReceipt: async () => {
      const resolved = wait ? await wait() : receipt;
      return resolved == null ? null : { ...resolved, logs: [], hash: "0x" + "a".repeat(64), from: owner, to: PROFILE_CONTRACT_ADDRESS,
        blockNumber: 1, blockHash: "0x" + "b".repeat(64), index: 0, gasUsed: 1n, cumulativeGasUsed: 1n, gasPrice: 1n, type: 0 };
    },
    getFeeData: async () => ({ gasPrice: 1n, maxFeePerGas: null }),
  };
  const signer = new JsonRpcSigner(provider, owner);
  signer.estimateGas = async () => 100000n;
  signer.sendTransaction = async transaction => {
    assert.equal(transaction.chainId, 43114n);
    sent += 1;
    if (rejection) throw rejection;
    return { ...transaction, hash: "0x" + "a".repeat(64), wait: wait ?? (async () => receipt) };
  };
  return { service: SmartContractService(signer, 43114), sent: () => sent };
}
test("contract construction rejects other chains and read-only runners cannot write", async () => {
  assert.throws(() => SmartContractService({}, 1946), /Avalanche C-Chain/);
  await assert.rejects(SmartContractService({}, 43114).write("registerUserProfile", args), /Connect your wallet/);
});
test("fee estimates retain exact native units and include the displayed headroom", async () => {
  const { service } = fixture();
  assert.deepEqual(await service.estimateWrite("registerUserProfile", args), { fee: 120000n, balance: 1000000n });
});
test("changed account, wrong chain, missing contract, or insufficient funds never sends", async () => {
  for (const options of [{ chain: 1 }, { chain: 56 }, { chain: 1946 }, { account: "0x3333333333333333333333333333333333333333" }, { bytecode: "0x" }, { balance: 1n }]) {
    const fixtureResult = fixture(options);
    await assert.rejects(fixtureResult.service.write("registerUserProfile", args));
    assert.equal(fixtureResult.sent(), 0);
  }
});
test("submission is reported before waiting and success requires a successful receipt", async () => {
  const events = [];
  const { service } = fixture({ wait: async () => { events.push("confirmed"); return { status: 1 }; } });
  await service.write("registerUserProfile", args, () => events.push("submitted"));
  assert.deepEqual(events, ["submitted", "confirmed"]);
  await assert.rejects(fixture({ receipt: { status: 0 } }).service.write("registerUserProfile", args), /reverted|did not confirm/);
});
test("wallet rejection is surfaced and the in-flight lock is released", async () => {
  const result = fixture({ rejection: Object.assign(new Error("cancelled"), { code: "ACTION_REJECTED" }) });
  await assert.rejects(result.service.write("registerUserProfile", args), /cancelled/);
  await assert.rejects(result.service.write("registerUserProfile", args), /cancelled/);
  assert.equal(result.sent(), 2);
});
test("a concurrent publish cannot broadcast a second transaction", async () => {
  let finish;
  const waiting = new Promise(resolve => { finish = resolve; });
  const result = fixture({ wait: () => waiting });
  const first = result.service.write("registerUserProfile", args);
  await assert.rejects(result.service.write("registerUserProfile", args), /already in progress/);
  finish({ status: 1 }); await first;
  assert.equal(result.sent(), 1);
});
test("repricing follows the replacement hash, while cancellation cannot report success", async () => {
  const replacementHash = "0x" + "b".repeat(64);
  const makeReplacement = cancelled => {
    const result = fixture({ wait: async () => {
      throw { code: "TRANSACTION_REPLACED", cancelled, replacement: {
        hash: replacementHash,
        to: PROFILE_CONTRACT_ADDRESS,
        data: cancelled ? "0x" : encoded,
      }, receipt: { status: 1 } };
    } });
    return result;
  };
  const { Interface } = await import("ethers");
  const abi = new Interface(["function registerUserProfile(string,string[],string[])"]);
  const encoded = abi.encodeFunctionData("registerUserProfile", args);
  const hashes = [];
  const receipt = await makeReplacement(false).service.write("registerUserProfile", args, hash => hashes.push(hash));
  assert.equal(receipt.status, 1);
  assert.equal(hashes.at(-1), replacementHash);
  const cancelledHashes = [];
  await assert.rejects(makeReplacement(true).service.write("registerUserProfile", args, hash => cancelledHashes.push(hash)), /cancelled or replaced/);
  assert.equal(cancelledHashes.at(-1), replacementHash);
});
test("deployed Avalanche missing-profile responses are empty results; RPC errors are not", async () => {
  for (const [method, value, reason] of [["getProfile(string)", "unregistered", "Username does not exist"], ["getProfile(address)", owner, "Address does not exist"]]) {
    const service = SmartContractService({ call: async () => { throw Object.assign(new Error(reason), { reason }); } }, 43114);
    assert.deepEqual(await service.read(method, [value]), []);
  }
  const unavailable = SmartContractService({ call: async () => { throw new Error("RPC unavailable"); } }, 43114);
  await assert.rejects(unavailable.read("getProfile(address)", [owner]), /RPC unavailable/);
});
