import { useCallback } from "react";
import { useSmartContract } from "@/context/SmartContractContext";
import type { TransactionReceipt } from "ethers";

export function useContractMethods() {
  const { service, isLoading, error, retry } = useSmartContract();
  const requireService = useCallback(() => {
    if (!service) throw new Error(error ?? "Profile connection is not ready. Please try again.");
    return service;
  }, [service, error]);
  const getProfile = useCallback(async (method: string, value: string): Promise<string[] | null> => {
    const profile = await requireService().read(method, [value]);
    return profile.length ? profile : null;
  }, [requireService]);
  const getProfileByUsername = useCallback((username: string) => getProfile("getProfile(string)", username), [getProfile]);
  const getProfileByWallet = useCallback((address: string) => getProfile("getProfile(address)", address), [getProfile]);
  const isUsernameAvailable = useCallback(async (username: string) => (await getProfileByUsername(username)) === null, [getProfileByUsername]);
  const estimatePublish = useCallback((username: string, keys: string[], values: string[]) =>
    requireService().estimateWrite("registerUserProfile", [username, keys, values]), [requireService]);
  const publish = useCallback((username: string, keys: string[], values: string[], onSubmitted?: (hash: string) => void): Promise<TransactionReceipt> =>
    requireService().write("registerUserProfile", [username, keys, values], onSubmitted), [requireService]);
  return { isSmartContractInitialized: !!service, isInitializing: isLoading, contractError: error, retryContract: retry,
    getProfileByUsername, getProfileByWallet, isUsernameAvailable, estimatePublish, publish };
}
