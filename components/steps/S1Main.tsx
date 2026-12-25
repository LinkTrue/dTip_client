"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSteps } from "@/context/StepsContext";
import { useGlobalState } from "@/context/GlobalStateContext";
import { useBlockchain } from "@/context/BlockchainProvider";
import { useContractMethods } from "@/hooks/useContractMethods";
import { parseProfileData, walletError } from "@/lib/onboarding";
import { Button } from "@/components/ui/button";
import { InfoTip } from "@/components/ui/info";
import styles from "@/app/start/start.module.css";
export default function S1Main() {
  const { nextStep } = useSteps();
  const { userProfile } = useGlobalState();
  const { signer } = useBlockchain();
  const { getProfileByWallet, isSmartContractInitialized, contractError } = useContractMethods();
  const [lookup, setLookup] = useState<{ owner: string; username?: string; error?: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    if (!signer || !isSmartContractInitialized) return;
    const owner = signer.address;
    setLookup(null);
    getProfileByWallet(owner).then(result => {
      if (!cancelled) setLookup({ owner, username: result ? parseProfileData(result).username : "" });
    }).catch(error => { if (!cancelled) setLookup({ owner, error: walletError(error) }); });
    return () => { cancelled = true; };
  }, [signer, getProfileByWallet, isSmartContractInitialized, attempt]);
  const current = lookup?.owner === signer?.address ? lookup : null;
  return <>
    <div className={styles.labelRow}><h2 tabIndex={-1}>Create your payment profile</h2><InfoTip label="How profile setup works">Prepare a draft without a wallet. Connect when you publish on Avalanche C-Chain mainnet and pay the network fee in AVAX.</InfoTip></div>
    <p>One link for your payment pages and receiving wallets</p>
    <ol className={styles.list}>
      <li><h3>Choose your profile link</h3></li>
      <li><h3>Add links and receiving wallets</h3></li>
      <li><h3>Review, publish, and share</h3></li>
    </ol>
    {signer && <div className={styles.section} aria-live="polite">
      {contractError ? <p>{contractError} You can still prepare a draft.</p>
        : !current ? <p role="status">Checking this wallet’s profile…</p>
        : current.error ? <><p className={styles.error}>{current.error}</p><Button className={styles.secondary} onClick={() => setAttempt(value => value + 1)}>Retry profile check</Button></>
        : current.username ? <><h3>This wallet already owns @{current.username}</h3><p>One profile per wallet. Editing is not available yet.</p><Link className={styles.quiet} href={`/${encodeURIComponent(current.username)}`}>View your profile</Link></>
        : <p>No existing profile was found for this wallet</p>}
    </div>}
    <div className={styles.actions}>
      <span className={styles.help}>Connect your wallet when you publish</span>
      <Button className={styles.primary} onClick={nextStep}>{userProfile.username ? "Continue draft" : "Create a draft"}</Button>
    </div>
  </>;
}
