"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { BrowserProvider, JsonRpcProvider, getAddress, type Eip1193Provider, type JsonRpcSigner, type Provider } from "ethers";
import { PROFILE_NETWORK, walletError } from "@/lib/onboarding";

type WalletProvider = Eip1193Provider & {
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};
interface BlockchainContextType {
  isConnected: boolean;
  isConnecting: boolean;
  networkName: string;
  chainId: number;
  signer: JsonRpcSigner | null;
  provider: Provider;
  connectionError: string | null;
  handleConnectWallet: (usingMetamask?: boolean) => Promise<boolean>;
  handleDisconnectWallet: () => void;
}
const BlockchainContext = createContext<BlockchainContextType | undefined>(undefined);

export function BlockchainProvider({ children }: { children: ReactNode }) {
  const [readProvider] = useState(() => new JsonRpcProvider(PROFILE_NETWORK.rpcUrl, PROFILE_NETWORK.chainId, { staticNetwork: true }));
  const [injectedProvider, setInjectedProvider] = useState<WalletProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const connecting = useRef(false);
  const generation = useRef(0);
  const handleDisconnectWallet = useCallback(() => {
    generation.current += 1;
    setSigner(null);
    setInjectedProvider(null);
    setConnectionError(null);
  }, []);

  useEffect(() => {
    const injected = injectedProvider;
    const changed = () => {
      if (connecting.current) return;
      generation.current += 1;
      setSigner(null);
      setConnectionError("Your wallet account or network changed. Reconnect to verify it; your draft is kept.");
    };
    injected?.on?.("accountsChanged", changed);
    injected?.on?.("chainChanged", changed);
    injected?.on?.("disconnect", changed);
    return () => {
      injected?.removeListener?.("accountsChanged", changed);
      injected?.removeListener?.("chainChanged", changed);
      injected?.removeListener?.("disconnect", changed);
    };
  }, [injectedProvider]);

  const handleConnectWallet = useCallback(async (usingMetamask = true) => {
    if (!usingMetamask) return true; // Public profile reads use the independent read provider.
    if (connecting.current) return false;
    connecting.current = true;
    setIsConnecting(true);
    setConnectionError(null);
    setSigner(null);
    const request = ++generation.current;
    try {
      const injected = (window as Window & { ethereum?: WalletProvider }).ethereum;
      if (!injected) throw new Error("Open dTip in your wallet’s browser or install an Ethereum-compatible browser wallet such as MetaMask");
      setInjectedProvider(injected);
      await injected.request({ method: "eth_requestAccounts" });
      if (Number(await injected.request({ method: "eth_chainId" })) !== PROFILE_NETWORK.chainId) {
        try {
          await injected.request({ method: "wallet_switchEthereumChain", params: [{ chainId: PROFILE_NETWORK.chainIdHex }] });
        } catch (error) {
          if ((error as { code?: number }).code !== 4902) throw error;
          await injected.request({ method: "wallet_addEthereumChain", params: [{
            chainId: PROFILE_NETWORK.chainIdHex, chainName: PROFILE_NETWORK.name,
            nativeCurrency: { name: "Avalanche", symbol: PROFILE_NETWORK.symbol, decimals: 18 },
            rpcUrls: [PROFILE_NETWORK.rpcUrl], blockExplorerUrls: [PROFILE_NETWORK.explorerUrl],
          }] });
          await injected.request({ method: "wallet_switchEthereumChain", params: [{ chainId: PROFILE_NETWORK.chainIdHex }] });
        }
      }
      const browserProvider = new BrowserProvider(injected);
      const nextSigner = await browserProvider.getSigner();
      const chain = Number(await injected.request({ method: "eth_chainId" }));
      const accounts = await injected.request({ method: "eth_accounts" }) as string[];
      if (chain !== PROFILE_NETWORK.chainId) throw new Error("Switch your wallet to Avalanche C-Chain mainnet to continue");
      if (!accounts[0] || getAddress(accounts[0]) !== getAddress(nextSigner.address)) throw new Error("Your wallet changed during connection. Please reconnect.");
      if (request !== generation.current) return false;
      setSigner(nextSigner);
      return true;
    } catch (error) {
      if (request === generation.current) setConnectionError(walletError(error));
      return false;
    } finally {
      connecting.current = false;
      setIsConnecting(false);
    }
  }, []);

  return <BlockchainContext.Provider value={{
    signer, provider: readProvider,
    chainId: signer ? PROFILE_NETWORK.chainId : 0, networkName: signer ? PROFILE_NETWORK.name : "",
    isConnected: !!signer, isConnecting, connectionError,
    handleConnectWallet, handleDisconnectWallet,
  }}>{children}</BlockchainContext.Provider>;
}
export function useBlockchain() {
  const context = useContext(BlockchainContext);
  if (!context) throw new Error("useBlockchain must be used within BlockchainProvider");
  return context;
}
