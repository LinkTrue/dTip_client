"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SmartContractService, type BlockchainServiceInterface } from "@/lib/SmartContractService";
import { PROFILE_NETWORK, PROFILE_CONTRACT_ADDRESS, walletError } from "@/lib/onboarding";
import { useBlockchain } from "./BlockchainProvider";

type ContractState = { service: BlockchainServiceInterface | null; isLoading: boolean; error: string | null; retry: () => void };
const SmartContractContext = createContext<ContractState | undefined>(undefined);
export function SmartContractProvider({ children }: { children: ReactNode }) {
  const { signer, provider } = useBlockchain();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ runner: typeof provider | typeof signer; service: BlockchainServiceInterface | null; error: string | null }>({ runner: null, service: null, error: null });
  const runner = signer ?? provider;
  useEffect(() => {
    let cancelled = false;
    setState({ runner, service: null, error: null });
    (async () => {
      const service = SmartContractService(runner, PROFILE_NETWORK.chainId);
      if (await provider.getCode(PROFILE_CONTRACT_ADDRESS) === "0x") throw new Error("The Avalanche profile contract is unavailable. Try again later.");
      if (!cancelled) setState({ runner, service, error: null });
    })().catch(error => { if (!cancelled) setState({ runner, service: null, error: walletError(error) }); });
    return () => { cancelled = true; };
  }, [runner, provider, attempt]);
  const current = state.runner === runner;
  return <SmartContractContext.Provider value={{
    service: current ? state.service : null,
    isLoading: !current || (!state.service && !state.error),
    error: current ? state.error : null,
    retry: () => setAttempt(value => value + 1),
  }}>{children}</SmartContractContext.Provider>;
}
export function useSmartContract() {
  const context = useContext(SmartContractContext);
  if (!context) throw new Error("useSmartContract must be used within SmartContractProvider");
  return context;
}
