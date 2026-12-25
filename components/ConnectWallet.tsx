"use client";
import { useBlockchain } from "@/context/BlockchainProvider";
import { Button } from "@/components/ui/button";
import styles from "@/app/start/start.module.css";
export default function ConnectWallet() {
  const { handleConnectWallet, handleDisconnectWallet, isConnected, isConnecting, signer, connectionError } = useBlockchain();
  return <div className={styles.wallet}>
    {isConnected ? <>
      <span>Owner wallet · Avalanche C-Chain</span>
      <span className={styles.address}>{signer?.address}</span>
      <Button className={styles.quiet} onClick={handleDisconnectWallet}>Disconnect wallet</Button>
    </> : <>
      <Button className={styles.secondary} disabled={isConnecting} onClick={() => handleConnectWallet()}>
        {isConnecting ? "Check your wallet…" : "Connect wallet"}
      </Button>
      <span className={styles.help}>Avalanche C-Chain mainnet · AVAX fees</span>
    </>}
    {connectionError && <p role="alert" className={styles.error}>{connectionError}</p>}
  </div>;
}
